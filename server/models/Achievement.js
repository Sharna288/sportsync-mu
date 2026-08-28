const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  summary: { type: String, required: true, trim: true, maxlength: 1000 },
  sport: { type: String, required: true, trim: true, maxlength: 60 },
  awardLevel: { type: String, trim: true, maxlength: 100, default: 'Club Achievement' },
  achievedOn: { type: Date, default: Date.now, index: true },
  image: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' }
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Achievement', achievementSchema);
