const mongoose = require('mongoose');

const songPackSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    price: {
        type: Number,
        required: true,
    },
    originalPrice: {
        type: Number, // For bundles showing discount
    },
    songs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song',
    }],
    icon: {
        type: String,
        default: 'music', // music, gift, crown, gem
    },
    color: {
        type: String,
        default: 'from-emerald-500 to-teal-500',
    },
    category: {
        type: String,
        enum: ['songs', 'bundles'],
        default: 'songs',
    },
    includedPacks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SongPack', // For bundles: which packs are included
    }],
    popular: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

const SongPack = mongoose.model('SongPack', songPackSchema);
module.exports = SongPack;
