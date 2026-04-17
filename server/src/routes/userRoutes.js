const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getUserProfile, syncUserStats } = require('../controllers/userController');

router.get('/me', protect, getUserProfile);
router.post('/sync', protect, syncUserStats);

module.exports = router;
