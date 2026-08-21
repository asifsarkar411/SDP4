const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const { authenticateAdmin } = require('../middleware/auth');

// @route GET /api/patients
// @desc Admin list all patients with search
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    const patients = await Patient.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: patients.length, patients });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch patients.' });
  }
});

// @route GET /api/patients/:id
// @desc Admin get single patient details & appointment history
router.get('/:id', authenticateAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).select('-password');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found.' });

    const appointments = await Appointment.find({
      $or: [{ patientId: patient._id }, { patientEmail: patient.email }]
    }).sort({ appointmentDate: -1 });

    res.json({
      success: true,
      patient,
      appointments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error loading patient details.' });
  }
});

// @route DELETE /api/patients/:id
// @desc Admin delete patient
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found.' });
    res.json({ success: true, message: 'Patient account removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete patient.' });
  }
});

module.exports = router;
