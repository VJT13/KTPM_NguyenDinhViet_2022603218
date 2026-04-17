const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Song = require('./src/models/Song');
const User = require('./src/models/User');

async function fixAndSync() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Give users some starting stars in DB if they have 0
        await User.updateMany(
            { starPoints: 0 },
            { $set: { starPoints: 5000 } }
        );
        console.log('Granted 5000 stars to users with 0 points');

        // 2. Make all current songs free, except 2 for trial
        // Songs for Trial
        const trialSongIds = [
            '69845bcebedcec8f2573cd0e', // Die with a smile
            '69899f4ec685dda2bcc8c537'  // Stay
        ];

        // Set ALL others to isFree: true
        await Song.updateMany(
            { _id: { $nin: trialSongIds } },
            { $set: { isFree: true, isFreeOfWeek: false } }
        );
        console.log('Set all other songs to isFree: true');

        // Set Trial songs
        const freeUntil = new Date();
        freeUntil.setDate(freeUntil.getDate() + 7);
        await Song.updateMany(
            { _id: { $in: trialSongIds } },
            { $set: { isFree: false, isFreeOfWeek: true, freeUntil: freeUntil } }
        );
        console.log('Set Die with a smile and Stay to Free Trial');

        await mongoose.connection.close();
        console.log('Done');
    } catch (error) {
        console.error('Error:', error);
    }
}

fixAndSync();
