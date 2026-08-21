const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: 'briefcase-medical'
  },
  category: {
    type: String,
    default: 'Specialty',
    enum: ['Specialty', 'Diagnostic', 'Emergency', 'General']
  },
  isFeatured: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', ServiceSchema);
