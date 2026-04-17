const express = require('express');
const router = express.Router();
const { createSong, getSongs, getSongById, updateSong, deleteSong, randomizeWeeklySongs } = require('../controllers/songController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createSong).get(getSongs);
router.route('/randomize-weekly').post(protect, randomizeWeeklySongs);
router.route('/:id')
    .get(getSongById)
    .put(protect, updateSong)
    .delete(protect, deleteSong);

module.exports = router;
