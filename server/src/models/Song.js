const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    artist: {
        type: String,
        required: true,
    },
    youtubeId: {
        type: String,
        required: true,
    },
    thumbnail: {
        type: String,
    },
    lyrics: [{
        time: { type: Number, required: true },
        text: { type: String, required: true }
    }],
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Easy'
    },
    genre: {
        type: String,
        enum: ['Pop', 'Rock', 'Ballad', 'R&B', 'Hip Hop', 'Country', 'Electronic', 'Indie', 'Jazz', 'Other'],
        default: 'Pop'
    },
    genres: [{
        type: String,
        enum: ['Pop', 'Rock', 'Ballad', 'R&B', 'Hip Hop', 'Country', 'Electronic', 'Indie', 'Jazz', 'Other']
    }],
    category: {
        type: String, // YouTube category (Music, Entertainment, etc.)
    },
    duration: {
        type: Number, // in seconds
    },
    language: {
        type: String,
        enum: ['en', 'ko', 'ja', 'zh'],
        default: 'en'
    },
    isFree: {
        type: Boolean,
        default: false,
    },
    unlockPrice: {
        type: Number,
        default: 50, // Star cost for individual purchase
    },
    isFreeOfWeek: {
        type: Boolean,
        default: false,
    },
    freeUntil: {
        type: Date,
    }
}, {
    timestamps: true,
});

const Song = mongoose.model('Song', songSchema);
module.exports = Song;
