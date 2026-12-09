import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError, wrap } from './error.js';

export const protect = wrap(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) throw new HttpError(401, 'Not logged in');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET); }
  catch { throw new HttpError(401, 'Session expired'); }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new HttpError(401, 'Account not available');
  req.user = user;
  next();
});

// RBAC: authorize('SuperAdmin', 'HRManager')
export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'You do not have access to this'));
