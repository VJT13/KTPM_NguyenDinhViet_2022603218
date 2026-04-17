const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    googleId: {
        type: String,
        default: null,
    },
    avatar: {
        type: String,
        default: null,
    },
    roles: {
        type: [String],
        default: ['user'], // 'user', 'admin'
    },
    starPoints: {
        type: Number,
        default: 0,
    },
    experience: {
        type: Number,
        default: 0,
    },
    purchasedPacks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SongPack',
    }],
    purchasedSongs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song',
    }],
    level: {
        type: Number,
        default: 1,
    },
}, {
    timestamps: true,
});

// Index for leaderboard: sort by experience descending
userSchema.index({ experience: -1 });

const User = mongoose.model('User', userSchema);
module.exports = User;
