const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/leaderboard — Top users by experience (public)
router.get('/', async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 20, 50);

        // MongoDB Aggregation: sort by experience desc, project safe fields only
        const topUsers = await User.find({})
            .select('username experience starPoints level createdAt')
            .sort({ experience: -1 })
            .limit(limit)
            .lean();

        // Map to leaderboard format with rank
        const leaderboard = topUsers.map((user, index) => ({
            rank: index + 1,
            name: user.username,
            stars: user.starPoints || 0,
            xp: user.experience || 0,
            level: user.level || 1,
            userId: user._id,
        }));

        res.json(leaderboard);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ message: 'Failed to fetch leaderboard' });
    }
});

module.exports = router;
