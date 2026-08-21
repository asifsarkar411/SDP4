const mongoose = require('mongoose');

const HospitalSettingsSchema = new mongoose.Schema({
  hospitalName: {
    type: String,
    default: 'HEALTH CARE HOSPITAL'
  },
  tagline: {
    type: String,
    default: 'Your Journey to Wellness Starts Here. Your Health, Our Priority.'
  },
  welcomeText: {
    type: String,
    default: 'Welcome to HEALTH CARE HOSPITAL, where your family’s health is our highest calling. We provide outstanding medical care in a supportive and comfortable environment. Your well-being is our priority, and we’re here for you every step of the way.'
  },
  phone: {
    type: String,
    default: '+880 1700-000000'
  },
  emergencyPhone: {
    type: String,
    default: '+880 1800-999999'
  },
  whatsappNumber: {
    type: String,
    default: '8801700000000'
  },
  email: {
    type: String,
    default: 'info@healthcarehospital.com'
  },
  address: {
    type: String,
    default: '123 Health St, Medical City, Dhaka'
  },
  workingHours: {
    type: String,
    default: 'Mon - Sun: 8:00 AM - 10:00 PM'
  },
  emergencyHours: {
    type: String,
    default: '24/7/365 Non-Stop Emergency Care'
  },
  statsPatients: {
    type: String,
    default: '10,000+'
  },
  statsDoctors: {
    type: String,
    default: '50+'
  },
  statsExperience: {
    type: String,
    default: '20+'
  },
  statsBeds: {
    type: String,
    default: '150+'
  },
  announcement: {
    type: String,
    default: 'Welcome to HEALTH CARE HOSPITAL! Online Doctor Appointments & Emergency Services are available 24/7.'
  },
  announcementActive: {
    type: Boolean,
    default: true
  },
  socialFacebook: {
    type: String,
    default: 'https://facebook.com'
  },
  socialTwitter: {
    type: String,
    default: 'https://twitter.com'
  },
  socialInstagram: {
    type: String,
    default: 'https://instagram.com'
  },
  socialLinkedin: {
    type: String,
    default: 'https://linkedin.com'
  }
}, { timestamps: true });

module.exports = mongoose.model('HospitalSettings', HospitalSettingsSchema);
