const express = require('express');
const Project = require('../models/Project');
const Application = require('../models/Application');
const Discussion = require('../models/Discussion');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects — public: list all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('members', 'name profileImage')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/projects/:id — public
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'name profileImage collegeId')
      .populate('createdBy', 'name');
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/projects — admin only: create a project
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    const project = new Project({ ...req.body, createdBy: req.user._id });
    await project.save();

    // Create a discussion thread for this project
    const discussion = new Discussion({ project: project._id, messages: [] });
    await discussion.save();

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/projects/:id — admin only: update project
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('members', 'name profileImage');
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// DELETE /api/projects/:id — admin only
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ project: req.params.id });
    await Discussion.findOneAndDelete({ project: req.params.id });
    res.json({ message: 'Project and related data deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/projects/:id/apply — member: apply to a project
router.post('/:id/apply', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    // Check if already a member
    if (project.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member of this project.' });
    }

    // Check for pending application
    const pendingApp = await Application.findOne({
      project: req.params.id,
      applicant: req.user._id,
      status: 'pending'
    });
    if (pendingApp) {
      return res.status(400).json({ message: 'You already have a pending application.' });
    }

    // Check 3-month cooldown after rejection
    const lastRejection = await Application.findOne({
      project: req.params.id,
      applicant: req.user._id,
      status: 'rejected'
    }).sort({ rejectedAt: -1 });

    if (lastRejection && lastRejection.rejectedAt) {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      if (lastRejection.rejectedAt > threeMonthsAgo) {
        const canApplyAfter = new Date(lastRejection.rejectedAt);
        canApplyAfter.setMonth(canApplyAfter.getMonth() + 3);
        return res.status(400).json({
          message: `You were rejected. You can re-apply after ${canApplyAfter.toLocaleDateString()}.`,
          rejectionReason: lastRejection.rejectionReason,
          canApplyAfter
        });
      }
    }

    const { collegeId, batch, cgpa, projectsBrief, achievementsBrief } = req.body;
    const application = new Application({
      project: req.params.id,
      applicant: req.user._id,
      collegeId,
      batch,
      cgpa,
      projectsBrief,
      achievementsBrief
    });
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/projects/:id/applications — admin: get all applications for a project
router.get('/:id/applications', auth, isAdmin, async (req, res) => {
  try {
    const applications = await Application.find({ project: req.params.id })
      .populate('applicant', 'name collegeId profileImage')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/projects/my/applications — member: get all my applications
router.get('/my/applications', auth, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('project', 'title status')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/projects/applications/:appId/review — admin: accept or reject
router.put('/applications/:appId/review', auth, isAdmin, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected.' });
    }

    if (status === 'rejected' && !rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required.' });
    }

    const application = await Application.findById(req.params.appId);
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    application.status = status;
    application.reviewedBy = req.user._id;

    if (status === 'rejected') {
      application.rejectionReason = rejectionReason;
      application.rejectedAt = new Date();
    }

    if (status === 'accepted') {
      await Project.findByIdAndUpdate(application.project, {
        $addToSet: { members: application.applicant }
      });
    }

    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
