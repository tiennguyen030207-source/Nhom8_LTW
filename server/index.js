import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api.js';
import Question from './models/Question.js';
import AppState from './models/AppState.js';
import { SEED_QUESTIONS, DEFAULT_COLORS } from './seedData.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/giai_cau_do';

app.use(cors());
app.use(express.json());
app.use('/api', apiRouter);

async function initDatabase() {
  let state = await AppState.findOne({ key: 'main' });
  if (!state) {
    state = await AppState.create({
      key: 'main',
      users: [],
      topics: DEFAULT_COLORS,
      settings: { mh: 1, mg: 1, vh: 50, vg: 50, toast: 1, rec: 1 }
    });
  }

  const count = await Question.countDocuments();
  if (count === 0) {
    const docs = SEED_QUESTIONS.map(([t, l, q, a, c]) => ({
      t, l, q, a, c, u: 0, st: null, at: Date.now()
    }));
    await Question.insertMany(docs);
    console.log('✔ Đã khởi tạo 20 câu hỏi gốc vào MongoDB');
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('✔ Đã kết nối MongoDB:', MONGODB_URI);
    await initDatabase();
    app.listen(PORT, () => console.log(`✔ Express server chạy tại http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('✖ Lỗi kết nối MongoDB:', err.message);
    process.exit(1);
  });
