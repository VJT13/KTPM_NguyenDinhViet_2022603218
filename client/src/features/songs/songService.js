import axios from 'axios';

const API_URL = 'http://localhost:5000/api/songs/';

const createSong = async (songData, token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await axios.post(API_URL, songData, config);
    return response.data;
};

const getSongs = async () => {
    const response = await axios.get(API_URL);
    return response.data;
}

const songService = {
    createSong,
    getSongs
};

export default songService;
