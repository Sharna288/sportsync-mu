const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  userName: { type: String, required: true },
  email: { type: String, required: true },
  studentId: { type: String, required: true },
  loginTime: { type: Date, default: Date.now, index: true },
  ipAddress: { type: String, default: '' },
  browser: { type: String, default: '' },
  device: { type: String, default: '' },
  operatingSystem: { type: String, default: '' }
}, { timestamps: false });

module.exports = mongoose.model('LoginHistory', loginHistorySchema);
