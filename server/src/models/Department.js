import mongoose from 'mongoose';
export default mongoose.model('Department', new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  head: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
}, { timestamps: true }));
