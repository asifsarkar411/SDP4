const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const { authenticatePatient, JWT_SECRET } = require('../middleware/auth');

// @route POST /api/auth/register
// @desc Register a new patient
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, phone, age, gender, bloodGroup, address } = req.body;

    if (!fullName || !email || !password || !phone || !age) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    const existingPatient = await Patient.findOne({ email: email.toLowerCase().trim() });
    if (existingPatient) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newPatient = new Patient({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone.trim(),
      age: Number(age),
      gender: gender || 'Male',
      bloodGroup: bloodGroup || '',
      address: address || ''
    });

    await newPatient.save();

    const token = jwt.sign(
      { id: newPatient._id, role: 'patient', email: newPatient.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      token,
      patient: {
        id: newPatient._id,
        fullName: newPatient.fullName,
        email: newPatient.email,
        phone: newPatient.phone,
        age: newPatient.age,
        gender: newPatient.gender,
        bloodGroup: newPatient.bloodGroup,
        address: newPatient.address
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
});

// @route POST /api/auth/login
// @desc Patient login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter both email and password.' });
    }

    const patient = await Patient.findOne({ email: email.toLowerCase().trim() });
    if (!patient) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: patient._id, role: 'patient', email: patient.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      patient: {
        id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
        phone: patient.phone,
        age: patient.age,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        address: patient.address
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
});

// @route GET /api/auth/me
// @desc Get logged-in patient profile
router.get('/me', authenticatePatient, async (req, res) => {
  try {
    res.json({
      success: true,
      patient: req.user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching patient data.' });
  }
});

// @route PUT /api/auth/profile
// @desc Update patient profile
router.put('/profile', authenticatePatient, async (req, res) => {
  try {
    const { fullName, phone, age, gender, bloodGroup, address } = req.body;
    const patient = await Patient.findById(req.userId);

    if (fullName) patient.fullName = fullName.trim();
    if (phone) patient.phone = phone.trim();
    if (age) patient.age = Number(age);
    if (gender) patient.gender = gender;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (address !== undefined) patient.address = address;

    await patient.save();

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      patient
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile.', error: error.message });
  }
});

module.exports = router;
