const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./src/db');
const http = require('http');
const { Server } = require("socket.io");

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:3000"], // Allow Vite and Next.js clients
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/songs', require('./src/routes/songRoutes'));
app.use('/api/requests', require('./src/routes/songRequestRoutes'));
app.use('/api/grammar-notes', require('./src/routes/grammarNoteRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/song-packs', require('./src/routes/songPackRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/leaderboard', require('./src/routes/leaderboardRoutes'));
app.use('/api/ai-mentor', require('./src/routes/aiMentorRoutes'));



// Socket.io connection placeholder
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
