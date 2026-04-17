const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Song = require('./src/models/Song');

async function updateSongs() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Make some songs permanent free
        const freeSongIds = [
            '698318aaad4fb7d982172251', // Shape of You
            '6983f8052345e68ed1206491', // Baby
            '69899eaec685dda2bcc8bcea'  // Sorry
        ];
        
        await Song.updateMany(
            { _id: { $in: freeSongIds } },
            { $set: { isFree: true, isFreeOfWeek: false } }
        );
        console.log('Updated permanent free songs');

        // 2. Make some songs Free-of-the-Week (7 days from now)
        const trialSongIds = [
            '69845bcebedcec8f2573cd0e', // Die with a smile
            '69899f4ec685dda2bcc8c537'  // Stay
        ];
        
        const freeUntil = new Date();
        freeUntil.setDate(freeUntil.getDate() + 7);

        await Song.updateMany(
            { _id: { $in: trialSongIds } },
            { $set: { isFree: false, isFreeOfWeek: true, freeUntil: freeUntil } }
        );
        console.log('Updated Free-of-the-Week songs (until ' + freeUntil.toISOString() + ')');

        // 3. Make sure others are locked
        await Song.updateMany(
            { _id: { $nin: [...freeSongIds, ...trialSongIds] } },
            { $set: { isFree: false, isFreeOfWeek: false } }
        );
        console.log('Ensured other songs are locked');

        await mongoose.connection.close();
        console.log('Done');
    } catch (error) {
        console.error('Error:', error);
    }
}

updateSongs();
