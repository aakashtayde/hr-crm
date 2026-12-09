import mongoose from 'mongoose';
export default mongoose.model('AuditLog', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: String, entity: String, entityId: String, meta: Object, ip: String,
}, { timestamps: true }));
