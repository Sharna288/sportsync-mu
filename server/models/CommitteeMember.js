const mongoose = require('mongoose');

const committeeMemberSchema = new mongoose.Schema({
  photo: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' }
  },

  fullName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  category: {
    type: String,
    required: true,
    trim: true,
    enum: ['Patrons', 'Advisors', 'Executive Committee'],
    default: 'Executive Committee',
    index: true
  },

  position: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  department: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  studentId: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },

  phoneNumber: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30
  },

  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },

  facebookLink: {
    type: String,
    trim: true,
    default: ''
  },

  linkedInLink: {
    type: String,
    trim: true,
    default: ''
  },

  shortBio: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },

  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CommitteeMember', committeeMemberSchema);