const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const SongPack = require('../models/SongPack');
const Song = require('../models/Song');
const User = require('../models/User');

// ===== PUBLIC =====

// GET /api/song-packs — List all packs (with song count)
router.get('/', async (req, res) => {
    try {
        const packs = await SongPack.find()
            .populate('songs', '_id title artist thumbnail')
            .populate('includedPacks', '_id name price songs');
        
        const result = packs.map(pack => ({
            ...pack.toObject(),
            songCount: pack.category === 'bundles'
                ? pack.includedPacks.reduce((sum, p) => sum + (p?.songs?.length || 0), 0)
                : pack.songs.length,
        }));
        
        res.json(result);
    } catch (error) {
        console.error('Get packs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ===== AUTHENTICATED USER =====

// GET /api/song-packs/my-access — Get all song IDs the user has access to
router.get('/my-access', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: 'purchasedPacks',
                populate: [
                    { path: 'songs', select: '_id' },
                    { path: 'includedPacks', populate: { path: 'songs', select: '_id' } }
                ]
            });

        const unlockedIds = new Set();

        // Songs from purchased packs
        for (const pack of user.purchasedPacks) {
            if (pack.category === 'bundles') {
                for (const subPack of pack.includedPacks) {
                    for (const song of subPack.songs) {
                        unlockedIds.add(song._id.toString());
                    }
                }
            }
            for (const song of pack.songs) {
                unlockedIds.add(song._id.toString());
            }
        }

        // Individually purchased songs
        for (const songId of user.purchasedSongs) {
            unlockedIds.add(songId.toString());
        }

        // Free songs (Permanent)
        const freeSongs = await Song.find({ isFree: true }, '_id');
        for (const song of freeSongs) {
            unlockedIds.add(song._id.toString());
        }

        // Free-of-the-week songs (Limited time)
        const now = new Date();
        const freeOfWeekSongs = await Song.find({ 
            isFreeOfWeek: true, 
            freeUntil: { $gt: now } 
        }, '_id');
        for (const song of freeOfWeekSongs) {
            unlockedIds.add(song._id.toString());
        }

        res.json({
            unlockedSongIds: Array.from(unlockedIds),
            purchasedPacks: user.purchasedPacks.map(p => p._id.toString()),
        });
    } catch (error) {
        console.error('Get access error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/song-packs/purchase/:id — Purchase a pack
router.post('/purchase/:id', protect, async (req, res) => {
    try {
        const pack = await SongPack.findById(req.params.id);
        if (!pack) return res.status(404).json({ message: 'Pack not found' });

        const user = await User.findById(req.user._id);

        // Check if already purchased
        if (user.purchasedPacks.includes(pack._id)) {
            return res.status(400).json({ message: 'Already purchased' });
        }

        // Check if enough stars
        if (user.starPoints < pack.price) {
            return res.status(400).json({ message: 'Not enough stars', required: pack.price, current: user.starPoints });
        }

        // Deduct stars and add pack
        user.starPoints -= pack.price;
        user.purchasedPacks.push(pack._id);

        // If bundle, also add included packs
        if (pack.category === 'bundles' && pack.includedPacks.length > 0) {
            for (const subPackId of pack.includedPacks) {
                if (!user.purchasedPacks.includes(subPackId)) {
                    user.purchasedPacks.push(subPackId);
                }
            }
        }

        await user.save();

        res.json({
            message: 'Purchase successful',
            starPoints: user.starPoints,
            purchasedPacks: user.purchasedPacks,
        });
    } catch (error) {
        console.error('Purchase pack error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/song-packs/purchase-song/:id — Purchase a single song
router.post('/purchase-song/:id', protect, async (req, res) => {
    try {
        const song = await Song.findById(req.params.id);
        if (!song) return res.status(404).json({ message: 'Song not found' });

        const user = await User.findById(req.user._id);

        // Check if already purchased
        if (user.purchasedSongs.includes(song._id)) {
            return res.status(400).json({ message: 'Already purchased' });
        }

        const price = song.unlockPrice || 50;

        // Check if enough stars
        if (user.starPoints < price) {
            return res.status(400).json({ message: 'Not enough stars', required: price, current: user.starPoints });
        }

        // Deduct stars and add song
        user.starPoints -= price;
        user.purchasedSongs.push(song._id);
        await user.save();

        res.json({
            message: 'Purchase successful',
            starPoints: user.starPoints,
            purchasedSongs: user.purchasedSongs,
        });
    } catch (error) {
        console.error('Purchase song error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ===== ADMIN =====

// POST /api/song-packs/admin — Create pack
router.post('/admin', protect, async (req, res) => {
    try {
        if (!req.user.roles || !req.user.roles.includes('admin')) {
            return res.status(403).json({ message: 'Admin only' });
        }
        const pack = await SongPack.create(req.body);
        res.status(201).json(pack);
    } catch (error) {
        console.error('Create pack error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/song-packs/admin/:id — Update pack
router.put('/admin/:id', protect, async (req, res) => {
    try {
        if (!req.user.roles || !req.user.roles.includes('admin')) {
            return res.status(403).json({ message: 'Admin only' });
        }
        const pack = await SongPack.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('songs', '_id title artist');
        if (!pack) return res.status(404).json({ message: 'Pack not found' });
        res.json(pack);
    } catch (error) {
        console.error('Update pack error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/song-packs/admin/:id — Delete pack
router.delete('/admin/:id', protect, async (req, res) => {
    try {
        if (!req.user.roles || !req.user.roles.includes('admin')) {
            return res.status(403).json({ message: 'Admin only' });
        }
        const pack = await SongPack.findByIdAndDelete(req.params.id);
        if (!pack) return res.status(404).json({ message: 'Pack not found' });
        res.json({ message: 'Pack deleted' });
    } catch (error) {
        console.error('Delete pack error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
