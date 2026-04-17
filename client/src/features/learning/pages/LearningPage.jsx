import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import VideoPlayer from '../components/VideoPlayer';
import LyricsDisplay from '../components/LyricsDisplay';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const LearningPage = () => {
    const { id } = useParams();
    const [song, setSong] = useState(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [activeLevel, setActiveLevel] = useState(1);

    useEffect(() => {
        const fetchSong = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/songs');
                const foundSong = response.data.find(s => s._id === id);
                setSong(foundSong);
            } catch (error) {
                console.error("Failed to fetch song", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSong();
    }, [id]);

    const handleTimeUpdate = (time) => {
        setCurrentTime(time);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-lg font-medium text-slate-600">Loading your song...</p>
                </div>
            </div>
        );
    }

    if (!song) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card className="glass-effect max-w-md">
                    <CardHeader>
                        <CardTitle className="text-2xl text-red-600">Song not found</CardTitle>
                        <CardDescription>The song you're looking for doesn't exist.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/">
                            <Button className="w-full">Back to Home</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const levels = [
        { id: 1, name: 'Listen & Read', icon: '👂', color: 'from-green-500 to-emerald-500', description: 'Follow lyrics as music plays' },
        { id: 2, name: 'Fill Blanks', icon: '✍️', color: 'from-yellow-500 to-orange-500', description: 'Complete missing words' },
        { id: 3, name: 'Speak & Record', icon: '🎤', color: 'from-red-500 to-pink-500', description: 'Practice pronunciation' },
    ];

    return (
        <div className="min-h-screen pb-8">
            {/* Header */}
            <div className="glass-effect border-b shadow-md sticky top-0 z-40 animate-slide-up">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <Link to="/">
                                <Button variant="outline" size="sm" className="border-2">
                                    <span className="mr-1">←</span>
                                    Back
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold gradient-text">{song.title}</h1>
                                <p className="text-sm text-slate-600 flex items-center gap-2">
                                    <span>🎤</span>
                                    {song.artist}
                                    <span className="mx-2">•</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs ${song.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                                            song.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                        }`}>
                                        {song.difficulty}
                                    </span>
                                </p>
                            </div>
                        </div>
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border-2 border-purple-200">
                            <span>⏱️</span>
                            <span className="font-mono font-semibold">
                                {Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-6 max-w-7xl">
                {/* Level Selection */}
                <div className="mb-6 animate-fade-in">
                    <div className="glass-effect rounded-2xl p-4 border-2">
                        <h3 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
                            <span>🎯</span>
                            Choose Learning Mode
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {levels.map((level) => (
                                <button
                                    key={level.id}
                                    onClick={() => setActiveLevel(level.id)}
                                    className={`p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${activeLevel === level.id
                                            ? `bg-gradient-to-r ${level.color} text-white shadow-lg border-transparent`
                                            : 'glass-effect border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">{level.icon}</span>
                                        <div className="text-left">
                                            <div className={`font-bold ${activeLevel === level.id ? 'text-white' : 'text-slate-800'}`}>
                                                Level {level.id}
                                            </div>
                                            <div className={`text-sm ${activeLevel === level.id ? 'text-white/90' : 'text-slate-600'}`}>
                                                {level.name}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Learning Area */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Left: Video Player (3 cols) */}
                    <div className="lg:col-span-3 space-y-4 animate-scale-in">
                        <Card className="glass-effect border-2 shadow-xl overflow-hidden">
                            <CardContent className="p-4">
                                <VideoPlayer
                                    videoId={song.youtubeId}
                                    onTimeUpdate={handleTimeUpdate}
                                />
                            </CardContent>
                        </Card>

                        {/* Level Description */}
                        <Card className={`glass-effect border-2 bg-gradient-to-r ${levels[activeLevel - 1].color} text-white`}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <span>{levels[activeLevel - 1].icon}</span>
                                    Level {activeLevel}: {levels[activeLevel - 1].name}
                                </CardTitle>
                                <CardDescription className="text-white/90 text-base">
                                    {levels[activeLevel - 1].description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {activeLevel === 1 && (
                                    <div className="space-y-2">
                                        <p className="text-sm text-white/90">
                                            • Watch the video and read along with the lyrics
                                        </p>
                                        <p className="text-sm text-white/90">
                                            • Pay attention to pronunciation and rhythm
                                        </p>
                                        <p className="text-sm text-white/90">
                                            • Try to understand the meaning of each line
                                        </p>
                                    </div>
                                )}
                                {activeLevel === 2 && (
                                    <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
                                        <p className="font-semibold">🚧 Coming Soon!</p>
                                        <p className="text-sm text-white/80 mt-1">This feature is under development</p>
                                    </div>
                                )}
                                {activeLevel === 3 && (
                                    <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-center">
                                        <p className="font-semibold">🚧 Coming Soon!</p>
                                        <p className="text-sm text-white/80 mt-1">This feature is under development</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Lyrics (2 cols) */}
                    <div className="lg:col-span-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <Card className="glass-effect border-2 shadow-xl sticky top-24">
                            <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-blue-50">
                                <CardTitle className="flex items-center gap-2">
                                    <span>📜</span>
                                    Lyrics
                                </CardTitle>
                                <CardDescription>
                                    Follow along as the song plays
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-0">
                                <LyricsDisplay
                                    lyrics={song.lyrics}
                                    currentTime={currentTime}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LearningPage;
