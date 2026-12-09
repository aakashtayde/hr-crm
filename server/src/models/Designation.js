import mongoose from 'mongoose';
export default mongoose.model('Designation', new mongoose.Schema({
  title: { type: String, required: true, unique: true, trim: true },
  grade: { type: String, trim: true },
}, { timestamps: true }));
