const mongoose = require('mongoose');

const aiCacheSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true,
        index: true,
    },
    // Các từ khóa rút trích tự động từ câu hỏi (để tìm kiếm tương tự)
    keywords: [{
        type: String,
    }],
    answer: {
        type: String,
        required: true,
    },
    // Số lần câu này được hỏi lại (phổ biến = ưu tiên cao)
    hitCount: {
        type: Number,
        default: 1,
    },
    source: {
        type: String,
        enum: ['gemini', 'manual'],
        default: 'gemini',
    },
}, {
    timestamps: true,
});

// Text index for fuzzy search
aiCacheSchema.index({ question: 'text', keywords: 'text' });

const AICache = mongoose.model('AICache', aiCacheSchema);
module.exports = AICache;
