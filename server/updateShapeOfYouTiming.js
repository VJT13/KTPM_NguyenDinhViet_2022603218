const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

// Song Schema
const songSchema = new mongoose.Schema({
    title: { type: String, required: true },
    artist: { type: String, required: true },
    youtubeId: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    lyrics: [
        {
            time: { type: Number, required: true },
            text: { type: String, required: true },
        },
    ],
    duration: { type: Number, required: true },
}, { timestamps: true });

const Song = mongoose.model('Song', songSchema);

// Update Shape of You with corrected timing (accounts for intro/delay)
const updateShapeOfYou = async () => {
    await connectDB();

    try {
        const updatedLyrics = [
            { time: 12.00, text: "The club isn't the best place to find a lover" },
            { time: 16.00, text: "So the bar is where I go" },
            { time: 20.50, text: "Me and my friends at the table doing shots" },
            { time: 23.00, text: "Drinking fast and then we talk slow" },
            { time: 27.00, text: "Come over and start up a conversation with just me" },
            { time: 32.00, text: "And trust me I'll give it a chance now" },
            { time: 35.50, text: "Take my hand, stop, put Van the Man on the jukebox" },
            { time: 40.00, text: "And then we start to dance, and now I'm singing like" },
            { time: 44.00, text: "Girl, you know I want your love" },
            { time: 48.00, text: "Your love was handmade for somebody like me" },
            { time: 52.00, text: "Come on now, follow my lead" },
            { time: 55.00, text: "I may be crazy, don't mind me" },
            { time: 58.50, text: "Say, boy, let's not talk too much" },
            { time: 62.00, text: "Grab on my waist and put that body on me" },
            { time: 66.00, text: "Come on now, follow my lead" },
            { time: 69.00, text: "Come, come on now, follow my lead" },
            { time: 72.50, text: "I'm in love with the shape of you" },
            { time: 76.00, text: "We push and pull like a magnet do" },
            { time: 80.00, text: "Although my heart is falling too" },
            { time: 83.50, text: "I'm in love with your body" },
            { time: 87.00, text: "And last night you were in my room" },
            { time: 90.50, text: "And now my bedsheets smell like you" },
            { time: 94.00, text: "Every day discovering something brand new" },
            { time: 98.00, text: "I'm in love with your body" },
            { time: 101.50, text: "Oh I, oh I, oh I, oh I" },
            { time: 105.50, text: "I'm in love with your body" },
            { time: 109.00, text: "Oh I, oh I, oh I, oh I" },
            { time: 113.00, text: "I'm in love with your body" },
            { time: 116.50, text: "Oh I, oh I, oh I, oh I" },
            { time: 120.50, text: "I'm in love with your body" },
            { time: 124.00, text: "Every day discovering something brand new" },
            { time: 128.00, text: "I'm in love with the shape of you" },
        ];

        const result = await Song.findOneAndUpdate(
            { title: "Shape of You", artist: "Ed Sheeran" },
            {
                lyrics: updatedLyrics,
                duration: 234
            },
            { new: true }
        );

        if (result) {
            console.log('✅ Successfully updated "Shape of You" timing!');
            console.log('Updated', updatedLyrics.length, 'lyrics lines');
        } else {
            console.log('❌ Song not found');
        }
    } catch (error) {
        console.error('Error updating song:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the script
updateShapeOfYou();
