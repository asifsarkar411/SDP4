const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { authenticatePatient, authenticateAdmin, optionalPatient } = require('../middleware/auth');

// @route POST /api/appointments
// @desc Book a new appointment (patient or guest)
router.post('/', optionalPatient, async (req, res) => {
  try {
    const {
      doctorId,
      doctorName,
      speciality,
      branch,
      appointmentDate,
      appointmentTime,
      reason,
      notes,
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      patientGender
    } = req.body;

    if (!doctorName || !appointmentDate || !appointmentTime) {
      return res.status(400).json({ success: false, message: 'Doctor, appointment date, and time are required.' });
    }

    // Determine patient details
    let finalPatientId = req.userId || null;
    let finalPatientName = patientName;
    let finalPatientEmail = patientEmail;
    let finalPatientPhone = patientPhone;
    let finalPatientAge = patientAge ? Number(patientAge) : undefined;
    let finalPatientGender = patientGender || 'Male';

    if (req.user) {
      finalPatientName = req.user.fullName;
      finalPatientEmail = req.user.email;
      finalPatientPhone = req.user.phone || patientPhone;
      finalPatientAge = req.user.age || (patientAge ? Number(patientAge) : undefined);
      finalPatientGender = req.user.gender || patientGender || 'Male';
    }

    if (!finalPatientName || !finalPatientEmail || !finalPatientPhone) {
      return res.status(400).json({ success: false, message: 'Patient name, email, and phone number are required.' });
    }

    // Check doctor details if doctorId passed
    let verifiedDoctorName = doctorName;
    let verifiedSpeciality = speciality || '';
    if (doctorId) {
      const doc = await Doctor.findById(doctorId);
      if (doc) {
        verifiedDoctorName = doc.name;
        verifiedSpeciality = doc.speciality;
      }
    }

    const appointment = new Appointment({
      patientId: finalPatientId,
      patientName: finalPatientName.trim(),
      patientEmail: finalPatientEmail.trim().toLowerCase(),
      patientPhone: finalPatientPhone.trim(),
      patientAge: finalPatientAge,
      patientGender: finalPatientGender,
      doctorId: doctorId || null,
      doctorName: verifiedDoctorName,
      speciality: verifiedSpeciality,
      branch: branch || 'Main Branch',
      appointmentDate,
      appointmentTime,
      reason: reason || 'General Consultation',
      notes: notes || '',
      status: 'Confirmed'
    });

    await appointment.save();

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      appointment
    });
  } catch (error) {
    console.error('Booking Error:', error);
    res.status(500).json({ success: false, message: 'Failed to book appointment.', error: error.message });
  }
});

// @route GET /api/appointments/my
// @desc Get logged-in patient's appointments
router.get('/my', authenticatePatient, async (req, res) => {
  try {
    const appointments = await Appointment.find({
      $or: [
        { patientId: req.userId },
        { patientEmail: req.user.email }
      ]
    }).sort({ appointmentDate: -1, appointmentTime: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch your appointments.' });
  }
});

// @route GET /api/appointments
// @desc Admin get all appointments with filtering and search
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const { status, doctorName, date, search, limit = 100 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (doctorName && doctorName !== 'all') {
      query.doctorName = { $regex: new RegExp(doctorName, 'i') };
    }

    if (date) {
      query.appointmentDate = date;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { patientName: searchRegex },
        { patientEmail: searchRegex },
        { patientPhone: searchRegex },
        { doctorName: searchRegex },
        { reason: searchRegex }
      ];
    }

    const appointments = await Appointment.find(query)
      .sort({ appointmentDate: -1, appointmentTime: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch appointments.' });
  }
});

// @route GET /api/appointments/:id
// @desc Get single appointment by ID
router.get('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error loading appointment.' });
  }
});

// @route PATCH /api/appointments/:id/status
// @desc Admin update appointment status
router.patch('/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status, adminRemarks } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    appointment.status = status;
    if (adminRemarks !== undefined) appointment.adminRemarks = adminRemarks;

    await appointment.save();

    res.json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      appointment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update status.' });
  }
});

// @route PUT /api/appointments/:id
// @desc Admin update appointment details
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { doctorName, appointmentDate, appointmentTime, reason, notes, status, adminRemarks } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    if (doctorName) appointment.doctorName = doctorName;
    if (appointmentDate) appointment.appointmentDate = appointmentDate;
    if (appointmentTime) appointment.appointmentTime = appointmentTime;
    if (reason !== undefined) appointment.reason = reason;
    if (notes !== undefined) appointment.notes = notes;
    if (status) appointment.status = status;
    if (adminRemarks !== undefined) appointment.adminRemarks = adminRemarks;

    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment updated successfully!',
      appointment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update appointment.' });
  }
});

// @route DELETE /api/appointments/:id
// @desc Delete / Cancel appointment
router.delete('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    res.json({ success: true, message: 'Appointment deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete appointment.' });
  }
});

module.exports = router;
