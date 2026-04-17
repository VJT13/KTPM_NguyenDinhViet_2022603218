const mongoose = require('mongoose');

const aiChatSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    messages: [{
        role: {
            type: String,
            enum: ['user', 'model'],
            required: true
        },
        parts: [{
            text: {
                type: String,
                required: true
            }
        }],
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    lastInteraction: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// TTL index to expire chats after 30 days of inactivity if needed
// aiChatSchema.index({ lastInteraction: 1 }, { expireAfterSeconds: 2592000 });

const AIChat = mongoose.model('AIChat', aiChatSchema);
module.exports = AIChat;
