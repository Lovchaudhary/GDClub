const express = require('express');
const BlogPost = require('../models/BlogPost');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/blog — public: list all posts
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const posts = await BlogPost.find(filter)
      .populate('createdBy', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/blog/:id — public
router.get('/:id', async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id)
      .populate('createdBy', 'name profileImage');
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/blog — admin only
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    const post = new BlogPost({ ...req.body, createdBy: req.user._id });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/blog/:id — admin only
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// DELETE /api/blog/:id — admin only
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    await BlogPost.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
