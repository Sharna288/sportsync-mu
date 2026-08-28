// routes/memberRoutes.js
const express = require('express');
const router = express.Router();
const Member = require('../models/Member');

// Get all committee members (Sorted by priorityOrder)
router.get('/', async (req, res) => {
  try {
    const members = await Member.find().sort({ priorityOrder: 1 });
    res.status(200).json({ success: true, data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;