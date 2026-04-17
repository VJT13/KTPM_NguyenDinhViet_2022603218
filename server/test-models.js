const mongoose = require('mongoose');
const User = require('./src/models/User');
const Song = require('./src/models/Song');
const Quest = require('./src/models/Quest');
const connectDB = require('./src/db');
const dotenv = require('dotenv');

dotenv.config();

const testModels = async () => {
    try {
        await connectDB();
        console.log('DB Connected for Test');

        // Test User
        const user = new User({
            username: 'test_user_' + Date.now(),
            email: 'test' + Date.now() + '@example.com',
            password: 'hashed_password_123'
        });
        await user.save();
        console.log('User saved:', user.username);

        // Test Song
        const song = new Song({
            title: 'Test Song',
            artist: 'Test Artist',
            youtubeId: 'ABCDEF12345',
            lyrics: [{ time: 10, text: 'Hello World' }]
        });
        await song.save();
        console.log('Song saved:', song.title);

        // Test Quest
        const quest = new Quest({
            title: 'Daily Login',
            requirementType: 'login',
            requirementValue: 1,
            rewardPoints: 10
        });
        await quest.save();
        console.log('Quest saved:', quest.title);

        console.log('ALL TESTS PASSED');
        process.exit(0);
    } catch (error) {
        console.error('TEST FAILED:', error);
        process.exit(1);
    }
};

testModels();
