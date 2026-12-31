const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  url: { type: String, default: '' },
  publicId: { type: String, default: '' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['member', 'teacher', 'admin'], default: 'member', index: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending', index: true },
  profilePhoto: { type: imageSchema, default: () => ({}) },
  phone: { type: String, default: '', trim: true, maxlength: 30 },
  studentId: { type: String, unique: true, sparse: true, trim: true, maxlength: 50 },
  department: { type: String, required: true, trim: true, maxlength: 100 },
  designation: { type: String, default: '', trim: true, maxlength: 100 },
  batch: { type: String, default: '', trim: true, maxlength: 50 },
  session: { type: String, default: '', trim: true, maxlength: 50 },
  gender: { type: String, enum: ['', 'Female', 'Male', 'Non-binary', 'Prefer not to say'], default: '' },
  registeredEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  lastLoginAt: Date
}, { timestamps: { createdAt: 'joinedAt', updatedAt: 'updatedAt' } });

module.exports = mongoose.model('User', userSchema);
