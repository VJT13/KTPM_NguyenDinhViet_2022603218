const User = require('../models/User');

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Sync user stats (stars, xp, level)
// @route   POST /api/users/sync
// @access  Private
const syncUserStats = async (req, res) => {
    try {
        const { starPoints, experience, level } = req.body;
        const user = await User.findById(req.user._id);

        if (user) {
            if (starPoints !== undefined) user.starPoints = starPoints;
            if (experience !== undefined) user.experience = experience;
            if (level !== undefined) user.level = level;
            await user.save();
            res.json({
                message: 'Stats synced successfully',
                starPoints: user.starPoints,
                experience: user.experience
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getUserProfile,
    syncUserStats
};
