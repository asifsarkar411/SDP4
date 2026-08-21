const express = require('express');
const router = express.Router();
const HospitalSettings = require('../models/HospitalSettings');
const { authenticateAdmin } = require('../middleware/auth');

// Helper to get or create initial settings
const getSettingsDoc = async () => {
  let settings = await HospitalSettings.findOne();
  if (!settings) {
    settings = new HospitalSettings({
      hospitalName: 'HEALTH CARE HOSPITAL',
      tagline: 'Your Journey to Wellness Starts Here. Your Health, Our Priority.',
      welcomeText: 'Welcome to HEALTH CARE HOSPITAL, where your family’s health is our highest calling. We provide outstanding medical care in a supportive and comfortable environment.',
      phone: '+880 1700-000000',
      emergencyPhone: '+880 1800-999999',
      whatsappNumber: '8801700000000',
      email: 'info@healthcarehospital.com',
      address: '123 Health St, Medical City, Dhaka, Bangladesh',
      workingHours: 'Mon - Sun: 8:00 AM - 10:00 PM',
      emergencyHours: '24/7/365 Non-Stop Emergency Care',
      statsPatients: '10,000+',
      statsDoctors: '50+',
      statsExperience: '20+',
      statsBeds: '150+',
      announcement: 'Welcome to HEALTH CARE HOSPITAL! Online Doctor Appointments & Emergency Services are available 24/7.',
      announcementActive: true
    });
    await settings.save();
  }
  return settings;
};

// @route GET /api/settings
// @desc Public get hospital settings & information
router.get('/', async (req, res) => {
  try {
    const settings = await getSettingsDoc();
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch hospital settings.' });
  }
});

// @route PUT /api/settings
// @desc Admin update hospital settings
router.put('/', authenticateAdmin, async (req, res) => {
  try {
    const settings = await getSettingsDoc();
    const allowedFields = [
      'hospitalName', 'tagline', 'welcomeText', 'phone', 'emergencyPhone',
      'whatsappNumber', 'email', 'address', 'workingHours', 'emergencyHours',
      'statsPatients', 'statsDoctors', 'statsExperience', 'statsBeds',
      'announcement', 'announcementActive',
      'socialFacebook', 'socialTwitter', 'socialInstagram', 'socialLinkedin'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    res.json({
      success: true,
      message: 'Hospital settings updated successfully!',
      settings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update settings.', error: error.message });
  }
});

module.exports = router;
