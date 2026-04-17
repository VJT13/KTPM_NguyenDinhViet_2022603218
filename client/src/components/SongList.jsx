import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import songService from '../features/songs/songService';

const SongList = () => {
    const [songs, setSongs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSongs = async () => {
            try {
                const data = await songService.getSongs();
                setSongs(data);
            } catch (error) {
                console.error("Error fetching songs", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSongs();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-[#1DB954] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[#b3b3b3]">Loading songs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {songs.map((song, index) => (
                <Link
                    key={song._id}
                    to={`/learn/${song._id}`}
                    className="spotify-card p-4 group cursor-pointer hover-lift animate-scale-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                >
                    <div className="relative mb-4">
                        <img
                            src={`https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`}
                            alt={song.title}
                            className="w-full aspect-square object-cover rounded-md shadow-lg"
                        />
                        <div className="absolute bottom-2 right-2 w-12 h-12 spotify-bg-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 shadow-xl">
                            <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="font-bold text-white mb-1 truncate group-hover:text-[#1DB954] transition-colors">
                        {song.title}
                    </h3>
                    <p className="text-sm text-[#b3b3b3] truncate">{song.artist}</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${song.difficulty === 'Easy' ? 'bg-green-900/50 text-green-400' :
                                song.difficulty === 'Medium' ? 'bg-yellow-900/50 text-yellow-400' :
                                    'bg-red-900/50 text-red-400'
                            }`}>
                            {song.difficulty}
                        </span>
                    </div>
                </Link>
            ))}
            {songs.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-24 h-24 bg-[#282828] rounded-full flex items-center justify-center mb-4">
                        <span className="text-5xl">🎼</span>
                    </div>
                    <p className="text-xl font-bold text-white mb-2">No songs yet</p>
                    <p className="text-[#b3b3b3]">Ask an admin to upload your first song!</p>
                </div>
            )}
        </div>
    );
};

export default SongList;
