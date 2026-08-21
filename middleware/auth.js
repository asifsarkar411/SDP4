const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'healthcare_hospital_jwt_secret_key_2026_secure';

// Patient Authentication Middleware
const authenticatePatient = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role && decoded.role !== 'patient') {
      return res.status(403).json({ success: false, message: 'Invalid patient credentials.' });
    }

    const patient = await Patient.findById(decoded.id).select('-password');
    if (!patient) {
      return res.status(401).json({ success: false, message: 'Patient account not found.' });
    }

    req.user = patient;
    req.userId = patient._id;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Session expired or invalid token. Please log in again.' });
  }
};

// Admin Authentication Middleware
const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Admin authentication required.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded.isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied: Admin privileges required.' });
    }

    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Admin account not found.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin session. Please log in.' });
  }
};

// Optional Patient Auth
const optionalPatient = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.id) {
        const patient = await Patient.findById(decoded.id).select('-password');
        if (patient) {
          req.user = patient;
          req.userId = patient._id;
        }
      }
    }
  } catch (e) {
    // Ignore and proceed as guest
  }
  next();
};

module.exports = {
  authenticatePatient,
  authenticateAdmin,
  optionalPatient,
  JWT_SECRET
};
