const express = require('express');
const router = express.Router();
const CommitteeMember = require('../models/CommitteeMember');

router.get('/', async (req, res) => {
  try {
    const members = await CommitteeMember.find().sort({ sortOrder: 1, createdAt: 1 });
    res.status(200).json({ success: true, data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Member routes healthy' });
});

module.exports = router;