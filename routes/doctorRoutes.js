const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { authenticateAdmin } = require('../middleware/auth');

// @route GET /api/doctors
// @desc Get all doctors (public or admin filter)
router.get('/', async (req, res) => {
  try {
    const { speciality, all } = req.query;
    const query = {};

    // If not admin explicitly asking for all, show only active doctors
    if (all !== 'true') {
      query.isActive = true;
    }

    if (speciality && speciality !== 'all') {
      query.speciality = { $regex: new RegExp(speciality, 'i') };
    }

    const doctors = await Doctor.find(query).sort({ name: 1 });
    res.json({ success: true, count: doctors.length, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctors.', error: error.message });
  }
});

// @route GET /api/doctors/:id
// @desc Get single doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }
    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctor.' });
  }
});

// @route GET /api/doctors/:id/schedule
// @desc Get dynamic schedule slots for next 7 days, checking existing appointments
router.get('/:id/schedule', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    const standardSlots = doctor.timeSlots && doctor.timeSlots.length > 0
      ? doctor.timeSlots
      : ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

    const availableDays = doctor.availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const now = new Date();
    const scheduleByDate = {};

    // Generate for next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(now);
      date.setDate(now.getDate() + i);

      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      if (!availableDays.includes(dayName)) continue;

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      // Find already booked appointments for this doctor on this date
      const bookedAppointments = await Appointment.find({
        $or: [{ doctorId: doctor._id }, { doctorName: doctor.name }],
        appointmentDate: dateString,
        status: { $ne: 'Cancelled' }
      }).select('appointmentTime');

      const bookedTimes = new Set(bookedAppointments.map(a => a.appointmentTime));

      const availableSlots = [];
      for (const time of standardSlots) {
        const [hours, minutes] = time.split(':');
        const slotDateTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), parseInt(hours), parseInt(minutes));

        // Must be in the future and not already booked
        if (slotDateTime > now && !bookedTimes.has(time)) {
          availableSlots.push({
            time,
            isBooked: false
          });
        }
      }

      if (availableSlots.length > 0) {
        scheduleByDate[dateString] = {
          date: dateString,
          dayName,
          formattedDate: date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
          slots: availableSlots
        };
      }
    }

    res.json({
      success: true,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        speciality: doctor.speciality,
        fee: doctor.consultationFee
      },
      schedule: scheduleByDate
    });
  } catch (error) {
    console.error('Schedule Error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate doctor schedule.' });
  }
});

// @route POST /api/doctors
// @desc Admin add a new doctor
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const {
      name,
      speciality,
      qualification,
      experience,
      consultationFee,
      image,
      bio,
      availableDays,
      timeSlots,
      roomNo,
      isActive
    } = req.body;

    if (!name || !speciality || !qualification) {
      return res.status(400).json({ success: false, message: 'Doctor name, speciality, and qualification are required.' });
    }

    const newDoctor = new Doctor({
      name: name.trim(),
      speciality: speciality.trim(),
      qualification: qualification.trim(),
      experience: experience || '5+ Years',
      consultationFee: consultationFee ? Number(consultationFee) : 1000,
      image: image || 'https://storage.googleapis.com/proudcity/mebanenc/uploads/2021/03/placeholder-user.png',
      bio: bio || 'Dedicated medical professional.',
      availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      timeSlots: timeSlots || ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'],
      roomNo: roomNo || 'Room 101',
      isActive: isActive !== undefined ? isActive : true
    });

    await newDoctor.save();

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully!',
      doctor: newDoctor
    });
  } catch (error) {
    console.error('Add Doctor Error:', error);
    res.status(500).json({ success: false, message: 'Failed to add doctor.', error: error.message });
  }
});

// @route PUT /api/doctors/:id
// @desc Admin update doctor
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    const {
      name,
      speciality,
      qualification,
      experience,
      consultationFee,
      image,
      bio,
      availableDays,
      timeSlots,
      roomNo,
      isActive
    } = req.body;

    if (name) doctor.name = name.trim();
    if (speciality) doctor.speciality = speciality.trim();
    if (qualification) doctor.qualification = qualification.trim();
    if (experience) doctor.experience = experience;
    if (consultationFee !== undefined) doctor.consultationFee = Number(consultationFee);
    if (image) doctor.image = image;
    if (bio !== undefined) doctor.bio = bio;
    if (availableDays) doctor.availableDays = availableDays;
    if (timeSlots) doctor.timeSlots = timeSlots;
    if (roomNo !== undefined) doctor.roomNo = roomNo;
    if (isActive !== undefined) doctor.isActive = isActive;

    await doctor.save();

    res.json({
      success: true,
      message: 'Doctor updated successfully!',
      doctor
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update doctor.' });
  }
});

// @route DELETE /api/doctors/:id
// @desc Admin delete doctor
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }
    res.json({ success: true, message: 'Doctor deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete doctor.' });
  }
});

module.exports = router;
