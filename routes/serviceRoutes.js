const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { authenticateAdmin } = require('../middleware/auth');

// @route GET /api/services
// @desc Get all services (public)
router.get('/', async (req, res) => {
  try {
    const { category, featured } = req.query;
    const query = {};

    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;

    const services = await Service.find(query).sort({ createdAt: 1 });
    res.json({ success: true, count: services.length, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch services.' });
  }
});

// @route GET /api/services/:id
// @desc Get single service
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    res.json({ success: true, service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching service.' });
  }
});

// @route POST /api/services
// @desc Admin create service
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const { title, description, icon, category, isFeatured } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const newService = new Service({
      title: title.trim(),
      description: description.trim(),
      icon: icon || 'briefcase-medical',
      category: category || 'Specialty',
      isFeatured: isFeatured !== undefined ? isFeatured : true
    });

    await newService.save();

    res.status(201).json({
      success: true,
      message: 'Service created successfully!',
      service: newService
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create service.', error: error.message });
  }
});

// @route PUT /api/services/:id
// @desc Admin update service
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    const { title, description, icon, category, isFeatured } = req.body;

    if (title) service.title = title.trim();
    if (description) service.description = description.trim();
    if (icon) service.icon = icon;
    if (category) service.category = category;
    if (isFeatured !== undefined) service.isFeatured = isFeatured;

    await service.save();

    res.json({
      success: true,
      message: 'Service updated successfully!',
      service
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update service.' });
  }
});

// @route DELETE /api/services/:id
// @desc Admin delete service
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    res.json({ success: true, message: 'Service deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete service.' });
  }
});

module.exports = router;
