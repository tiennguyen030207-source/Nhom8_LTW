import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  t: { type: String, required: true, trim: true },      // Chủ đề
  l: { type: Number, required: true, min: 0, max: 2 },  // Mức độ: 0 dễ, 1 TB, 2 khó
  q: { type: String, required: true, trim: true },      // Nội dung câu hỏi
  a: { type: [String], required: true },                // 4 đáp án
  c: { type: Number, required: true, min: 0, max: 3 },  // Vị trí đáp án đúng
  u: { type: Number, default: 0 },                      // 1 = câu do người dùng thêm
  st: { type: String, enum: ['add', 'del', null], default: null }, // Trạng thái
  at: { type: Number, default: () => Date.now() }       // Thời điểm cập nhật trạng thái
});

export default mongoose.model('Question', questionSchema);
