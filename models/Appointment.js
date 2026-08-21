const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: false
  },
  patientName: {
    type: String,
    required: true,
    trim: true
  },
  patientEmail: {
    type: String,
    required: true,
    trim: true
  },
  patientPhone: {
    type: String,
    required: true,
    trim: true
  },
  patientAge: {
    type: Number
  },
  patientGender: {
    type: String
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor'
  },
  doctorName: {
    type: String,
    required: true
  },
  speciality: {
    type: String
  },
  branch: {
    type: String,
    default: 'Main Branch'
  },
  appointmentDate: {
    type: String, // YYYY-MM-DD
    required: true
  },
  appointmentTime: {
    type: String, // HH:MM
    required: true
  },
  reason: {
    type: String,
    default: 'General Consultation'
  },
  notes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'Confirmed',
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled']
  },
  adminRemarks: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
