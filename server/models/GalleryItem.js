const mongoose = require('mongoose');

const galleryImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  alt: { type: String, default: '' }
}, { _id: false });

const galleryItemSchema = new mongoose.Schema({
  eventName: { type: String, required: true, trim: true, maxlength: 150 },
  eventDescription: { type: String, trim: true, maxlength: 1000, default: '' },
  eventDate: { type: Date, required: true, index: true },
  
  // ক্যাটাগরি ফিল্ড (Cricket, Football, Meetings, Tournaments ইত্যাদি)
  category: { 
    type: String, 
    required: true, 
    trim: true, 
    maxlength: 50, 
    index: true 
  },
  
  images: { 
    type: [galleryImageSchema], 
    validate: [(images) => images.length > 0, 'At least one image is required.'] 
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);