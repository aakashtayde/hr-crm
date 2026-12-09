import AuditLog from '../models/AuditLog.js';
export const audit = (req, action, entity, entityId, meta = {}) =>
  AuditLog.create({ user: req.user?._id, action, entity, entityId, meta, ip: req.ip }).catch(() => {});
