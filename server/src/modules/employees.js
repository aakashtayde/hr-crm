import { Router } from 'express';
import crypto from 'crypto';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';
import { HttpError, wrap } from '../middleware/error.js';

const r = Router();
r.use(protect);
const admin = authorize('SuperAdmin', 'HRManager');
const POP = [{ path: 'department', select: 'name' }, { path: 'designation', select: 'title' }, { path: 'manager', select: 'firstName lastName employeeId' }];

const nextId = async () => {
  const last = await Employee.findOne().sort({ createdAt: -1 }).select('employeeId');
  const n = last ? parseInt(last.employeeId.split('-')[1], 10) + 1 : 1;
  return `EMP-${String(n).padStart(4, '0')}`;
};
const clean = (b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v === '' ? undefined : v]));

// Dashboard numbers
r.get('/stats', admin, wrap(async (req, res) => {
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const [total, newThisMonth, active, byDepartment] = await Promise.all([
    Employee.countDocuments(), Employee.countDocuments({ dateOfJoining: { $gte: monthStart } }),
    Employee.countDocuments({ status: 'Active' }),
    Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'd' } },
      { $project: { count: 1, name: { $ifNull: [{ $arrayElemAt: ['$d.name', 0] }, 'Unassigned'] } } },
      { $sort: { count: -1 } },
    ]),
  ]);
  res.json({ total, newThisMonth, active, byDepartment });
}));

// List with search, filters, pagination. Managers only see their own team.
r.get('/', authorize('SuperAdmin', 'HRManager', 'DeptManager'), wrap(async (req, res) => {
  const { search, department, designation, status, page = 1, limit = 10 } = req.query;
  const q = {};
  if (search) { const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); q.$or = [{ firstName: rx }, { lastName: rx }, { email: rx }, { employeeId: rx }]; }
  if (department) q.department = department;
  if (designation) q.designation = designation;
  if (status) q.status = status;
  if (req.user.role === 'DeptManager') {
    const me = await Employee.findOne({ user: req.user._id });
    q.manager = me?._id;
  }
  const p = Math.max(1, +page), l = Math.min(100, Math.max(1, +limit));
  const [items, total] = await Promise.all([
    Employee.find(q).populate(POP).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
    Employee.countDocuments(q),
  ]);
  res.json({ items, total, page: p, pages: Math.ceil(total / l) });
}));

// Logged-in user's own profile
r.get('/me', wrap(async (req, res) => {
  const emp = await Employee.findOne({ user: req.user._id }).populate(POP);
  if (!emp) throw new HttpError(404, 'No employee profile linked to this account');
  res.json(emp);
}));

r.get('/:id', authorize('SuperAdmin', 'HRManager', 'DeptManager'), wrap(async (req, res) => {
  const emp = await Employee.findById(req.params.id).populate(POP);
  if (!emp) throw new HttpError(404, 'Employee not found');
  res.json(emp);
}));

// Creates the employee AND a login account with a temporary password (shown once)
r.post('/', admin, wrap(async (req, res) => {
  const body = clean(req.body);
  const tempPassword = crypto.randomBytes(5).toString('hex') + 'A1!';
  const user = await User.create({
    name: `${body.firstName} ${body.lastName}`, email: body.email, password: tempPassword,
    role: body.role || 'Employee', mustChangePassword: true,
  });
  try {
    const emp = await Employee.create({ ...body, employeeId: await nextId(), user: user._id });
    await audit(req, 'create', 'Employee', emp._id, { employeeId: emp.employeeId });
    res.status(201).json({ employee: emp, tempPassword });
  } catch (e) { await User.findByIdAndDelete(user._id); throw e; }
}));

r.put('/:id', admin, wrap(async (req, res) => {
  const body = clean(req.body); delete body.employeeId; delete body.user;
  const emp = await Employee.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
  if (!emp) throw new HttpError(404, 'Employee not found');
  if (emp.user) await User.findByIdAndUpdate(emp.user, { name: emp.fullName, email: emp.email, isActive: emp.status !== 'Inactive', ...(body.role && { role: body.role }) });
  await audit(req, 'update', 'Employee', emp._id);
  res.json(emp);
}));

r.delete('/:id', authorize('SuperAdmin'), wrap(async (req, res) => {
  const emp = await Employee.findByIdAndDelete(req.params.id);
  if (!emp) throw new HttpError(404, 'Employee not found');
  if (emp.user) await User.findByIdAndDelete(emp.user);
  await audit(req, 'delete', 'Employee', req.params.id);
  res.json({ ok: true });
}));

export default r;
