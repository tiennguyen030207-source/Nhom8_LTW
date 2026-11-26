import React, { useEffect, useState } from 'react';
import { useQuiz } from '../context/QuizContext';
import { LV, topicsOf } from '../utils/helpers';
import { playMusic } from '../utils/audio';

export default function TocPage() {
  const { data, addQuestion, changeQuestionStatus } = useQuiz();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');

  // Form thêm câu hỏi
  const availableTopics = topicsOf(data.tp, data.qs, false);
  const [nq, setNq] = useState('');
  const [nl, setNl] = useState(0);
  const [nt, setNt] = useState(availableTopics[0] || '__');
  const [nt2, setNt2] = useState('');
  const [answers, setAnswers] = useState(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    playMusic(null);
  }, []);

  useEffect(() => {
    if (topicFilter && !availableTopics.includes(topicFilter)) {
      setTopicFilter('');
    }
    if (nt !== '__' && !availableTopics.includes(nt)) {
      setNt(availableTopics[0] || '__');
    }
  }, [data.qs, data.tp]);

  const handleAdd = async () => {
    const q = nq.trim();
    const v = answers.map((x) => x.trim());
    let t = nt === '__' ? nt2.trim() : nt;
    t = Object.keys(data.tp).find((k) => k.toLowerCase() === t.toLowerCase()) || t;

    const err = !q
      ? 'Hãy nhập tên câu hỏi'
      : !t
      ? 'Hãy nhập tên chủ đề mới'
      : v.some((x) => !x)
      ? 'Hãy nhập đủ 4 đáp án'
      : new Set(v.map((x) => x.toLowerCase())).size < 4
      ? 'Các đáp án không được trùng nhau'
      : data.qs.some((x) => x.q.toLowerCase() === q.toLowerCase())
      ? 'Câu hỏi này đã tồn tại'
      : '';

    if (err) {
      setFormMsg(err);
      return;
    }

    try {
      await addQuestion({ t, l: Number(nl), q, a: v, c: correctIdx });
      setNq('');
      setNl(0);
      setNt2('');
      setAnswers(['', '', '', '']);
      setCorrectIdx(0);
      setFormMsg('');
    } catch (e) {
      setFormMsg(e.message);
    }
  };

  const sLower = search.toLowerCase();
  const groupedSections = Object.keys(data.tp)
    .filter((t) => !topicFilter || topicFilter === t)
    .map((t) => {
      const qs = data.qs
        .filter(
          (q) =>
            q.t === t &&
            q.st !== 'del' &&
            (levelFilter === '' || String(q.l) === levelFilter) &&
            q.q.toLowerCase().includes(sLower)
        )
        .sort((a, b) => a.l - b.l);

      if (!qs.length) return null;
      return (
        <React.Fragment key={t}>
          <div className="tp" style={{ background: data.tp[t] }}>
            {t}
          </div>
          {qs.map((q) => (
            <div key={q.id} className="qr">
              <i>{LV[q.l]}</i>
              <span>{q.q.split('\n')[0]}</span>
              <button onClick={() => changeQuestionStatus(q.id, 'del')} title="Xoá">
                🗑
              </button>
            </div>
          ))}
        </React.Fragment>
      );
    })
    .filter(Boolean);

  return (
    <div className="page">
      <h2>📚 Mục lục</h2>
      <div className="pbox">
        <div className="cols">
          <div>
            <div className="filt">
              <input
                placeholder="Tìm câu hỏi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
                <option value="">Mọi cấp độ</option>
                {LV.map((x, i) => (
                  <option key={i} value={i}>
                    {x}
                  </option>
                ))}
              </select>
              <select id="ftS" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
                <option value="">Mọi chủ đề</option>
                {availableTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div id="tocl">
              {groupedSections.length ? groupedSections : <p>Không có câu hỏi phù hợp.</p>}
            </div>
          </div>

          <div className="side">
            <h3>➕ Thêm câu hỏi</h3>
            <div className="form">
              <textarea
                id="nq"
                placeholder="Tên câu hỏi"
                value={nq}
                onChange={(e) => setNq(e.target.value)}
              />
              <div className="two">
                <select id="nl" value={nl} onChange={(e) => setNl(Number(e.target.value))}>
                  {LV.map((x, i) => (
                    <option key={i} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
                <select id="nt" value={nt} onChange={(e) => setNt(e.target.value)}>
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  <option value="__">Chủ đề khác</option>
                </select>
              </div>
              <input
                id="nt2"
                className={nt === '__' ? '' : 'hidden'}
                placeholder="Tên chủ đề mới"
                value={nt2}
                onChange={(e) => setNt2(e.target.value)}
              />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="ar">
                  <button
                    type="button"
                    className={`ck ${correctIdx === i ? 'g' : ''}`}
                    onClick={() => setCorrectIdx(i)}
                    title="Chọn là đáp án đúng"
                  >
                    ✓
                  </button>
                  <input
                    className={`an ${correctIdx === i ? 'g' : 'r'}`}
                    placeholder={`Đáp án ${i + 1}`}
                    value={answers[i]}
                    onChange={(e) => {
                      const next = [...answers];
                      next[i] = e.target.value;
                      setAnswers(next);
                    }}
                  />
                </div>
              ))}
              <button onClick={handleAdd}>Thêm câu hỏi</button>
              <div id="fm">{formMsg}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
