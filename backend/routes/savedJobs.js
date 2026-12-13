const express = require('express');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorizeRoles('candidate'));

router.get('/', async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ user: req.user._id })
      .populate({ path: 'job', populate: { path: 'recruiter', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json(saved.map(item => item.job).filter(Boolean));
  } catch (error) {
    next(error);
  }
});

router.post('/:jobId', async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, status: 'Open' });
    if (!job) return res.status(404).json({ message: 'Open job not found' });
    try {
      await SavedJob.updateOne(
        { user: req.user._id, job: job._id },
        { $setOnInsert: { user: req.user._id, job: job._id } },
        { upsert: true },
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
    res.status(200).json({ message: 'Job saved' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:jobId', async (req, res, next) => {
  try {
    await SavedJob.deleteOne({ user: req.user._id, job: req.params.jobId });
    res.json({ message: 'Job removed from saved list' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
