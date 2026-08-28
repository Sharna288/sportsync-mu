const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  designation: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    default: ''
  },
  mobile: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: ['Adviser', 'Executive', 'Secretary & Coordinator'], 
    default: 'Secretary & Coordinator'
  },
  priorityOrder: {
    type: Number,
    default: 100 
  }
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);