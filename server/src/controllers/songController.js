const Song = require('../models/Song');
const { fetchYouTubeMetadata } = require('../utils/youtubeHelper');

// @desc    Create a new song
// @route   POST /api/songs
// @access  Private/Admin (Currently Public for simplicity in Phase 1)
const createSong = async (req, res) => {
    try {
        const { title, artist, youtubeId, lyrics, difficulty, duration, genre, genres, language, isFree, unlockPrice } = req.body;

        if (!title || !artist || !youtubeId || !lyrics) {
            return res.status(400).json({ message: 'Please add all required fields' });
        }

        // Fetch YouTube metadata for category and auto-detect genre if not provided
        const metadata = await fetchYouTubeMetadata(youtubeId);

        const song = await Song.create({
            title,
            artist,
            youtubeId,
            lyrics, // Expecting parsed JSON array [{time, text}]
            difficulty,
            duration,
            genre: genre || metadata.genre, // Use provided genre or auto-detected
            genres: genres || [],
            language: language || 'en',
            isFree: isFree !== undefined ? isFree : true, // Default to free if not specified
            unlockPrice: unlockPrice || 50,
            category: metadata.category,
            thumbnail: metadata.thumbnail
        });

        res.status(201).json(song);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all songs
// @route   GET /api/songs
// @access  Public
const getSongs = async (req, res) => {
    try {
        const { genre } = req.query;

        // Filter by genre if provided
        const filter = genre ? { genre } : {};
        const songs = await Song.find(filter);

        res.json(songs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get song by ID
// @route   GET /api/songs/:id
// @access  Public
const getSongById = async (req, res) => {
    try {
        const song = await Song.findById(req.params.id);

        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }

        res.json(song);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a song
// @route   PUT /api/songs/:id
// @access  Private
const updateSong = async (req, res) => {
    try {
        const { title, artist, youtubeId, lyrics, difficulty, duration, genre, genres, language, category, isFree, unlockPrice } = req.body;

        const song = await Song.findById(req.params.id);

        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }

        song.title = title || song.title;
        song.artist = artist || song.artist;
        song.youtubeId = youtubeId || song.youtubeId;
        song.lyrics = lyrics || song.lyrics;
        song.difficulty = difficulty || song.difficulty;
        song.duration = duration || song.duration;
        song.genre = genre || song.genre;
        if (genres !== undefined) song.genres = genres;
        if (language !== undefined) song.language = language;
        if (isFree !== undefined) song.isFree = isFree;
        if (unlockPrice !== undefined) song.unlockPrice = unlockPrice;
        song.category = category || song.category;

        const updatedSong = await song.save();
        res.json(updatedSong);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a song
// @route   DELETE /api/songs/:id
// @access  Private
const deleteSong = async (req, res) => {
    try {
        const song = await Song.findById(req.params.id);

        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }

        await song.deleteOne();
        res.json({ message: 'Song removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Randomize 5-6 songs as "Free of the Week"
// @route   POST /api/songs/randomize-weekly
// @access  Private/Admin
const randomizeWeeklySongs = async (req, res) => {
    try {
        // 1. Reset all existing weekly free songs
        await Song.updateMany({}, { isFreeOfWeek: false, freeUntil: null });

        // 2. Find all songs that are NOT permanently free
        const paidSongs = await Song.find({ isFree: false });

        if (paidSongs.length === 0) {
            return res.status(200).json({ message: 'No paid songs available to randomize' });
        }

        // 3. Shuffle and pick 5-6
        const count = Math.min(paidSongs.length, 6);
        const shuffled = paidSongs.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, count);

        // 4. Update the selected songs
        const freeUntil = new Date();
        freeUntil.setDate(freeUntil.getDate() + 7); // 7 days from now

        const updatedIds = selected.map(s => s._id);
        await Song.updateMany(
            { _id: { $in: updatedIds } },
            { isFreeOfWeek: true, freeUntil: freeUntil }
        );

        res.json({
            message: `Successfully randomized ${count} songs for the week`,
            updatedSongs: selected.map(s => s.title)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createSong,
    getSongs,
    getSongById,
    updateSong,
    deleteSong,
    randomizeWeeklySongs,
};
