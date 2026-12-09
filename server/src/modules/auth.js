import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { HttpError, wrap } from '../middleware/error.js';

const r = Router();
const MAX_FAILS = 5, LOCK_MIN = 15;
const access = (u) => jwt.sign({ id: u._id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
const refresh = (u) => jwt.sign({ id: u._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
const cookieOpts = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 864e5 };
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, mustChangePassword: u.mustChangePassword });

r.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive) throw new HttpError(401, 'Invalid email or password');
  if (user.lockUntil && user.lockUntil > Date.now())
    throw new HttpError(423, `Account locked. Try again in ${Math.ceil((user.lockUntil - Date.now()) / 60000)} minutes`);
  if (!(await user.matches(password))) {
    user.failedLogins += 1;
    if (user.failedLogins >= MAX_FAILS) { user.lockUntil = new Date(Date.now() + LOCK_MIN * 60000); user.failedLogins = 0; }
    await user.save();
    throw new HttpError(401, 'Invalid email or password');
  }
  user.failedLogins = 0; user.lockUntil = undefined; await user.save();
  res.cookie('refreshToken', refresh(user), cookieOpts);
  res.json({ accessToken: access(user), user: publicUser(user) });
}));

r.post('/refresh', wrap(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new HttpError(401, 'No session');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET); } catch { throw new HttpError(401, 'Session expired'); }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new HttpError(401, 'Account not available');
  res.json({ accessToken: access(user), user: publicUser(user) });
}));

r.post('/logout', (req, res) => { res.clearCookie('refreshToken', cookieOpts); res.json({ ok: true }); });

r.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

r.post('/change-password', protect, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) throw new HttpError(400, 'New password must be at least 8 characters');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matches(currentPassword || ''))) throw new HttpError(400, 'Current password is wrong');
  user.password = newPassword; user.mustChangePassword = false; await user.save();
  res.json({ ok: true });
}));

export default r;
