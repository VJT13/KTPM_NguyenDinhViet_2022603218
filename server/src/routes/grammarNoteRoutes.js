const express = require('express');
const router = express.Router();
const GrammarNote = require('../models/GrammarNote');
const { protect } = require('../middleware/authMiddleware');

// GET /api/grammar-notes/:songId - Get all grammar notes for a song
router.get('/:songId', async (req, res) => {
    try {
        const notes = await GrammarNote.find({ songId: req.params.songId })
            .sort({ lineIndex: 1, startWord: 1 });
        res.json(notes);
    } catch (error) {
        console.error('Error fetching grammar notes:', error);
        res.status(500).json({ message: 'Failed to fetch grammar notes' });
    }
});

// POST /api/grammar-notes - Create a grammar note (admin only)
router.post('/', protect, async (req, res) => {
    try {
        // Check admin role
        if (!req.user.roles || !req.user.roles.includes('admin')) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { songId, lineIndex, startWord, endWord, highlightText, grammarPattern, explanation, exampleSentence, language } = req.body;

        const note = new GrammarNote({
            songId,
            lineIndex,
            startWord,
            endWord,
            highlightText,
            grammarPattern,
            explanation,
            exampleSentence,
            language,
        });

        const saved = await note.save();
        res.status(201).json(saved);
    } catch (error) {
        console.error('Error creating grammar note:', error);
        res.status(500).json({ message: 'Failed to create grammar note' });
    }
});

// DELETE /api/grammar-notes/:id - Delete a grammar note (admin only)
router.delete('/:id', protect, async (req, res) => {
    try {
        // Check admin role
        if (!req.user.roles || !req.user.roles.includes('admin')) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const deleted = await GrammarNote.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Grammar note not found' });
        }
        res.json({ message: 'Grammar note deleted' });
    } catch (error) {
        console.error('Error deleting grammar note:', error);
        res.status(500).json({ message: 'Failed to delete grammar note' });
    }
});

module.exports = router;
