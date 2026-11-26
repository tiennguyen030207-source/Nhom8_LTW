import mongoose from 'mongoose';

const appStateSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  users: { type: [String], default: [] },
  topics: { type: Map, of: String, default: {} },
  settings: {
    mh: { type: Number, default: 1 },
    mg: { type: Number, default: 1 },
    vh: { type: Number, default: 50 },
    vg: { type: Number, default: 50 },
    toast: { type: Number, default: 1 },
    rec: { type: Number, default: 1 }
  }
});

export default mongoose.model('AppState', appStateSchema);
