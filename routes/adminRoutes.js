const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Service = require('../models/Service');
const ContactMessage = require('../models/ContactMessage');
const { authenticateAdmin, JWT_SECRET } = require('../middleware/auth');

// @route POST /api/admin/login
// @desc Admin login
router.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ success: false, message: 'Please provide credentials.' });
    }

    const searchStr = emailOrUsername.trim().toLowerCase();
    const admin = await Admin.findOne({
      $or: [
        { email: searchStr },
        { username: searchStr }
      ]
    });

    if (!admin) {
      return res.status(400).json({ success: false, message: 'Invalid admin credentials.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid admin credentials.' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, isAdmin: true, role: admin.role, username: admin.username },
      JWT_SECRET,
      { expiresIn: '3d' }
    );

    res.json({
      success: true,
      message: 'Admin authentication successful.',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during admin login.' });
  }
});

// @route GET /api/admin/stats
// @desc Get real-time administrative stats & analytics
router.get('/stats', authenticateAdmin, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      todayAppointments,
      totalDoctors,
      activeDoctors,
      totalPatients,
      totalServices,
      unreadMessages
    ] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'Pending' }),
      Appointment.countDocuments({ status: 'Confirmed' }),
      Appointment.countDocuments({ status: 'Completed' }),
      Appointment.countDocuments({ status: 'Cancelled' }),
      Appointment.countDocuments({ appointmentDate: today }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      Patient.countDocuments(),
      Service.countDocuments(),
      ContactMessage.countDocuments({ isRead: false })
    ]);

    // Recent 5 appointments
    const recentAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        todayAppointments,
        totalDoctors,
        activeDoctors,
        totalPatients,
        totalServices,
        unreadMessages
      },
      recentAppointments
    });
  } catch (error) {
    console.error('Stats Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch admin stats.' });
  }
});

// @route POST /api/admin/change-password
// @desc Admin change own password
router.post('/change-password', authenticateAdmin, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide both current and new password.' });
    }

    const admin = await Admin.findById(req.admin._id);
    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();

    res.json({ success: true, message: 'Admin password changed successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
});

// @route GET /api/admin/me
// @desc Verify and get current admin info
router.get('/me', authenticateAdmin, async (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      username: req.admin.username,
      email: req.admin.email,
      fullName: req.admin.fullName,
      role: req.admin.role
    }
  });
});

module.exports = router;
