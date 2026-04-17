const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    requirementType: {
        type: String, // e.g., 'play_song', 'earn_points'
        required: true
    },
    requirementValue: {
        type: Number,
        required: true
    },
    rewardPoints: {
        type: Number,
        required: true
    }
}, {
    timestamps: true,
});

const Quest = mongoose.model('Quest', questSchema);
module.exports = Quest;
