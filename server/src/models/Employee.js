import mongoose from 'mongoose';
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  employeeId: { type: String, unique: true },
  user: { type: ObjectId, ref: 'User' },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: String,
  gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
  dateOfBirth: Date,
  address: String,
  emergencyContact: { name: String, phone: String, relation: String },
  dateOfJoining: { type: Date, default: Date.now },
  department: { type: ObjectId, ref: 'Department' },
  designation: { type: ObjectId, ref: 'Designation' },
  manager: { type: ObjectId, ref: 'Employee' },
  employmentType: { type: String, enum: ['Full-time', 'Part-time', 'Intern', 'Contract'], default: 'Full-time' },
  workLocation: String,
  status: { type: String, enum: ['Active', 'On Notice', 'Inactive'], default: 'Active' },
}, { timestamps: true });

schema.index({ firstName: 'text', lastName: 'text', email: 'text', employeeId: 'text' });
schema.virtual('fullName').get(function () { return `${this.firstName} ${this.lastName}`; });
export default mongoose.model('Employee', schema);
