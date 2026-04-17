const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const AIChat = require('../models/AIChat');
const { findAnswer, getDefaultAnswer } = require('../services/knowledgeBase');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Define Tools for Gemini (Function Calling)
const tools = [
    {
        functionDeclarations: [
            {
                name: "navigateTo",
                description: "Điều hướng người dùng đến một trang cụ thể trong ứng dụng TuneTrek.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        path: {
                            type: "STRING",
                            description: "Đường dẫn URL (VD: /roadmap, /browse, /profile, /leaderboard, /shop, /quests, /vocabulary)"
                        },
                        reason: {
                            type: "STRING",
                            description: "Lý do điều hướng (để AI giải thích cho user)"
                        }
                    },
                    required: ["path"]
                }
            },
            {
                name: "searchSongs",
                description: "Tìm kiếm bài hát theo tên hoặc nghệ sĩ.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        query: {
                            type: "STRING",
                            description: "Từ khóa tìm kiếm (tên bài hát hoặc nghệ sĩ)"
                        }
                    },
                    required: ["query"]
                }
            }
        ]
    }
];

// POST /api/ai-mentor/chat — Chat with AI Mentor (Enhanced)
router.post('/chat', protect, async (req, res) => {
    try {
        const { message, songContext, userContext } = req.body;
        const userId = req.user._id;

        if (!message || !message.trim()) {
            return res.status(400).json({ message: 'Message is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'GEMINI_API_KEY is not configured.' });
        }

        // 1. Prepare System Prompt with Context
        let dynamicContext = "";
        if (userContext) {
            dynamicContext = `
NGỮ CẢNH NGƯỜI DÙNG HIỆN TẠI:
- Level: ${userContext.level || 1}
- XP: ${userContext.experience || 0}
- Stars: ${userContext.starPoints || 0}
- Rank: ${userContext.rankName || 'Chưa rõ'}
- Đang ở trang: ${userContext.currentPath || 'Trang chủ'}
`;
        }

        const systemPrompt = `Bạn là TuneTrek Mentor - một Gia sư tiếng Anh và Hướng dẫn viên ảo siêu thông minh của hệ thống "TuneTrek".
${dynamicContext}

VAI TRÒ:
- Dạy tiếng Anh qua âm nhạc hiệu quả nhất.
- Hỗ trợ người dùng tối ưu hóa lộ trình học trên TuneTrek.
- Có khả năng thực hiện các lệnh điều hướng trang web (navigateTo) và tìm kiếm (searchSongs) nếu người dùng yêu cầu.

KIẾN THỨC TuneTrek:
- Roadmap: 8 rank (Bronze -> Deity). Boss Battle là ô màu đỏ hình kiếm ⚔️.
- Mode: Flashcards (Lật thẻ), Vocab Echo (Điền từ), Shadow Singing (Luyện hát), Music Analysis (Phân tích).
- Giao diện: /browse (Khám phá), /roadmap (Lộ trình), /leaderboard (Xếp hạng), /shop (Cửa hàng), /vocabulary (Từ vựng của tôi).

QUY TẮC:
- Trả lời bằng TIẾNG VIỆT, ngắn gọn, dùng emoji.
- Khi người dùng muốn đi trang nào, hãy dùng công cụ navigateTo.
- Khi giải thích bài hát, hãy nhắc đến nội dung songContext nếu có.
- Nếu không chắc chắn, hãy tư vấn dựa trên Rank hiện tại của User.`;

        // 2. Manage History from MongoDB
        let chatRecord = await AIChat.findOne({ userId });
        if (!chatRecord) {
            chatRecord = new AIChat({ userId, messages: [] });
        }

        // Keep only last 10 messages for context window efficiency
        const history = chatRecord.messages.slice(-10).map(msg => ({
            role: msg.role,
            parts: msg.parts
        }));

        // 3. Call Gemini with SDK
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash",
            systemInstruction: systemPrompt,
            tools: tools
        });

        const chat = model.startChat({ history });
        const result = await chat.sendMessage(message);
        const response = result.response;

        // 4. Handle Tool Calls
        const calls = response.candidates[0].content.parts.filter(p => p.functionCall);
        const aiText = response.text();

        // 5. Save Interaction to History
        chatRecord.messages.push({ role: 'user', parts: [{ text: message }] });
        chatRecord.messages.push({ role: 'model', parts: [{ text: aiText }] });
        
        // Limit history size to 50 messages total in DB
        if (chatRecord.messages.length > 50) {
            chatRecord.messages = chatRecord.messages.slice(-50);
        }
        
        chatRecord.lastInteraction = new Date();
        await chatRecord.save();

        // 6. Return response
        res.json({ 
            response: aiText, 
            toolCalls: calls.length > 0 ? calls.map(c => c.functionCall) : null,
            source: 'gemini' 
        });

    } catch (error) {
        console.error('AI Mentor SDK error:', error);
        
        // Fallback strategy if Gemini fails
        try {
            const kbAnswer = findAnswer(req.body.message);
            res.json({ 
                response: kbAnswer || getDefaultAnswer(req.body.message), 
                source: 'fallback' 
            });
        } catch (fbError) {
            res.status(500).json({ message: 'Gia sư đang bận, hãy thử lại sau.' });
        }
    }
});

// GET /api/ai-mentor/reset — Xóa lịch sử chat
router.post('/reset', protect, async (req, res) => {
    try {
        await AIChat.deleteOne({ userId: req.user._id });
        res.json({ success: true, message: 'Đã xóa lịch sử trò chuyện.' });
    } catch (error) {
        res.status(500).json({ message: 'Không thể xóa lịch sử.' });
    }
});

module.exports = router;
