const express = require('express');
const User = require('../models/User');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/members — public: get all members
router.get('/', async (req, res) => {
  try {
    const members = await User.find().select('-password').sort({ name: 1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/members/:id — public: get a single member
router.get('/:id', async (req, res) => {
  try {
    const member = await User.findById(req.params.id).select('-password');
    if (!member) return res.status(404).json({ message: 'Member not found.' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/members — admin only: add a new member
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    const { collegeId, password, name, role, batch, email } = req.body;

    const existing = await User.findOne({ collegeId });
    if (existing) {
      return res.status(400).json({ message: 'Member with this college ID already exists.' });
    }

    const user = new User({ collegeId, password, name, role: role || 'member', batch, email });
    await user.save();
    res.status(201).json(user.toJSON());
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/members/:id — member can edit own profile, admin can edit any
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own profile.' });
    }

    const allowedFields = ['name', 'bio', 'experience', 'achievements', 'profileImage', 'testimonial', 'skills', 'socialLinks', 'batch', 'email'];
    if (req.user.role === 'admin') {
      allowedFields.push('role', 'collegeId');
    }

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    // If password change requested (admin only)
    if (req.body.password && req.user.role === 'admin') {
      const user = await User.findById(req.params.id);
      user.password = req.body.password;
      Object.assign(user, updates);
      await user.save();
      return res.json(user.toJSON());
    }

    const member = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!member) return res.status(404).json({ message: 'Member not found.' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// DELETE /api/members/:id — admin only
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    const member = await User.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found.' });
    res.json({ message: 'Member deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
