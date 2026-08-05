const express = require('express');
const Discussion = require('../models/Discussion');
const Project = require('../models/Project');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/discussions/my — get discussions for projects user is part of
router.get('/my', auth, async (req, res) => {
  try {
    // Find projects user is a member of or is admin
    let projectIds;
    if (req.user.role === 'admin') {
      const allProjects = await Project.find().select('_id title');
      projectIds = allProjects.map(p => ({ _id: p._id, title: p.title }));
    } else {
      const myProjects = await Project.find({ members: req.user._id }).select('_id title');
      projectIds = myProjects.map(p => ({ _id: p._id, title: p.title }));
    }

    res.json(projectIds);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/discussions/:projectId — get discussion thread for a project
router.get('/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    // Check access: must be a member of the project or admin
    if (req.user.role !== 'admin' && !project.members.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not a member of this project.' });
    }

    let discussion = await Discussion.findOne({ project: req.params.projectId })
      .populate('messages.sender', 'name profileImage role');

    if (!discussion) {
      discussion = new Discussion({ project: req.params.projectId, messages: [] });
      await discussion.save();
    }

    res.json(discussion);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/discussions/:projectId/messages — send a message
router.post('/:projectId/messages', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    // Check access
    if (req.user.role !== 'admin' && !project.members.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not a member of this project.' });
    }

    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required.' });
    }

    let discussion = await Discussion.findOne({ project: req.params.projectId });
    if (!discussion) {
      discussion = new Discussion({ project: req.params.projectId, messages: [] });
    }

    discussion.messages.push({
      sender: req.user._id,
      content: content.trim()
    });

    await discussion.save();

    // Populate the last message sender
    await discussion.populate('messages.sender', 'name profileImage role');
    const lastMessage = discussion.messages[discussion.messages.length - 1];
    res.status(201).json(lastMessage);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
