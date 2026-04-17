const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const User = require('./src/models/User');

async function checkUser() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const user = await User.findOne({ username: 'ADMIN' }); // Assuming 'admin' or just find one
        if (!user) {
            const allUsers = await User.find({}, 'username email starPoints');
            console.log('All Users:', JSON.stringify(allUsers, null, 2));
        } else {
            console.log('User status:', JSON.stringify({
                username: user.username,
                starPoints: user.starPoints,
                purchasedSongs: user.purchasedSongs
            }, null, 2));
        }

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkUser();
