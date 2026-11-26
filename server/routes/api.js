import express from 'express';
import Question from '../models/Question.js';
import History from '../models/History.js';
import AppState from '../models/AppState.js';

const router = express.Router();

const newColor = (existingValues) => {
  let c;
  do {
    c = `hsl(${Math.floor(Math.random() * 360)},70%,78%)`;
  } while (existingValues.includes(c));
  return c;
};

// Lấy toàn bộ trạng thái ứng dụng (câu hỏi, lịch sử, người dùng, chủ đề, cài đặt)
router.get('/bootstrap', async (req, res) => {
  try {
    const [qs, h, state] = await Promise.all([
      Question.find().lean(),
      History.find().sort({ at: 1 }).lean(),
      AppState.findOne({ key: 'main' }).lean()
    ]);

    res.json({
      qs: qs.map(item => ({ ...item, id: item._id.toString() })),
      h: h.map(item => ({ ...item, id: item._id.toString() })),
      u: state?.users || [],
      tp: state?.topics || {},
      s: state?.settings || { mh: 1, mg: 1, vh: 50, vg: 50, toast: 1, rec: 1 }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Đăng nhập / đăng ký tên người chơi
router.post('/users/login', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Tên người chơi không được để trống' });
    if (/\d/.test(name)) return res.status(400).json({ error: 'Tên người chơi không được có chữ số' });

    const state = await AppState.findOne({ key: 'main' });
    if (!state.users.includes(name)) {
      state.users.push(name);
      await state.save();
    }
    res.json({ name, users: state.users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cập nhật cài đặt âm thanh & thông báo
router.put('/settings', async (req, res) => {
  try {
    const state = await AppState.findOne({ key: 'main' });
    state.settings = { ...state.settings, ...req.body };
    await state.save();
    res.json(state.settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Thêm câu hỏi mới
router.post('/questions', async (req, res) => {
  try {
    const { q, l, a, c } = req.body;
    let t = String(req.body.t || '').trim();
    const cleanQ = String(q || '').trim();
    const cleanA = Array.isArray(a) ? a.map(x => String(x || '').trim()) : [];

    if (!cleanQ) return res.status(400).json({ error: 'Hãy nhập tên câu hỏi' });
    if (!t) return res.status(400).json({ error: 'Hãy nhập tên chủ đề mới' });
    if (cleanA.length !== 4 || cleanA.some(x => !x)) return res.status(400).json({ error: 'Hãy nhập đủ 4 đáp án' });
    if (new Set(cleanA.map(x => x.toLowerCase())).size < 4) {
      return res.status(400).json({ error: 'Các đáp án không được trùng nhau' });
    }

    const allQs = await Question.find().lean();
    if (allQs.some(x => x.q.toLowerCase() === cleanQ.toLowerCase())) {
      return res.status(400).json({ error: 'Câu hỏi này đã tồn tại' });
    }

    const state = await AppState.findOne({ key: 'main' });
    const topicKeys = Array.from(state.topics.keys());
    const matchedTopic = topicKeys.find(k => k.toLowerCase() === t.toLowerCase());
    if (matchedTopic) {
      t = matchedTopic;
    } else {
      state.topics.set(t, newColor(Array.from(state.topics.values())));
      await state.save();
    }

    const created = await Question.create({
      t,
      l: Number(l) || 0,
      q: cleanQ,
      a: cleanA,
      c: Number(c) || 0,
      u: 1,
      st: 'add',
      at: Date.now()
    });

    res.status(201).json({
      question: { ...created.toObject(), id: created._id.toString() },
      tp: Object.fromEntries(state.topics)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cập nhật trạng thái câu hỏi (xoá mềm / khôi phục)
router.patch('/questions/:id/status', async (req, res) => {
  try {
    const { action } = req.body; // 'del' hoặc 'restore'
    const doc = await Question.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });

    if (action === 'del') {
      doc.st = 'del';
      doc.at = Date.now();
    } else if (action === 'restore') {
      doc.st = doc.u ? 'add' : null;
      doc.at = Date.now();
    }
    await doc.save();
    res.json({ ...doc.toObject(), id: doc._id.toString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Xoá vĩnh viễn câu hỏi (và xoá chủ đề nếu không còn câu nào)
router.delete('/questions/:id', async (req, res) => {
  try {
    const doc = await Question.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });

    const remaining = await Question.countDocuments({ t: doc.t });
    const state = await AppState.findOne({ key: 'main' });
    if (remaining === 0 && state.topics.has(doc.t)) {
      state.topics.delete(doc.t);
      await state.save();
    }

    res.json({ deletedId: req.params.id, tp: Object.fromEntries(state.topics) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lưu kết quả lượt chơi vào lịch sử MongoDB
router.post('/history', async (req, res) => {
  try {
    const { n, sc, t } = req.body;
    const item = await History.create({
      n: String(n || '').trim(),
      sc: Number(sc) || 0,
      t: Number(t) || 0,
      at: Date.now()
    });
    res.status(201).json({ ...item.toObject(), id: item._id.toString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
