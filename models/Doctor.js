const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  speciality: {
    type: String,
    required: true,
    trim: true
  },
  qualification: {
    type: String,
    required: true,
    trim: true
  },
  experience: {
    type: String,
    default: '5+ Years'
  },
  consultationFee: {
    type: Number,
    default: 1000
  },
  image: {
    type: String,
    default: 'https://storage.googleapis.com/proudcity/mebanenc/uploads/2021/03/placeholder-user.png'
  },
  bio: {
    type: String,
    default: 'Experienced medical specialist providing comprehensive care.'
  },
  availableDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },
  timeSlots: {
    type: [String],
    default: [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
    ]
  },
  roomNo: {
    type: String,
    default: 'Room 101'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', DoctorSchema);
