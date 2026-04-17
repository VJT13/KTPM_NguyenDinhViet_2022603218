const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Song = require('./src/models/Song');

async function listSongs() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const songs = await Song.find({}, '_id title artist isFree isFreeOfWeek');
        console.log(JSON.stringify(songs, null, 2));

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
    }
}

listSongs();
