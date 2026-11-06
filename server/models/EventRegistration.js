const mongoose = require('mongoose');

const eventRegistrationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  studentName: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  eventName: { type: String, required: true, trim: true },
  registrationDate: { type: Date, default: Date.now },
  registrationStatus: { type: String, enum: ['Pending', 'Confirmed', 'Waitlisted', 'Cancelled'], default: 'Pending' },
  participationStatus: { type: String, enum: ['Not marked', 'Participated', 'Absent'], default: 'Not marked' }
}, { timestamps: true });

eventRegistrationSchema.index({ user: 1, event: 1 }, { unique: true });
eventRegistrationSchema.index({ event: 1, registrationStatus: 1, createdAt: 1 });

module.exports = mongoose.model('EventRegistration', eventRegistrationSchema);
