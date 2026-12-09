import { Router } from 'express';
import Department from '../models/Department.js';
import Designation from '../models/Designation.js';
import Employee from '../models/Employee.js';
import { protect, authorize } from '../middleware/auth.js';
import { audit } from '../middleware/audit.js';
import { HttpError, wrap } from '../middleware/error.js';

const r = Router();
r.use(protect);
const admin = authorize('SuperAdmin', 'HRManager');

// Generic CRUD for Department and Designation
const crud = (path, Model, field, usedBy) => {
  r.get(`/${path}`, wrap(async (req, res) => res.json(await Model.find().sort(field).populate(path === 'departments' ? 'head parent' : '').lean())));
  r.post(`/${path}`, admin, wrap(async (req, res) => {
    const doc = await Model.create(req.body); await audit(req, 'create', Model.modelName, doc._id); res.status(201).json(doc);
  }));
  r.put(`/${path}/:id`, admin, wrap(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) throw new HttpError(404, 'Not found'); await audit(req, 'update', Model.modelName, doc._id); res.json(doc);
  }));
  r.delete(`/${path}/:id`, admin, wrap(async (req, res) => {
    if (await Employee.exists({ [usedBy]: req.params.id })) throw new HttpError(400, 'Employees are assigned to this. Reassign them first');
    await Model.findByIdAndDelete(req.params.id); await audit(req, 'delete', Model.modelName, req.params.id); res.json({ ok: true });
  }));
};
crud('departments', Department, 'name', 'department');
crud('designations', Designation, 'title', 'designation');
export default r;
