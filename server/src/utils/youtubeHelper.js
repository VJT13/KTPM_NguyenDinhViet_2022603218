// YouTube Data API helper to fetch video details and category
async function fetchYouTubeMetadata(youtubeId) {
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
        console.warn('YOUTUBE_API_KEY not found in environment variables');
        return { category: null, genre: 'Pop' }; // Default fallback
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${youtubeId}&key=${apiKey}`
        );

        if (!response.ok) {
            throw new Error(`YouTube API error: ${response.status}`);
        }

        const data = await response.json();

        if (!data.items || data.items.length === 0) {
            return { category: null, genre: 'Pop' };
        }

        const video = data.items[0].snippet;
        const category = video.categoryId;

        // Map YouTube category to music genre (rough mapping)
        const genreMap = {
            '10': 'Pop', // Music category
            '1': 'Pop',  // Film & Animation
            '24': 'Other', // Entertainment
        };

        // Try to detect genre from title/description keywords
        const title = video.title.toLowerCase();
        const description = video.description.toLowerCase();

        let detectedGenre = genreMap[category] || 'Pop';

        // Keyword-based genre detection
        if (title.includes('rock') || description.includes('rock')) detectedGenre = 'Rock';
        else if (title.includes('ballad') || description.includes('ballad')) detectedGenre = 'Ballad';
        else if (title.includes('r&b') || title.includes('rnb')) detectedGenre = 'R&B';
        else if (title.includes('hip hop') || title.includes('rap')) detectedGenre = 'Hip Hop';
        else if (title.includes('country')) detectedGenre = 'Country';
        else if (title.includes('electronic') || title.includes('edm')) detectedGenre = 'Electronic';
        else if (title.includes('indie')) detectedGenre = 'Indie';
        else if (title.includes('jazz')) detectedGenre = 'Jazz';

        return {
            category: video.categoryId,
            genre: detectedGenre,
            thumbnail: video.thumbnails?.high?.url || video.thumbnails?.default?.url
        };
    } catch (error) {
        console.error('YouTube API fetch error:', error);
        return { category: null, genre: 'Pop' };
    }
}

module.exports = { fetchYouTubeMetadata };
