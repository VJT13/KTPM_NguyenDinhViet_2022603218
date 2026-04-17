const mongoose = require('mongoose');

const grammarNoteSchema = new mongoose.Schema({
    songId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song',
        required: true,
        index: true,
    },
    lineIndex: {
        type: Number,
        required: true,
    },
    startWord: {
        type: Number,
        required: true,
    },
    endWord: {
        type: Number,
        required: true,
    },
    highlightText: {
        type: String,
        required: true,
    },
    grammarPattern: {
        type: String,
        required: true,
    },
    explanation: {
        type: String,
        required: true,
    },
    exampleSentence: {
        type: String,
    },
    language: {
        type: String,
        default: 'en',
    },
}, {
    timestamps: true,
});

const GrammarNote = mongoose.model('GrammarNote', grammarNoteSchema);
module.exports = GrammarNote;
