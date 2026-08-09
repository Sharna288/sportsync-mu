const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  date: { type: Date, required: true, index: true },
  endDate: Date,
  category: { type: String, required: true, trim: true, maxlength: 50 },
  location: { type: String, trim: true, default: '' },
  capacity: { type: Number, min: 1, default: 100 },
  status: { type: String, enum: ['Draft', 'Open', 'Closed', 'Completed'], default: 'Open' },
  coverImage: { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
