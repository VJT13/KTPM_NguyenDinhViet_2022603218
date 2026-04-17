import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import songService from '../songs/songService';
import { parseLrc } from '../../utils/lrcParser';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

const AdminPage = () => {
    const { user } = useAuthStore();
    const [formData, setFormData] = useState({
        title: '',
        artist: '',
        youtubeId: '',
        difficulty: 'Easy',
        lrcContent: '',
    });
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { title, artist, youtubeId, difficulty, lrcContent } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsSubmitting(true);

        try {
            const lyrics = parseLrc(lrcContent);
            if (lyrics.length === 0) {
                setMessage('Error: Invalid LRC format or empty lyrics.');
                setIsSubmitting(false);
                return;
            }

            const songData = {
                title,
                artist,
                youtubeId,
                difficulty,
                lyrics,
                duration: lyrics[lyrics.length - 1].time + 10
            };

            await songService.createSong(songData, user.token);
            setMessage('Song uploaded successfully! 🎉');
            setFormData({
                title: '',
                artist: '',
                youtubeId: '',
                difficulty: 'Easy',
                lrcContent: '',
            });
        } catch (error) {
            console.error(error);
            setMessage('Error uploading song. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const sampleLrc = `[00:00.00]The club isn't the best place to find a lover
[00:04.00]So the bar is where I go
[00:08.50]Me and my friends at the table doing shots
[00:11.00]Drinking fast and then we talk slow`;

    const fillSample = () => {
        setFormData({
            title: 'Shape of You',
            artist: 'Ed Sheeran',
            youtubeId: 'JGwWNGJdvx8',
            difficulty: 'Medium',
            lrcContent: sampleLrc,
        });
    };

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="glass-effect border-b shadow-md animate-slide-up">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-2xl">⚙️</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold gradient-text">Admin Panel</h1>
                                <p className="text-sm text-slate-600">Upload and manage songs</p>
                            </div>
                        </div>
                        <Link to="/">
                            <Button variant="outline" className="border-2 hover:border-purple-500 transition-all">
                                <span className="mr-2">🏠</span>
                                Back to Home
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Form */}
                    <div className="lg:col-span-2 animate-scale-in">
                        <Card className="glass-effect shadow-xl border-2">
                            <CardHeader>
                                <CardTitle className="text-2xl flex items-center gap-2">
                                    <span>🎵</span>
                                    Upload New Song
                                </CardTitle>
                                <CardDescription className="text-base">
                                    Add a new song to the library for students to practice English
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={onSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title" className="flex items-center gap-2">
                                            <span>📝</span> Song Title
                                        </Label>
                                        <Input
                                            type="text"
                                            id="title"
                                            name="title"
                                            value={title}
                                            onChange={onChange}
                                            placeholder="e.g. Shape of You"
                                            className="h-11 transition-all focus:ring-2 focus:ring-orange-500"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="artist" className="flex items-center gap-2">
                                            <span>🎤</span> Artist
                                        </Label>
                                        <Input
                                            type="text"
                                            id="artist"
                                            name="artist"
                                            value={artist}
                                            onChange={onChange}
                                            placeholder="e.g. Ed Sheeran"
                                            className="h-11 transition-all focus:ring-2 focus:ring-orange-500"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="youtubeId" className="flex items-center gap-2">
                                            <span>▶️</span> YouTube Video ID
                                        </Label>
                                        <Input
                                            type="text"
                                            id="youtubeId"
                                            name="youtubeId"
                                            value={youtubeId}
                                            onChange={onChange}
                                            placeholder="e.g. JGwWNGJdvx8"
                                            className="h-11 transition-all focus:ring-2 focus:ring-orange-500"
                                            required
                                        />
                                        <p className="text-xs text-slate-500">Find this in the YouTube URL: youtube.com/watch?v=<strong>JGwWNGJdvx8</strong></p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="difficulty" className="flex items-center gap-2">
                                            <span>📊</span> Difficulty Level
                                        </Label>
                                        <Select
                                            id="difficulty"
                                            name="difficulty"
                                            value={difficulty}
                                            onChange={onChange}
                                            className="transition-all focus:ring-2 focus:ring-orange-500"
                                        >
                                            <option value="Easy">Easy 🟢</option>
                                            <option value="Medium">Medium 🟡</option>
                                            <option value="Hard">Hard 🔴</option>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="lrcContent" className="flex items-center gap-2">
                                                <span>📜</span> LRC Lyrics
                                            </Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={fillSample}
                                                className="text-xs"
                                            >
                                                Fill Sample
                                            </Button>
                                        </div>
                                        <Textarea
                                            id="lrcContent"
                                            name="lrcContent"
                                            value={lrcContent}
                                            onChange={onChange}
                                            placeholder="[00:12.00]First line of lyrics&#10;[00:15.50]Second line of lyrics"
                                            className="font-mono text-sm h-48 transition-all focus:ring-2 focus:ring-orange-500"
                                            required
                                        />
                                        <p className="text-xs text-slate-500">Format: [MM:SS.MS]Lyrics text</p>
                                    </div>

                                    {message && (
                                        <div className={`p-4 rounded-lg border-2 animate-slide-up ${message.includes('Error')
                                                ? 'bg-red-50 text-red-700 border-red-200'
                                                : 'bg-green-50 text-green-700 border-green-200'
                                            }`}>
                                            <div className="flex items-center gap-2">
                                                <span>{message.includes('Error') ? '❌' : '✅'}</span>
                                                <span className="font-medium">{message}</span>
                                            </div>
                                        </div>
                                    )}

                                    <Button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full h-12 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                                    >
                                        {isSubmitting ? (
                                            <span className="flex items-center gap-2">
                                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                Uploading...
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                <span>🚀</span>
                                                Upload Song
                                            </span>
                                        )}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Info & Tips */}
                    <div className="space-y-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        <Card className="glass-effect border-2 border-blue-200 bg-blue-50/50">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <span>💡</span>
                                    Quick Tips
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="flex gap-2">
                                    <span className="text-blue-600">•</span>
                                    <p>Use simple, popular songs for beginners</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-blue-600">•</span>
                                    <p>Ensure LRC format is correct with timestamps</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-blue-600">•</span>
                                    <p>Choose songs with clear pronunciation</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-blue-600">•</span>
                                    <p>YouTube ID is case-sensitive</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-effect border-2 border-purple-200 bg-purple-50/50">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <span>📊</span>
                                    Statistics
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600">Total Songs</span>
                                    <span className="font-bold text-xl text-purple-600">12</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600">Active Users</span>
                                    <span className="font-bold text-xl text-purple-600">48</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600">Avg. Difficulty</span>
                                    <span className="font-bold text-sm text-yellow-600">Medium</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
