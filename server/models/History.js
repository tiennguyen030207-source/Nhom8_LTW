import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  n: { type: String, required: true, trim: true }, // Tên người chơi
  sc: { type: Number, required: true },            // Điểm số
  t: { type: Number, required: true },             // Thời gian hoàn thành (ms)
  at: { type: Number, default: () => Date.now() }  // Thời điểm kết thúc
});

export default mongoose.model('History', historySchema);
