const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const seedDatabase = require('../seed');

const authRoutes = require('../routes/authRoutes');
const adminRoutes = require('../routes/adminRoutes');
const doctorRoutes = require('../routes/doctorRoutes');
const serviceRoutes = require('../routes/serviceRoutes');
const appointmentRoutes = require('../routes/appointmentRoutes');
const patientRoutes = require('../routes/patientRoutes');
const settingsRoutes = require('../routes/settingsRoutes');
const contactRoutes = require('../routes/contactRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cache database connection in serverless environment
let isConnected = false;
const connectDB = async () => {
  if (isConnected && mongoose.connection.readyState === 1) return;
  try {
    const db = await mongoose.connect(process.env.MONGODB_URI);
    isConnected = db.connections[0].readyState === 1;
    await seedDatabase();
  } catch (error) {
    console.error('Serverless DB Connect Error:', error);
  }
};

app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/contact', contactRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hospital: 'HEALTH CARE HOSPITAL',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Connecting...',
    timestamp: new Date().toISOString()
  });
});

module.exports = app;
