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

// Shape of You lyrics data
const shapeOfYouData = {
    title: "Shape of You",
    artist: "Ed Sheeran",
    youtubeId: "JGwWNGJdvx8",
    difficulty: "Medium",
    duration: 234,
    lyrics: [
        { time: 0.00, text: "The club isn't the best place to find a lover" },
        { time: 4.00, text: "So the bar is where I go" },
        { time: 8.50, text: "Me and my friends at the table doing shots" },
        { time: 11.00, text: "Drinking fast and then we talk slow" },
        { time: 15.00, text: "Come over and start up a conversation with just me" },
        { time: 20.00, text: "And trust me I'll give it a chance now" },
        { time: 23.50, text: "Take my hand, stop, put Van the Man on the jukebox" },
        { time: 28.00, text: "And then we start to dance, and now I'm singing like" },
        { time: 32.00, text: "Girl, you know I want your love" },
        { time: 36.00, text: "Your love was handmade for somebody like me" },
        { time: 40.00, text: "Come on now, follow my lead" },
        { time: 43.00, text: "I may be crazy, don't mind me" },
        { time: 46.50, text: "Say, boy, let's not talk too much" },
        { time: 50.00, text: "Grab on my waist and put that body on me" },
        { time: 54.00, text: "Come on now, follow my lead" },
        { time: 57.00, text: "Come, come on now, follow my lead" },
        { time: 60.50, text: "I'm in love with the shape of you" },
        { time: 64.00, text: "We push and pull like a magnet do" },
        { time: 68.00, text: "Although my heart is falling too" },
        { time: 71.50, text: "I'm in love with your body" },
        { time: 75.00, text: "And last night you were in my room" },
        { time: 78.50, text: "And now my bedsheets smell like you" },
        { time: 82.00, text: "Every day discovering something brand new" },
        { time: 86.00, text: "I'm in love with your body" },
        { time: 89.50, text: "Oh I, oh I, oh I, oh I" },
        { time: 93.50, text: "I'm in love with your body" },
        { time: 97.00, text: "Oh I, oh I, oh I, oh I" },
        { time: 101.00, text: "I'm in love with your body" },
        { time: 104.50, text: "Oh I, oh I, oh I, oh I" },
        { time: 108.50, text: "I'm in love with your body" },
        { time: 112.00, text: "Every day discovering something brand new" },
        { time: 116.00, text: "I'm in love with the shape of you" },
        { time: 120.00, text: "One week in we let the story begin" },
        { time: 123.50, text: "We're going out on our first date" },
        { time: 127.50, text: "You and me are thrifty, so go all you can eat" },
        { time: 131.00, text: "Fill up your bag and I fill up a plate" },
        { time: 135.00, text: "We talk for hours and hours about the sweet and the sour" },
        { time: 139.00, text: "And how your family is doing okay" },
        { time: 143.00, text: "Leave and get in a taxi, then kiss in the backseat" },
        { time: 147.00, text: "Tell the driver make the radio play, and I'm singing like" },
        { time: 151.00, text: "Girl, you know I want your love" },
        { time: 155.00, text: "Your love was handmade for somebody like me" },
        { time: 159.00, text: "Come on now, follow my lead" },
        { time: 162.00, text: "I may be crazy, don't mind me" },
        { time: 165.50, text: "Say, boy, let's not talk too much" },
        { time: 169.00, text: "Grab on my waist and put that body on me" },
        { time: 173.00, text: "Come on now, follow my lead" },
        { time: 176.00, text: "Come, come on now, follow my lead" },
        { time: 179.50, text: "I'm in love with the shape of you" },
        { time: 183.00, text: "We push and pull like a magnet do" },
        { time: 187.00, text: "Although my heart is falling too" },
        { time: 190.50, text: "I'm in love with your body" },
        { time: 194.00, text: "And last night you were in my room" },
        { time: 197.50, text: "And now my bedsheets smell like you" },
        { time: 201.00, text: "Every day discovering something brand new" },
        { time: 205.00, text: "I'm in love with your body" },
        { time: 208.50, text: "Oh I, oh I, oh I, oh I" },
        { time: 212.50, text: "I'm in love with your body" },
        { time: 216.00, text: "Oh I, oh I, oh I, oh I" },
        { time: 220.00, text: "I'm in love with your body" },
        { time: 223.50, text: "Oh I, oh I, oh I, oh I" },
        { time: 227.50, text: "I'm in love with your body" },
        { time: 231.00, text: "Every day discovering something brand new" },
        { time: 234.00, text: "I'm in love with the shape of you" }
    ]
};

// Add song function
const addSong = async () => {
    await connectDB();

    try {
        // Check if song already exists
        const existingSong = await Song.findOne({
            title: shapeOfYouData.title,
            artist: shapeOfYouData.artist
        });

        if (existingSong) {
            console.log('Song "Shape of You" already exists in database!');
            console.log('Song ID:', existingSong._id);
        } else {
            const newSong = new Song(shapeOfYouData);
            await newSong.save();
            console.log('✅ Successfully added "Shape of You" to database!');
            console.log('Song ID:', newSong._id);
        }
    } catch (error) {
        console.error('Error adding song:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the script
addSong();
