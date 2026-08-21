const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');
const { authenticateAdmin } = require('../middleware/auth');

// @route POST /api/contact
// @desc Public submit inquiry or message
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const newMessage = new ContactMessage({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      subject: subject || 'General Inquiry',
      message: message.trim()
    });

    await newMessage.save();

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully! Our team will contact you shortly.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
});

// @route GET /api/contact
// @desc Admin get all contact inquiries
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch messages.' });
  }
});

// @route PATCH /api/contact/:id/read
// @desc Admin mark message as read/unread
router.patch('/:id/read', authenticateAdmin, async (req, res) => {
  try {
    const { isRead, adminReply } = req.body;
    const message = await ContactMessage.findById(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });

    if (isRead !== undefined) message.isRead = isRead;
    if (adminReply !== undefined) message.adminReply = adminReply;

    await message.save();

    res.json({ success: true, message: 'Message updated.', data: message });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update message status.' });
  }
});

// @route DELETE /api/contact/:id
// @desc Admin delete inquiry
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });
    res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete message.' });
  }
});

module.exports = router;
