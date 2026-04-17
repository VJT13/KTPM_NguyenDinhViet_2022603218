/**
 * Migration: Set language field for all existing songs to 'en'
 * Run this once: node scripts/migrate-song-language.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Song = require('../src/models/Song');

async function migrate() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const result = await Song.updateMany(
            { language: { $exists: false } },
            { $set: { language: 'en' } }
        );

        console.log(`✅ Updated ${result.modifiedCount} songs with language: 'en'`);
        
        // Verify
        const counts = await Song.aggregate([
            { $group: { _id: '$language', count: { $sum: 1 } } }
        ]);
        console.log('Song counts by language:', counts);

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

migrate();
