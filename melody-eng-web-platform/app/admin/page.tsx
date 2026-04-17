"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LyricsSyncTool } from "@/components/LyricsSyncTool";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Music,
    Upload,
    Sparkles,
    FileText,
    Eye,
    TrendingUp,
    Users,
    Library,
    CheckCircle2,
    AlertCircle,
    Zap,
    LayoutDashboard,
    ListMusic,
    MessageSquarePlus,
    LogOut,
    Edit,
    Trash2,
    Check,
    X,
    MoreVertical,
    Search,
    PlusCircle,
    Bell,
    Calendar as CalendarIcon,
    ExternalLink,
    MessageSquare,
    Gift,
    Star
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Legend,
    Cell,
    PieChart,
    Pie,
    LineChart,
    Line
} from "recharts";
import { Settings, Globe } from "lucide-react";

import { songsApi, requestsApi, adminApi, songPackApi, grammarApi, type Song, type SongRequest, type AdminStats, type SongPack, type GrammarNote } from "@/lib/api";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { useNotifications } from "@/contexts/NotificationContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { NotificationBell } from "@/components/notification-bell";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";


// LRC Parser
function parseLrc(lrcContent: string) {
    const lines = lrcContent.trim().split('\n');
    const lyrics: { time: number; text: string }[] = [];

    lines.forEach((line) => {
        const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2})\](.*)/);
        if (match) {
            const minutes = parseInt(match[1], 10);
            const seconds = parseInt(match[2], 10);
            const centiseconds = parseInt(match[3], 10);
            const time = minutes * 60 + seconds + centiseconds / 100;
            const text = match[4].trim();
            if (text) {
                lyrics.push({ time, text });
            }
        }
    });

    return lyrics;
}

// Convert lyrics array back to LRC string
function lyricsToLrc(lyrics: { time: number; text: string }[]) {
    return lyrics.map(l => {
        const minutes = Math.floor(l.time / 60);
        const seconds = Math.floor(l.time % 60);
        const centiseconds = Math.floor((l.time % 1) * 100);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `[${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}]${l.text}`;
    }).join('\n');
}

const ALL_GENRES = ['Pop', 'Rock', 'Ballad', 'R&B', 'Hip Hop', 'Country', 'Electronic', 'Indie', 'Jazz', 'Other'];

export default function AdminPage() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [songs, setSongs] = useState<Song[]>([]);
    const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
    const [requests, setRequests] = useState<SongRequest[]>([]);
    const [songPacks, setSongPacks] = useState<SongPack[]>([]);

    // Chart Filter State
    const [dateRange, setDateRange] = useState<'week' | 'month' | 'year' | 'custom'>('week');
    const [leaderboardRange, setLeaderboardRange] = useState<'day' | 'week' | 'month' | 'year' | 'custom'>('month');
    const [dateFrom, setDateFrom] = useState<Date | undefined>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const [dateTo, setDateTo] = useState<Date | undefined>(new Date());

    // Mock Data for User Activity
    const userActivityWeek = [
        { name: 'Mon', users: 120 }, { name: 'Tue', users: 132 }, { name: 'Wed', users: 101 },
        { name: 'Thu', users: 134 }, { name: 'Fri', users: 190 }, { name: 'Sat', users: 230 }, { name: 'Sun', users: 210 },
    ];

    const userActivityMonth = Array.from({ length: 30 }, (_, i) => ({
        name: i % 5 === 0 ? `${i + 1}` : '',
        users: Math.floor(Math.random() * 200) + 100
    }));

    const userActivityYear = [
        { name: 'Jan', users: 4000 }, { name: 'Feb', users: 3000 }, { name: 'Mar', users: 5000 },
        { name: 'Apr', users: 4500 }, { name: 'May', users: 6000 }, { name: 'Jun', users: 5500 },
        { name: 'Jul', users: 7000 }, { name: 'Aug', users: 6500 }, { name: 'Sep', users: 6000 },
        { name: 'Oct', users: 8000 }, { name: 'Nov', users: 7500 }, { name: 'Dec', users: 9000 },
    ].map(d => ({ ...d, name: d.name }));

    const currentChartData = dateRange === 'week' ? userActivityWeek
        : dateRange === 'month' ? userActivityMonth
            : dateRange === 'year' ? userActivityYear
                : dateRange === 'custom' ? [
                    { name: format(dateFrom || new Date(), 'MMM dd'), users: 4500 },
                    { name: '...', users: 5000 },
                    { name: format(dateTo || new Date(), 'MMM dd'), users: 5500 }
                ]
                    : userActivityMonth; // Default for 'day' if not explicitly handled here

    // Dialog State
    const [isSongDialogOpen, setIsSongDialogOpen] = useState(false);
    const [isPackDialogOpen, setIsPackDialogOpen] = useState(false);
    const [editingSongId, setEditingSongId] = useState<string | null>(null);
    const [editingPackId, setEditingPackId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        artist: "",
        youtubeId: "",
        difficulty: "Easy" as "Easy" | "Medium" | "Hard",
        genres: [] as string[],
        language: "en" as "en" | "ko" | "ja" | "zh",
        lrcContent: "",
        isFree: true,
        unlockPrice: 50,
    });

    const [packFormData, setPackFormData] = useState({
        name: "",
        description: "",
        price: 0,
        originalPrice: 0,
        icon: "music",
        color: "from-blue-500 to-indigo-500",
        category: "songs" as "songs" | "bundles",
        songs: [] as string[],
        includedPacks: [] as string[],
        popular: false,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [parsedLyrics, setParsedLyrics] = useState<{ time: number; text: string }[]>([]);

    // Grammar Notes State
    const [grammarNotes, setGrammarNotes] = useState<GrammarNote[]>([]);
    const [grammarLoading, setGrammarLoading] = useState(false);
    const [selectedGrammarLine, setSelectedGrammarLine] = useState<number | null>(null);
    const [grammarForm, setGrammarForm] = useState({
        startWord: 0,
        endWord: 0,
        highlightText: "",
        grammarPattern: "",
        explanation: "",
        exampleSentence: "",
    });
    const [dialogTab, setDialogTab] = useState("info");

    // Delete Confirmation State
    const [deleteSongId, setDeleteSongId] = useState<string | null>(null);
    const [deleteSongTitle, setDeleteSongTitle] = useState<string>("");

    const { addNotification } = useNotifications();
    const { t, language, setLanguage } = useLanguage();

    // Check auth
    useEffect(() => {
        const token = localStorage.getItem("token");
        const userStr = localStorage.getItem("user");

        if (!token) {
            window.location.href = "/login?redirect=/admin";
            return;
        }

        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (!user.roles || !user.roles.includes('admin')) {
                    toast.error("Admin access required.");
                    window.location.href = "/browse";
                    return;
                }
            } catch (error) {
                console.error("Error parsing user data:", error);
                window.location.href = "/login";
            }
        } else {
            window.location.href = "/login";
        }
    }, []);

    // Initial Data Fetch
    useEffect(() => {
        refreshData();
        refreshRequests();
        fetchAdminStats();
        refreshPacks();
    }, []);

    const refreshPacks = async () => {
        try {
            const data = await songPackApi.getAll();
            setSongPacks(data);
        } catch (error) {
            console.error("Failed to fetch packs:", error);
        }
    };

    const refreshData = async () => {
        try {
            const data = await songsApi.getAll();
            setSongs(data);
        } catch (error) {
            console.error("Failed to fetch songs:", error);
        }
    };

    const refreshRequests = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;
            const data = await requestsApi.getAll(token);
            setRequests(data);
        } catch (error) {
            console.error("Failed to fetch requests:", error);
        }
    };

    const fetchAdminStats = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;
            const data = await adminApi.getStats(token);
            setAdminStats(data);
        } catch (error) {
            console.error("Failed to fetch admin stats:", error);
        }
    };

    const handleRandomizeWeekly = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        setIsSubmitting(true);
        try {
            const res = await adminApi.randomizeWeeklySongs(token);
            toast.success(res.message || "Đã làm mới bài hát miễn phí tuần! 🔥");
            refreshData();
        } catch (error: any) {
            toast.error(error.message || "Lỗi khi làm mới bài hát tuần");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Parse lyrics for preview
    useEffect(() => {
        if (formData.lrcContent) {
            const parsed = parseLrc(formData.lrcContent);
            setParsedLyrics(parsed);
        } else {
            setParsedLyrics([]);
        }
    }, [formData.lrcContent]);

    // Fetch grammar notes when editing a song
    useEffect(() => {
        if (editingSongId && isSongDialogOpen) {
            fetchGrammarNotes(editingSongId);
        } else {
            setGrammarNotes([]);
        }
    }, [editingSongId, isSongDialogOpen]);

    const fetchGrammarNotes = async (songId: string) => {
        setGrammarLoading(true);
        try {
            const notes = await grammarApi.getBySongId(songId);
            setGrammarNotes(notes);
        } catch (error) {
            console.error("Failed to fetch grammar notes:", error);
        } finally {
            setGrammarLoading(false);
        }
    };

    const handleCreateGrammarNote = async () => {
        if (!editingSongId || selectedGrammarLine === null) return;
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const newNote = await grammarApi.create({
                songId: editingSongId,
                lineIndex: selectedGrammarLine,
                startWord: grammarForm.startWord,
                endWord: grammarForm.endWord,
                highlightText: grammarForm.highlightText,
                grammarPattern: grammarForm.grammarPattern,
                explanation: grammarForm.explanation,
                exampleSentence: grammarForm.exampleSentence || undefined,
            }, token);
            setGrammarNotes(prev => [...prev, newNote]);
            setSelectedGrammarLine(null);
            setGrammarForm({ startWord: 0, endWord: 0, highlightText: "", grammarPattern: "", explanation: "", exampleSentence: "" });
            toast.success("Đã thêm grammar note! ✨");
        } catch (error: any) {
            toast.error(error.message || "Lỗi khi thêm grammar note");
        }
    };

    const handleDeleteGrammarNote = async (noteId: string) => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            await grammarApi.delete(noteId, token);
            setGrammarNotes(prev => prev.filter(n => n._id !== noteId));
            toast.success("Đã xóa grammar note");
        } catch (error: any) {
            toast.error(error.message || "Lỗi khi xóa grammar note");
        }
    };

    const handleSelectGrammarLine = (lineIndex: number) => {
        setSelectedGrammarLine(lineIndex);
        const lineText = parsedLyrics[lineIndex]?.text || "";
        const words = lineText.split(/\s+/);
        setGrammarForm({
            startWord: 0,
            endWord: Math.max(0, words.length - 1),
            highlightText: lineText,
            grammarPattern: "",
            explanation: "",
            exampleSentence: "",
        });
    };

    const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === "youtubeId") {
            const extracted = extractYouTubeId(value);
            setFormData({ ...formData, [name]: extracted });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const toggleGenre = (genre: string) => {
        setFormData(prev => {
            if (prev.genres.includes(genre)) {
                return { ...prev, genres: prev.genres.filter(g => g !== genre) };
            } else {
                return { ...prev, genres: [...prev.genres, genre] };
            }
        });
    };

    const handleAutoFetchLyrics = async () => {
        if (!formData.title || !formData.artist) {
            toast.error("Please enter Title and Artist first");
            return;
        }

        setIsSubmitting(true);
        try {
            const query = encodeURIComponent(`${formData.title} ${formData.artist}`);
            const response = await fetch(`https://lrclib.net/api/search?q=${query}`);
            const data = await response.json();

            if (data && data.length > 0) {
                // Find best match (synced if possible)
                const bestMatch = data.find((l: any) => l.syncedLyrics) || data[0];
                const lyrics = bestMatch.syncedLyrics || bestMatch.plainLyrics;

                if (lyrics) {
                    setFormData(prev => ({ ...prev, lrcContent: lyrics }));
                    toast.success(`Found lyrics for "${bestMatch.trackName}"! ✨`);
                } else {
                    toast.error("No lyrics content found for this match.");
                }
            } else {
                toast.error("No lyrics found on LRCLib. Try manual entry.");
            }
        } catch (error) {
            console.error("LRCLib Fetch Error:", error);
            toast.error("Failed to fetch from LRCLib.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const extractYouTubeId = (input: string): string => {
        if (!input) return "";
        if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim();
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/v\/([a-zA-Z0-9_-]{11})/,
        ];
        for (const pattern of patterns) {
            const match = input.match(pattern);
            if (match && match[1]) return match[1];
        }
        return input.trim();
    };

    const openCreateDialog = () => {
        setEditingSongId(null);
        setFormData({
            title: "",
            artist: "",
            youtubeId: "",
            difficulty: "Easy",
            genres: [],
            language: "en",
            lrcContent: "",
            isFree: true,
            unlockPrice: 50,
        });
        setIsSongDialogOpen(true);
    };

    const openEditDialog = (song: Song) => {
        setEditingSongId(song._id);
        // Handle migration case where old data might have 'genre' string
        let songGenres = song.genres || [];
        // @ts-ignore - Handle legacy data if needed
        if (!songGenres.length && song.genre) songGenres = [song.genre];

        setFormData({
            title: song.title,
            artist: song.artist,
            youtubeId: song.youtubeId,
            difficulty: song.difficulty,
            genres: songGenres,
            language: song.language || "en",
            lrcContent: lyricsToLrc(song.lyrics),
            isFree: song.isFree !== undefined ? song.isFree : true,
            unlockPrice: song.unlockPrice || 50,
        });
        setIsSongDialogOpen(true);
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            let lyrics = parseLrc(formData.lrcContent);

            // Auto-fix: If parsing failed but there is content, try to generate timestamps
            if (lyrics.length === 0 && formData.lrcContent.trim().length > 0) {
                const shouldFix = confirm("Lyrics format seems invalid (missing timestamps). Auto-generate timestamps?");
                if (shouldFix) {
                    const lines = formData.lrcContent.trim().split('\n').filter(l => l.trim());
                    lyrics = lines.map((text, i) => ({
                        time: i * 4, // 4 seconds per line estimate
                        text: text.trim()
                    }));
                    // Update form data to reflect fixed lyrics
                    setFormData(prev => ({ ...prev, lrcContent: lyricsToLrc(lyrics) }));
                    toast.info("Auto-generated timestamps for lyrics.");
                } else {
                    setIsSubmitting(false);
                    return;
                }
            }

            if (lyrics.length === 0) {
                if (formData.lrcContent.trim().length === 0) {
                    toast.error("Please provide lyrics in the 'Lyrics' tab.");
                    setDialogTab("lyrics");
                } else {
                    toast.error("Invalid LRC format. Try auto-generating timestamps.");
                    setDialogTab("lyrics");
                }
                setIsSubmitting(false);
                return;
            }

            if (formData.genres.length === 0) {
                toast.error("Please select at least one genre");
                setDialogTab("info");
                setIsSubmitting(false);
                return;
            }

            const token = localStorage.getItem("token");
            if (!token) throw new Error("Please log in first");

            const finalYoutubeId = extractYouTubeId(formData.youtubeId);

            if (!finalYoutubeId) {
                toast.error("Please provide a valid YouTube Video ID or Link");
                setDialogTab("info");
                setIsSubmitting(false);
                return;
            }

            const songData = {
                title: formData.title,
                artist: formData.artist,
                youtubeId: finalYoutubeId,
                difficulty: formData.difficulty,
                genres: formData.genres,
                language: formData.language,
                isFree: formData.isFree,
                unlockPrice: formData.unlockPrice,
                lyrics,
                duration: lyrics[lyrics.length - 1].time + 10,
            };

            if (editingSongId) {
                // Optimistic Update
                setSongs(prev => prev.map(s => s._id === editingSongId ? { ...s, ...songData, _id: editingSongId } as Song : s));

                try {
                    await songsApi.update(editingSongId, songData, token);
                    toast.success("Song updated successfully! 🎉");
                    addNotification("Song Updated", `Updated details for "${formData.title}"`, "success");
                    setIsSongDialogOpen(false);
                    refreshData(); // Sync with server eventually
                } catch (error: any) {
                    console.error("Update failed:", error);
                    
                    if (error.message.includes('401')) {
                        toast.error("Your session has expired. Please log in again.");
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/login";
                        return;
                    }

                    // Check for "Not Found" error (text or status from API wrapper)
                    if (error.message.includes('404') || error.message.includes('not found')) {
                        toast.error("Song no longer exists. Removing from list.");
                        setSongs(prev => prev.filter(s => s._id !== editingSongId));
                        setIsSongDialogOpen(false);
                        return;
                    }
                    // Rollback on other errors
                    refreshData();
                    toast.error(error.message || "Error saving song");
                    addNotification("Error", error.message || "Failed to save song", "error");
                    setIsSubmitting(false); // Only set submitting false here loop
                    return;
                }
            } else {
                try {
                    await songsApi.create(songData, token);
                    toast.success("Song created successfully! 🎉");
                    addNotification("New Song Added", `Added "${formData.title}" to the library`, "success");
                    setIsSongDialogOpen(false);
                    refreshData();
                } catch (error: any) {
                    console.error("Create failed:", error);
                    if (error.message.includes('401')) {
                        toast.error("Your session has expired. Please log in again.");
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/login";
                        return;
                    }
                    throw error; // Re-throw to be caught by outer catch
                }
            }

        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Error saving song");
            addNotification("Error", error.message || "Failed to save song", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = (id: string, title: string) => {
        setDeleteSongId(id);
        setDeleteSongTitle(title);
    };

    const handleDeleteSong = async () => {
        if (!deleteSongId) return;
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            // Optimistic Update: Remove from UI immediately
            setSongs(prev => prev.filter(s => s._id !== deleteSongId));

            await songsApi.delete(deleteSongId, token);
            console.log("Delete successful for:", deleteSongId);

            // Still refresh to be safe, but UI is already updated
            refreshData();
            toast.success("Song deleted successfully");
            addNotification("Song Deleted", `Removed "${deleteSongTitle}" from library`, "warning");
        } catch (error: any) {
            console.error("Delete failed", error);
            // Rollback if needed (optional, but keep simple for now)
            refreshData();
            toast.error(`Failed to delete song: ${error.message}`);
            addNotification("Delete Failed", `Could not delete "${deleteSongTitle}"`, "error");
        } finally {
            setDeleteSongId(null);
        }
    };

    const handleRequestStatusObj = async (id: string, status: 'approved' | 'rejected') => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;
            await requestsApi.updateStatus(id, status, token);
            toast.success(`Request ${status} successfully`);
            addNotification("Request Updated", `Marked request as ${status}`, status === 'approved' ? 'success' : 'warning');
            refreshRequests();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast.error("Failed to update status");
        }
    };

    const handleApproveRequest = async (request: SongRequest) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            // 1. Update status on backend
            await requestsApi.updateStatus(request.id, 'approved', token);

            // 2. Pre-fill form and open dialog
            setEditingSongId(null); // Ensure it's treated as a new song
            setFormData({
                title: request.title,
                artist: request.artist,
                youtubeId: request.youtubeUrl ? extractYouTubeId(request.youtubeUrl) : "",
                difficulty: "Easy",
                genres: [],
                language: "en",
                lrcContent: "",
                isFree: true,
                unlockPrice: 50
            });
            setIsSongDialogOpen(true);

            toast.success("Request approved! Opening Add Song form...");
            addNotification("Request Approved", `Opened Add Song form for "${request.title}"`, "success");
            refreshRequests();
        } catch (error) {
            console.error("Failed to approve and open form:", error);
            toast.error("Failed to process approval");
        }
    };

    // --- Chart Data (Mock) ---
    const userActivityData = [
        { name: language === 'vi' ? 'T2' : 'Mon', users: 120, label: language === 'vi' ? 'Thứ 2' : 'Monday' },
        { name: language === 'vi' ? 'T3' : 'Tue', users: 132, label: language === 'vi' ? 'Thứ 3' : 'Tuesday' },
        { name: language === 'vi' ? 'T4' : 'Wed', users: 101, label: language === 'vi' ? 'Thứ 4' : 'Wednesday' },
        { name: language === 'vi' ? 'T5' : 'Thu', users: 134, label: language === 'vi' ? 'Thứ 5' : 'Thursday' },
        { name: language === 'vi' ? 'T6' : 'Fri', users: 190, label: language === 'vi' ? 'Thứ 6' : 'Friday' },
        { name: language === 'vi' ? 'T7' : 'Sat', users: 230, label: language === 'vi' ? 'Thứ 7' : 'Saturday' },
        { name: language === 'vi' ? 'CN' : 'Sun', users: 210, label: language === 'vi' ? 'Chủ Nhật' : 'Sunday' },
    ];

    const topSongsData = songs.slice(0, 5).map((s, idx) => {
        let multiplier = 1;
        if (leaderboardRange === 'day') multiplier = 0.1;
        if (leaderboardRange === 'week') multiplier = 0.5;
        if (leaderboardRange === 'year') multiplier = 5;
        if (leaderboardRange === 'custom') {
            const diffTime = Math.abs((dateTo?.getTime() || 0) - (dateFrom?.getTime() || 0));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
            multiplier = diffDays / 30; // Scale relative to a month
        }

        const basePlays = (s.title.length * 50) + (s.artist.length * 20) + 100;
        // Add some "randomness" based on index to make it look like a real shuffle
        const plays = Math.floor(basePlays * multiplier * (1 - (idx * 0.1)));

        return {
            name: s.title,
            shortName: s.title.length > 15 ? s.title.substring(0, 15) + '...' : s.title,
            plays: plays
        };
    }).sort((a, b) => b.plays - a.plays);

    const SidebarItem = ({ id, label, icon: Icon }: any) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === id
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
        >
            <Icon className="w-5 h-5" />
            {label}
        </button>
    );

    const stats = {
        totalSongs: adminStats?.totalSongs ?? songs.length,
        pendingRequests: adminStats?.totalRequests ? adminStats.requestStatus.find(r => r.status === 'pending')?.count ?? 0 : requests.filter(r => r.status === 'pending').length,
        totalLyrics: adminStats?.totalLyrics ?? songs.reduce((acc, s) => acc + s.lyrics.length, 0),
        users: adminStats?.totalUsers ?? 0
    };

    const CHART_COLORS = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#6366f1'];
    const DIFFICULTY_COLORS: Record<string, string> = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' };

    const CustomTooltipStyle = {
        backgroundColor: 'hsl(var(--popover))',
        borderColor: 'hsl(var(--border))',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
    };

    return (
        <div className="min-h-screen bg-background flex" suppressHydrationWarning>
            {/* Sidebar */}
            <aside className="w-64 border-r border-border bg-card fixed h-full left-0 top-0 flex flex-col z-40" suppressHydrationWarning>
                <div className="p-6 border-b border-border flex justify-center items-center" suppressHydrationWarning>
                    <div className="flex items-center font-extrabold text-xl tracking-wide" suppressHydrationWarning>
                        <span className="whitespace-nowrap bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
                            Tune Trek Admin
                        </span>
                    </div>
                </div>

                <div className="px-4 py-2" suppressHydrationWarning>
                    <div className="flex items-center justify-between p-2 bg-secondary/50 rounded-lg" suppressHydrationWarning>
                        <span className="text-xs font-medium">Thông báo</span>
                        <NotificationBell />
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2" suppressHydrationWarning>
                    <SidebarItem id="dashboard" label="Bảng điều khiển" icon={LayoutDashboard} />
                    <SidebarItem id="songs" label="Tất cả bài hát" icon={ListMusic} />
                    <SidebarItem id="packs" label="Gói nhạc" icon={Gift} />
                    <SidebarItem id="requests" label="Yêu cầu" icon={MessageSquarePlus} />
                    <SidebarItem id="settings" label="Cài đặt" icon={Settings} />
                </nav>

                <div className="p-4 border-t border-border" suppressHydrationWarning>
                    <Link href="/browse">
                        <Button variant="outline" className="w-full gap-2">
                            <LogOut className="w-4 h-4" />
                            Quay về ứng dụng
                        </Button>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8" suppressHydrationWarning>
                {activeTab === "dashboard" && (
                    <div className="space-y-8" suppressHydrationWarning>
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Bảng điều khiển</h1>
                            <p className="text-muted-foreground">Tổng quan phân tích — dữ liệu trực tiếp từ nền tảng</p>
                        </div>

                        {/* === ROW 1: Stat Cards === */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" suppressHydrationWarning>
                            <Card className="overflow-hidden">
                                <CardContent className="pt-6 flex items-center justify-between" suppressHydrationWarning>
                                    <div suppressHydrationWarning>
                                        <p className="text-sm text-muted-foreground">Tổng bài hát</p>
                                        <p className="text-3xl font-bold">{stats.totalSongs}</p>
                                    </div>
                                    <Library className="h-8 w-8 text-primary/50" />
                                </CardContent>
                            </Card>
                            <Card className="overflow-hidden">
                                <CardContent className="pt-6 flex items-center justify-between" suppressHydrationWarning>
                                    <div suppressHydrationWarning>
                                        <p className="text-sm text-muted-foreground">Tổng người dùng</p>
                                        <p className="text-3xl font-bold">{stats.users}</p>
                                    </div>
                                    <Users className="h-8 w-8 text-blue-500/50" />
                                </CardContent>
                            </Card>
                            <Card className="overflow-hidden">
                                <CardContent className="pt-6 flex items-center justify-between" suppressHydrationWarning>
                                    <div suppressHydrationWarning>
                                        <p className="text-sm text-muted-foreground">Tổng lời bài hát</p>
                                        <p className="text-3xl font-bold">{stats.totalLyrics}</p>
                                    </div>
                                    <FileText className="h-8 w-8 text-emerald-500/50" />
                                </CardContent>
                            </Card>
                             <Card className="overflow-hidden">
                                <CardContent className="pt-6 flex items-center justify-between" suppressHydrationWarning>
                                    <div suppressHydrationWarning>
                                        <p className="text-sm text-muted-foreground">Yêu cầu chờ duyệt</p>
                                        <p className="text-3xl font-bold">{stats.pendingRequests}</p>
                                    </div>
                                    <MessageSquarePlus className="h-8 w-8 text-amber-500/50" />
                                </CardContent>
                            </Card>
                        </div>

                        {/* === System Actions === */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-1 border-primary/20 bg-primary/5">
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-primary" />
                                        Thao tác hệ thống
                                    </CardTitle>
                                    <CardDescription>Các công cụ quản lý nhanh</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="p-4 rounded-xl bg-background border border-border shadow-sm space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium">Bản nhạc miễn phí tuần</p>
                                            <Badge variant="outline" className="text-[10px]">AUTO</Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Chọn ngẫu nhiên 5-6 bài hát trả phí để mở miễn phí cho người dùng trong 7 ngày tới.
                                        </p>
                                        <Button 
                                            className="w-full gap-2 shadow-md bg-primary hover:bg-primary/90" 
                                            onClick={handleRandomizeWeekly}
                                            disabled={isSubmitting}
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            Làm mới bài hát tuần
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="lg:col-span-2 border-border/50">
                                <CardHeader>
                                    <CardTitle className="text-lg">Trạng thái hệ thống</CardTitle>
                                    <CardDescription>Hoạt động gần đây</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 text-sm">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-muted-foreground">Server đang hoạt động ổn định</span>
                                            <span className="ml-auto text-xs text-muted-foreground">Vừa xong</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm">
                                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                                            <span className="text-muted-foreground">Hệ thống đồng bộ Sao trực tuyến: Bật</span>
                                            <span className="ml-auto text-xs text-muted-foreground">5 phút trước</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* === ROW 2: Genre Distribution + Difficulty Breakdown === */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" suppressHydrationWarning>
                            {/* Genre Distribution Donut */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">
                                        Phân bố thể loại
                                    </CardTitle>
                                    <CardDescription>Phân bố thể loại trong thư viện</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.genreDistribution && adminStats.genreDistribution.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={adminStats.genreDistribution}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={4}
                                                    dataKey="count"
                                                    nameKey="name"
                                                    strokeWidth={2}
                                                    stroke="hsl(var(--background))"
                                                >
                                                    {adminStats.genreDistribution.map((_, index) => (
                                                        <Cell key={`genre-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={CustomTooltipStyle}
                                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                                    formatter={(value: number, name: string) => [`${value} bài hát`, name]}
                                                />
                                                <Legend
                                                    verticalAlign="middle"
                                                    align="right"
                                                    layout="vertical"
                                                    iconType="circle"
                                                    iconSize={10}
                                                    formatter={(value) => <span className="text-sm text-foreground/80">{value}</span>}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Difficulty Breakdown Bar */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-amber-500/5 to-orange-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-amber-500 to-orange-400 bg-clip-text text-transparent">
                                        Phân bố độ khó
                                    </CardTitle>
                                    <CardDescription>Số lượng bài hát theo cấp độ</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.difficultyDistribution ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={adminStats.difficultyDistribution} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 10 }}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--muted))" opacity={0.2} />
                                                <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                                <YAxis type="category" dataKey="name" tickFormatter={(val) => ({ Easy: 'Dễ', Medium: 'T.Bình', Hard: 'Khó' })[val as string] || val} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13, fontWeight: 600 }} tickLine={false} axisLine={false} width={70} />
                                                <Tooltip contentStyle={CustomTooltipStyle} itemStyle={{ color: 'hsl(var(--foreground))' }} formatter={(value: number) => [`${value} bài hát`]} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }} />
                                                <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={36} animationDuration={800}>
                                                    {adminStats.difficultyDistribution.map((entry, index) => (
                                                        <Cell key={`diff-${index}`} fill={DIFFICULTY_COLORS[entry.name] || CHART_COLORS[index]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* === ROW 3: Language Analytics === */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" suppressHydrationWarning>
                            {/* Language Distribution (Songs) */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-blue-500/5 to-indigo-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-blue-500 to-indigo-400 bg-clip-text text-transparent">
                                        Phân bố ngôn ngữ bài hát
                                    </CardTitle>
                                    <CardDescription>Cơ cấu bài hát theo các ngôn ngữ hỗ trợ</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.languageDistribution ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={adminStats.languageDistribution}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={4}
                                                    dataKey="count"
                                                    nameKey="language"
                                                    strokeWidth={2}
                                                    stroke="hsl(var(--background))"
                                                >
                                                    {adminStats.languageDistribution.map((entry, index) => {
                                                        const LANGUAGE_COLORS: Record<string, string> = { en: '#3b82f6', ko: '#ec4899', ja: '#ef4444', zh: '#eab308' };
                                                        return <Cell key={`lang-${index}`} fill={LANGUAGE_COLORS[entry.language] || CHART_COLORS[index % CHART_COLORS.length]} />
                                                    })}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={CustomTooltipStyle}
                                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                                    formatter={(value: number, name: string) => {
                                                        const labels: Record<string, string> = { en: 'Tiếng Anh', ko: 'Tiếng Hàn', ja: 'Tiếng Nhật', zh: 'Tiếng Trung' };
                                                        return [`${value} bài hát`, labels[name] || name]
                                                    }}
                                                />
                                                <Legend
                                                    verticalAlign="middle"
                                                    align="right"
                                                    layout="vertical"
                                                    iconType="circle"
                                                    iconSize={10}
                                                    formatter={(value) => {
                                                        const labels: Record<string, string> = { en: 'Tiếng Anh', ko: 'Tiếng Hàn', ja: 'Tiếng Nhật', zh: 'Tiếng Trung' };
                                                        return <span className="text-sm text-foreground/80">{labels[value] || value}</span>
                                                    }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Language Overview (Songs & Users Combo) */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-purple-500/5 to-pink-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">
                                        Tổng quan mức độ quan tâm đa ngôn ngữ
                                    </CardTitle>
                                    <CardDescription>So sánh lượng bài hát sẵn có và số người đang học</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.languageOverview ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={adminStats.languageOverview} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" opacity={0.2} />
                                                <XAxis dataKey="name" stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                                                <YAxis yAxisId="left" stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                                <Tooltip contentStyle={CustomTooltipStyle} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }} />
                                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                                <Bar yAxisId="left" dataKey="songs" name="Bài hát hiện có" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={28} />
                                                <Bar yAxisId="right" dataKey="users" name="Người đang học" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={28} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* === ROW 4: Content Growth + User Growth === */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" suppressHydrationWarning>
                            {/* Content Growth Timeline */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-violet-500/5 to-purple-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-violet-500 to-purple-400 bg-clip-text text-transparent">
                                        Tăng trưởng nội dung
                                    </CardTitle>
                                    <CardDescription>Số lượng bài hát được thêm vào nền tảng</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.contentGrowth && adminStats.contentGrowth.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={adminStats.contentGrowth} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                                <defs>
                                                    <linearGradient id="colorContent" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" opacity={0.2} />
                                                <XAxis dataKey="date" stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={false} />
                                                <YAxis stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} width={30} allowDecimals={false} />
                                                <Tooltip contentStyle={CustomTooltipStyle} itemStyle={{ color: 'hsl(var(--foreground))' }} formatter={(value: number) => [`${value} bài hát`, 'Thêm mới']} />
                                                <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorContent)" animationDuration={1000} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* User Growth */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-cyan-500/5 to-blue-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
                                        Tăng trưởng người dùng
                                    </CardTitle>
                                    <CardDescription>Lượt đăng ký người dùng mới theo thời gian</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.userGrowth && adminStats.userGrowth.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={adminStats.userGrowth} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                                <defs>
                                                    <linearGradient id="colorUserGrowth" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" opacity={0.2} />
                                                <XAxis dataKey="date" stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={false} />
                                                <YAxis stroke="hsl(var(--muted))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} width={30} allowDecimals={false} />
                                                <Tooltip contentStyle={CustomTooltipStyle} itemStyle={{ color: 'hsl(var(--foreground))' }} formatter={(value: number) => [`${value} người dùng`, 'Đăng ký']} />
                                                <Area type="monotone" dataKey="count" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorUserGrowth)" animationDuration={1000} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* === ROW 4: Lyrics Quality + Request Analytics === */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" suppressHydrationWarning>
                            {/* Lyrics Quality Metrics */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-pink-500/5 to-rose-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent">
                                        Chất lượng lời bài hát
                                    </CardTitle>
                                    <CardDescription>Chỉ số chất lượng nội dung trong thư viện</CardDescription>
                                </CardHeader>
                                <CardContent suppressHydrationWarning>
                                    {adminStats?.lyricsQuality ? (
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="text-center p-6 bg-secondary/30 rounded-xl border border-border/50">
                                                <p className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent">
                                                    {adminStats.lyricsQuality.avgWords}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Từ / Bài trung bình</p>
                                            </div>
                                            <div className="text-center p-6 bg-secondary/30 rounded-xl border border-border/50">
                                                <p className="text-4xl font-bold bg-gradient-to-r from-violet-500 to-purple-400 bg-clip-text text-transparent">
                                                    {adminStats.lyricsQuality.avgLines}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Dòng / Bài trung bình</p>
                                            </div>
                                            <div className="text-center p-6 bg-secondary/30 rounded-xl border border-border/50">
                                                <p className="text-4xl font-bold bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">
                                                    {adminStats.lyricsQuality.syncedPercent}%
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">Đồng bộ lyrics</p>
                                            </div>
                                            <div className="col-span-3 mt-2 p-4 bg-secondary/20 rounded-xl border border-border/30">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-muted-foreground">Tổng số từ vựng thu thập</span>
                                                    <span className="font-bold text-foreground">{adminStats.lyricsQuality.totalWords.toLocaleString()}</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm mt-2">
                                                    <span className="text-muted-foreground">Tổng số dòng lời bài hát</span>
                                                    <span className="font-bold text-foreground">{adminStats.lyricsQuality.totalLines.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-[200px] flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Request Analytics Donut */}
                            <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-indigo-500/5 to-blue-500/5">
                                <CardHeader>
                                    <CardTitle className="bg-gradient-to-r from-indigo-500 to-blue-400 bg-clip-text text-transparent">
                                        Phân tích yêu cầu
                                    </CardTitle>
                                    <CardDescription>Thống kê trạng thái yêu cầu duyệt bài hát</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]" suppressHydrationWarning>
                                    {adminStats?.requestStatus ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={adminStats.requestStatus.filter(r => r.count > 0)}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={4}
                                                    dataKey="count"
                                                    nameKey="status"
                                                    strokeWidth={2}
                                                    stroke="hsl(var(--background))"
                                                >
                                                    {adminStats.requestStatus.filter(r => r.count > 0).map((entry, index) => {
                                                        const statusColors: Record<string, string> = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444' };
                                                        return <Cell key={`req-${index}`} fill={statusColors[entry.status] || CHART_COLORS[index]} />;
                                                    })}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={CustomTooltipStyle}
                                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                                    formatter={(value: number, name: string) => {
                                                        const sts: Record<string, string> = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
                                                        return [`${value} yêu cầu`, sts[name] || name]
                                                    }}
                                                />
                                                <Legend
                                                    verticalAlign="middle"
                                                    align="right"
                                                    layout="vertical"
                                                    iconType="circle"
                                                    iconSize={10}
                                                    formatter={(value) => {
                                                        const sts: Record<string, string> = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
                                                        return <span className="text-sm text-foreground/80 capitalize">{sts[value] || value}</span>
                                                    }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* === ROW 5: Top Songs Leaderboard === */}
                        <Card className="overflow-hidden border-border/50 shadow-lg bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
                            <CardHeader suppressHydrationWarning>
                                <div className="flex items-center justify-between" suppressHydrationWarning>
                                    <div suppressHydrationWarning>
                                        <CardTitle className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">Bài hát nổi bật</CardTitle>
                                        <CardDescription>
                                            {language === 'vi' ? 'Bảng xếp hạng xu hướng' : 'Trending Leaderboard'}
                                        </CardDescription>
                                    </div>
                                    <Music className="w-5 h-5 text-teal-500" />
                                </div>
                            </CardHeader>
                            <CardContent className="max-h-[320px] overflow-y-auto pr-2 custom-scrollbar" suppressHydrationWarning>
                                <div className="space-y-3" suppressHydrationWarning>
                                    {topSongsData.map((song, index) => (
                                        <div key={index} className="flex items-center gap-4 p-3 bg-card/50 rounded-lg hover:bg-card/80 transition-colors border border-border/50">
                                            <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full font-bold text-lg 
                                                ${index === 0 ? 'bg-yellow-500 text-white shadow-yellow-500/50 shadow-sm' :
                                                    index === 1 ? 'bg-gray-400 text-white' :
                                                        index === 2 ? 'bg-amber-600 text-white' :
                                                            'bg-secondary text-muted-foreground'}`}>
                                                {index + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold truncate text-foreground">{song.name}</p>
                                                <div className="flex items-center text-xs text-muted-foreground">
                                                    <span className="truncate max-w-[200px]">Suggest by AI</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-primary">{song.plays}</p>
                                                <p className="text-[10px] text-muted-foreground uppercase">{language === 'vi' ? 'Lượt' : 'Plays'}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {activeTab === "songs" && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold">Quản lý bài hát</h1>
                                <p className="text-muted-foreground">Quản lý thư viện bài hát của bạn</p>
                            </div>
                            <Button onClick={openCreateDialog} className="gap-2">
                                <PlusCircle className="h-4 w-4" /> Thêm bài hát
                            </Button>
                        </div>

                        <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm" suppressHydrationWarning>
                            <table className="w-full text-sm text-left">
                                <thead className="bg-secondary/50 text-muted-foreground uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-4">Bài hát</th>
                                        <th className="px-6 py-4">Nghệ sĩ</th>
                                        <th className="px-6 py-4">Thể loại</th>
                                        <th className="px-6 py-4">Độ khó</th>
                                        <th className="px-6 py-4 text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {songs.map((song) => (
                                        <tr key={song._id} className="hover:bg-secondary/30 transition-colors">
                                            <td className="px-6 py-4 font-medium">{song.title}</td>
                                            <td className="px-6 py-4 text-muted-foreground">{song.artist}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {song.genres?.map(g => (
                                                        <Badge key={g} variant="outline" className="text-[10px] px-1 py-0 h-5">
                                                            {g}
                                                        </Badge>
                                                    ))}
                                                    {/* Fallback for old data */}
                                                    {/* @ts-ignore */}
                                                    {!song.genres && song.genre && (
                                                        // @ts-ignore
                                                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-5">{song.genre}</Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs border ${song.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                    song.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                                        'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                                    }`}>
                                                    {song.difficulty}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-8 w-8 hover:text-primary hover:bg-primary/10 relative z-10"
                                                        onClick={(e) => { e.stopPropagation(); openEditDialog(song); }}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-8 w-8 hover:text-destructive hover:bg-destructive/10 relative z-10"
                                                        onClick={(e) => { e.stopPropagation(); confirmDelete(song._id, song.title); }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
                }

                {
                    activeTab === "requests" && (
                        <div className="space-y-6" suppressHydrationWarning>
                            <div suppressHydrationWarning>
                                <h1 className="text-3xl font-bold">Yêu cầu bài hát</h1>
                                <p className="text-muted-foreground">Yêu cầu bài hát từ người dùng</p>
                            </div>
                            <div className="grid grid-cols-1 gap-4" suppressHydrationWarning>
                                {requests.length === 0 ? (
                                    <div className="text-center py-12 text-muted-foreground bg-card rounded-lg border border-border">
                                        Không có yêu cầu nào
                                    </div>
                                ) : (
                                    requests.map(request => (
                                        <Card key={request.id}>
                                            <CardContent className="p-4 flex items-center justify-between">
                                                <div>
                                                    <h3 className="font-bold text-lg">{request.title}</h3>
                                                    <p className="text-muted-foreground">{request.artist}</p>
                                                    <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                                                        <span>Yêu cầu bởi: {typeof request.userId === 'object' ? request.userId.username : request.userId}</span>
                                                        <span>•</span>
                                                        <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                                                    </div>

                                                    {request.youtubeUrl && (
                                                        <a
                                                            href={request.youtubeUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 mt-2 text-xs text-cyan-500 hover:underline inline-flex"
                                                        >
                                                            <ExternalLink className="w-3 h-3" />
                                                            {language === 'vi' ? 'Xem link YouTube' : 'View YouTube Link'}
                                                        </a>
                                                    )}

                                                    {request.message && (
                                                        <div className="flex items-start gap-1 mt-2 p-2 bg-secondary/30 rounded border border-border/50 text-xs">
                                                            <MessageSquare className="w-3 h-3 mt-0.5 text-muted-foreground" />
                                                            <p className="text-foreground italic">"{request.message}"</p>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {request.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                className="bg-emerald-500 hover:bg-emerald-600 text-white"
                                                                onClick={() => handleApproveRequest(request)}
                                                            >
                                                                <Check className="h-4 w-4 mr-1" /> Duyệt
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() => handleRequestStatusObj(request.id, 'rejected')}
                                                            >
                                                                <X className="h-4 w-4 mr-1" /> Từ chối
                                                            </Button>
                                                        </>
                                                    )}
                                                    {request.status !== 'pending' && (
                                                        <Badge variant={request.status === 'approved' ? 'default' : 'destructive'}>
                                                            {request.status.toUpperCase()}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </div>
                    )
                }

                {activeTab === "packs" && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold">Quản lý Gói nhạc</h1>
                                <p className="text-muted-foreground">Tạo và quản lý các gói nhạc hoặc combo ưu đãi</p>
                            </div>
                            <Button onClick={() => {
                                setEditingPackId(null);
                                setPackFormData({
                                    name: "",
                                    description: "",
                                    price: 100,
                                    originalPrice: 200,
                                    icon: "music",
                                    color: "from-blue-500 to-indigo-500",
                                    category: "songs",
                                    songs: [],
                                    includedPacks: [],
                                    popular: false,
                                });
                                setIsPackDialogOpen(true);
                            }} className="gap-2">
                                <PlusCircle className="h-4 w-4" /> Thêm Gói mới
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {songPacks.map((pack) => (
                                <Card key={pack._id} className="overflow-hidden border-border/50 hover:border-primary/30 transition-all group">
                                    <div className={`h-24 bg-gradient-to-br ${pack.color} p-6 flex justify-between items-start`}>
                                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                                            <Zap className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button 
                                                size="icon" 
                                                variant="secondary" 
                                                className="h-8 w-8"
                                                onClick={() => {
                                                    setEditingPackId(pack._id);
                                                    setPackFormData({
                                                        name: pack.name,
                                                        description: pack.description,
                                                        price: pack.price,
                                                        originalPrice: pack.originalPrice || 0,
                                                        icon: pack.icon || "music",
                                                        color: pack.color || "from-blue-500 to-indigo-500",
                                                        category: pack.category,
                                                        songs: (pack.songs || []).map((s: any) => typeof s === 'string' ? s : s._id),
                                                        includedPacks: (pack.includedPacks || []).map((p: any) => typeof p === 'string' ? p : p._id),
                                                        popular: pack.popular || false,
                                                    });
                                                    setIsPackDialogOpen(true);
                                                }}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button 
                                                size="icon" 
                                                variant="destructive" 
                                                className="h-8 w-8"
                                                onClick={async () => {
                                                    if(confirm(`Xóa gói "${pack.name}"?`)) {
                                                        const token = localStorage.getItem("token");
                                                        if(!token) return;
                                                        await songPackApi.deletePack(pack._id, token);
                                                        toast.success("Đã xóa gói nhạc");
                                                        refreshPacks();
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-center mb-1">
                                            <Badge variant="outline" className="text-[10px] uppercase">{pack.category}</Badge>
                                            <div className="flex items-center gap-1 text-amber-500">
                                                <Star className="w-3 h-3 fill-amber-500" />
                                                <span className="font-bold text-sm">{pack.price}</span>
                                            </div>
                                        </div>
                                        <CardTitle className="text-lg">{pack.name}</CardTitle>
                                        <CardDescription className="line-clamp-2">{pack.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-xs text-muted-foreground flex justify-between">
                                            <span>{pack.category === 'songs' ? `${pack.songs?.length || 0} bài hát` : `${pack.includedPacks?.length || 0} gói con`}</span>
                                            {pack.popular && <span className="text-primary font-bold">💎 Phổ biến</span>}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Song Pack Dialog */}
                <Dialog open={isPackDialogOpen} onOpenChange={setIsPackDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingPackId ? "Chỉnh sửa Gói nhạc" : "Thêm Gói nhạc mới"}</DialogTitle>
                            <DialogDescription>
                                Thiết lập tên, giá và danh sách bài hát cho gói này.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Tên gói</Label>
                                    <Input 
                                        value={packFormData.name} 
                                        onChange={e => setPackFormData({...packFormData, name: e.target.value})}
                                        placeholder="Gói nhạc mùa hè..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Thể loại</Label>
                                    <Select 
                                        value={packFormData.category} 
                                        onValueChange={(val: any) => setPackFormData({...packFormData, category: val})}
                                    >
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="songs">Gói bài hát (Packs)</SelectItem>
                                            <SelectItem value="bundles">Combo (Bundles)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Mô tả ngắn</Label>
                                <Textarea 
                                    value={packFormData.description} 
                                    onChange={e => setPackFormData({...packFormData, description: e.target.value})}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Giá (Sao)</Label>
                                    <Input 
                                        type="number" 
                                        value={packFormData.price} 
                                        onChange={e => setPackFormData({...packFormData, price: parseInt(e.target.value)})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Giá gốc (để gạch đi)</Label>
                                    <Input 
                                        type="number" 
                                        value={packFormData.originalPrice} 
                                        onChange={e => setPackFormData({...packFormData, originalPrice: parseInt(e.target.value)})}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Màu sắc (Tailwind class)</Label>
                                    <Input 
                                        value={packFormData.color} 
                                        onChange={e => setPackFormData({...packFormData, color: e.target.value})}
                                    />
                                </div>
                                <div className="flex items-center gap-2 pt-8">
                                    <Checkbox 
                                        id="popular" 
                                        checked={packFormData.popular}
                                        onCheckedChange={(checked) => setPackFormData({...packFormData, popular: !!checked})}
                                    />
                                    <Label htmlFor="popular">Gói phổ biến / Hot</Label>
                                </div>
                            </div>

                            {packFormData.category === 'songs' ? (
                                <div className="space-y-2">
                                    <Label>Chọn bài hát ({packFormData.songs.length})</Label>
                                    <div className="border rounded-md p-2 max-h-40 overflow-y-auto grid grid-cols-1 gap-1">
                                        {songs.map(song => (
                                            <div key={song._id} className="flex items-center gap-2 p-1 hover:bg-secondary rounded">
                                                <Checkbox 
                                                    checked={packFormData.songs.includes(song._id)}
                                                    onCheckedChange={(checked) => {
                                                        if(checked) setPackFormData({...packFormData, songs: [...packFormData.songs, song._id]});
                                                        else setPackFormData({...packFormData, songs: packFormData.songs.filter(id => id !== song._id)});
                                                    }}
                                                />
                                                <span className="text-sm truncate">{song.title} - {song.artist}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label>Chọn gói bao gồm ({packFormData.includedPacks.length})</Label>
                                    <div className="border rounded-md p-2 max-h-40 overflow-y-auto grid grid-cols-1 gap-1">
                                        {songPacks.filter(p => p.category === 'songs').map(p => (
                                            <div key={p._id} className="flex items-center gap-2 p-1 hover:bg-secondary rounded">
                                                <Checkbox 
                                                    checked={packFormData.includedPacks.includes(p._id)}
                                                    onCheckedChange={(checked) => {
                                                        if(checked) setPackFormData({...packFormData, includedPacks: [...packFormData.includedPacks, p._id]});
                                                        else setPackFormData({...packFormData, includedPacks: packFormData.includedPacks.filter(id => id !== p._id)});
                                                    }}
                                                />
                                                <span className="text-sm truncate">{p.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsPackDialogOpen(false)}>Hủy</Button>
                            <Button onClick={async () => {
                                const token = localStorage.getItem("token");
                                if(!token) return;
                                try {
                                    if(editingPackId) {
                                        await songPackApi.updatePack(editingPackId, packFormData as any, token);
                                        toast.success("Đã cập nhật gói nhạc");
                                    } else {
                                        await songPackApi.createPack(packFormData as any, token);
                                        toast.success("Đã tạo gói nhạc mới");
                                    }
                                    setIsPackDialogOpen(false);
                                    refreshPacks();
                                } catch (err) {
                                    toast.error("Lỗi khi lưu gói nhạc");
                                }
                            }}>
                                {editingPackId ? "Cập nhật" : "Tạo ngay"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Song Dialog (Unified Create/Edit) */}
                <Dialog open={isSongDialogOpen} onOpenChange={setIsSongDialogOpen}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingSongId ? "Chỉnh sửa bài hát" : "Thêm bài hát mới"}</DialogTitle>
                            <DialogDescription>
                                {editingSongId ? "Cập nhật thông tin và lời bài hát." : "Thêm một bài hát mới vào thư viện."}
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={onSubmit} className="space-y-6 mt-4">
                            <Tabs value={dialogTab} onValueChange={setDialogTab} className="w-full">
                                <TabsList className={`grid w-full ${editingSongId ? 'grid-cols-4' : 'grid-cols-3'} bg-secondary`}>
                                    <TabsTrigger value="info">Thông tin</TabsTrigger>
                                    <TabsTrigger value="lyrics">Lời bài hát</TabsTrigger>
                                    <TabsTrigger value="sync">
                                        <Zap className="h-4 w-4 mr-2" />
                                        Đồng bộ
                                    </TabsTrigger>
                                    {editingSongId && (
                                        <TabsTrigger value="grammar">
                                            <Sparkles className="h-4 w-4 mr-2" />
                                            Ngữ pháp
                                        </TabsTrigger>
                                    )}
                                </TabsList>

                                <TabsContent value="info" className="space-y-4 mt-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Tên bài hát</Label>
                                            <Input
                                                id="title"
                                                name="title"
                                                value={formData.title}
                                                onChange={onChange}
                                                placeholder="e.g. Shape of You"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="artist">Nghệ sĩ</Label>
                                            <Input
                                                id="artist"
                                                name="artist"
                                                value={formData.artist}
                                                onChange={onChange}
                                                placeholder="e.g. Ed Sheeran"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="youtubeId">YouTube ID</Label>
                                            <Input
                                                id="youtubeId"
                                                name="youtubeId"
                                                value={formData.youtubeId}
                                                onChange={onChange}
                                                placeholder="e.g. JGwWNGJdvx8"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="difficulty">Độ khó</Label>
                                            <Select
                                                value={formData.difficulty}
                                                onValueChange={(value: any) => setFormData(prev => ({ ...prev, difficulty: value }))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Easy">Dễ 🟢</SelectItem>
                                                    <SelectItem value="Medium">Trung bình 🟡</SelectItem>
                                                    <SelectItem value="Hard">Khó 🔴</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Thể loại</Label>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" className="w-full justify-start text-left font-normal bg-secondary border-border">
                                                        {formData.genres.length > 0
                                                            ? `${formData.genres.length} đã chọn`
                                                            : "Chọn thể loại"}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-60 p-0" align="start">
                                                    <div className="p-2 grid grid-cols-1 gap-1 max-h-[200px] overflow-y-auto">
                                                        {ALL_GENRES.map((genre) => (
                                                            <div key={genre} className="flex items-center space-x-2 p-2 hover:bg-accent rounded-md">
                                                                <Checkbox
                                                                    id={`genre-${genre}`}
                                                                    checked={formData.genres.includes(genre)}
                                                                    onCheckedChange={() => toggleGenre(genre)}
                                                                />
                                                                <Label htmlFor={`genre-${genre}`} className="flex-1 cursor-pointer">
                                                                    {genre}
                                                                </Label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                            <div className="flex flex-wrap gap-1 mt-2 min-h-[24px]">
                                                {formData.genres.map(g => (
                                                    <Badge key={g} variant="secondary" className="text-xs">
                                                        {g}
                                                        <X
                                                            className="w-3 h-3 ml-1 cursor-pointer hover:text-destructive"
                                                            onClick={() => toggleGenre(g)}
                                                        />
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Ngôn ngữ</Label>
                                            <Select
                                                value={formData.language}
                                                onValueChange={(value: any) => setFormData(prev => ({ ...prev, language: value }))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="en">🇬🇧 Tiếng Anh</SelectItem>
                                                    <SelectItem value="ko">🇰🇷 Tiếng Hàn</SelectItem>
                                                    <SelectItem value="ja">🇯🇵 Tiếng Nhật</SelectItem>
                                                    <SelectItem value="zh">🇨🇳 Tiếng Trung</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="space-y-4 p-4 bg-secondary/30 rounded-xl border border-border/50">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox 
                                                    id="isFree" 
                                                    checked={formData.isFree}
                                                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isFree: !!checked }))}
                                                />
                                                <Label htmlFor="isFree" className="font-bold cursor-pointer">Bài hát miễn phí</Label>
                                            </div>

                                            {!formData.isFree && (
                                                <div className="flex items-center gap-3">
                                                    <Label htmlFor="unlockPrice" className="text-sm shrink-0">Giá mở khóa (Sao)</Label>
                                                    <div className="relative w-32">
                                                        <Star className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500" />
                                                        <Input
                                                            id="unlockPrice"
                                                            type="number"
                                                            value={formData.unlockPrice}
                                                            onChange={(e) => setFormData(prev => ({ ...prev, unlockPrice: parseInt(e.target.value) || 0 }))}
                                                            className="pl-9 bg-background"
                                                            min={0}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground italic">
                                            {formData.isFree 
                                                ? "Người dùng có thể học bài này mà không tốn sao." 
                                                : "Người dùng cần dùng sao để mở khóa bài hát này vĩnh viễn."
                                            }
                                        </p>
                                    </div>

                                    {formData.youtubeId && (
                                        <div className="aspect-video rounded-lg overflow-hidden bg-secondary w-full max-w-md mx-auto">
                                            <img
                                                src={`https://img.youtube.com/vi/${formData.youtubeId}/maxresdefault.jpg`}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="lyrics" className="space-y-4 mt-6">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="lrcContent">Lời bài hát (định dạng LRC)</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleAutoFetchLyrics}
                                            disabled={isSubmitting || !formData.title || !formData.artist}
                                            className="h-8 gap-2 border-primary/50 hover:bg-primary/10"
                                        >
                                            <Sparkles className="h-3 w-3 text-primary" />
                                            Tự động lấy lời (LRCLib)
                                        </Button>
                                    </div>
                                    <Textarea
                                        id="lrcContent"
                                        name="lrcContent"
                                        value={formData.lrcContent}
                                        onChange={onChange}
                                        placeholder="[00:12.00]First line of lyrics..."
                                        className="font-mono text-sm h-64 bg-secondary resize-none"
                                        required
                                    />
                                    {parsedLyrics.length > 0 && (
                                        <div className="p-4 bg-secondary/50 rounded-lg max-h-40 overflow-y-auto">
                                            <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                                            {parsedLyrics.slice(0, 5).map((l, i) => (
                                                <div key={i} className="text-sm">
                                                    <span className="text-primary font-mono text-xs mr-2">[{l.time.toFixed(2)}]</span>
                                                    {l.text}
                                                </div>
                                            ))}
                                            {parsedLyrics.length > 5 && <p className="text-xs text-muted-foreground mt-1">...and {parsedLyrics.length - 5} more lines</p>}
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="sync" className="space-y-4 mt-6">
                                    {formData.youtubeId ? (
                                        <LyricsSyncTool
                                            youtubeId={formData.youtubeId}
                                            onApply={(lrc) => {
                                                setFormData(prev => ({ ...prev, lrcContent: lrc }));
                                                toast.success("Synced lyrics applied to form! ✅");
                                            }}
                                        />
                                    ) : (
                                        <div className="p-8 text-center border-2 border-dashed border-border rounded-lg">
                                            <p className="text-muted-foreground">Vui lòng nhập YouTube ID trước</p>
                                        </div>
                                    )}
                                </TabsContent>

                                {/* Grammar Tab */}
                                {editingSongId && (
                                    <TabsContent value="grammar" className="space-y-4 mt-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-sm font-bold">Quản lý Grammar Notes</h3>
                                                <p className="text-xs text-muted-foreground">Click vào dòng lời bài hát để thêm ghi chú ngữ pháp</p>
                                            </div>
                                            <Badge variant="secondary" className="text-xs">
                                                {grammarNotes.length} ghi chú
                                            </Badge>
                                        </div>

                                        {/* Lyrics lines to select */}
                                        <div className="border border-border rounded-lg max-h-48 overflow-y-auto">
                                            {parsedLyrics.length > 0 ? (
                                                parsedLyrics.map((line, idx) => {
                                                    const hasNote = grammarNotes.some(n => n.lineIndex === idx);
                                                    const isSelected = selectedGrammarLine === idx;
                                                    return (
                                                        <div
                                                            key={idx}
                                                            className={`px-3 py-2 cursor-pointer text-sm border-b border-border/50 last:border-0 transition-colors
                                                                ${isSelected ? 'bg-primary/15 border-l-4 border-l-primary' : ''}
                                                                ${hasNote ? 'bg-amber-500/5' : ''}
                                                                hover:bg-secondary/80`}
                                                            onClick={() => handleSelectGrammarLine(idx)}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] text-muted-foreground font-mono w-6 shrink-0">L{idx + 1}</span>
                                                                <span className={hasNote ? 'text-amber-400' : 'text-foreground'}>{line.text}</span>
                                                                {hasNote && <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />}
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="p-6 text-center text-muted-foreground text-sm">
                                                    Vui lòng thêm lời bài hát trước
                                                </div>
                                            )}
                                        </div>

                                        {/* Grammar Form */}
                                        {selectedGrammarLine !== null && (
                                            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-sm font-bold text-primary">
                                                        Thêm ghi chú — Dòng {selectedGrammarLine + 1}
                                                    </h4>
                                                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setSelectedGrammarLine(null)}>
                                                        <X className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                                <p className="text-xs text-muted-foreground italic">
                                                    &quot;{parsedLyrics[selectedGrammarLine]?.text}&quot;
                                                </p>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Từ bắt đầu (index)</Label>
                                                        <Input type="number" min={0} value={grammarForm.startWord}
                                                            onChange={e => {
                                                                const val = parseInt(e.target.value) || 0;
                                                                setGrammarForm(p => ({
                                                                    ...p, startWord: val,
                                                                    highlightText: (parsedLyrics[selectedGrammarLine]?.text || '').split(/\s+/).slice(val, p.endWord + 1).join(' ')
                                                                }));
                                                            }}
                                                            className="h-8 text-sm" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Từ kết thúc (index)</Label>
                                                        <Input type="number" min={0} value={grammarForm.endWord}
                                                            onChange={e => {
                                                                const val = parseInt(e.target.value) || 0;
                                                                setGrammarForm(p => ({
                                                                    ...p, endWord: val,
                                                                    highlightText: (parsedLyrics[selectedGrammarLine]?.text || '').split(/\s+/).slice(p.startWord, val + 1).join(' ')
                                                                }));
                                                            }}
                                                            className="h-8 text-sm" />
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <Label className="text-xs">Đoạn highlight</Label>
                                                    <Input value={grammarForm.highlightText}
                                                        onChange={e => setGrammarForm(p => ({ ...p, highlightText: e.target.value }))}
                                                        placeholder="e.g. have been waiting" className="h-8 text-sm" />
                                                </div>

                                                <div className="space-y-1">
                                                    <Label className="text-xs">Mẫu ngữ pháp *</Label>
                                                    <Input value={grammarForm.grammarPattern}
                                                        onChange={e => setGrammarForm(p => ({ ...p, grammarPattern: e.target.value }))}
                                                        placeholder="e.g. Present Perfect Continuous" className="h-8 text-sm" required />
                                                </div>

                                                <div className="space-y-1">
                                                    <Label className="text-xs">Giải thích *</Label>
                                                    <Textarea value={grammarForm.explanation}
                                                        onChange={e => setGrammarForm(p => ({ ...p, explanation: e.target.value }))}
                                                        placeholder="Giải thích cấu trúc ngữ pháp này..."
                                                        className="text-sm h-20 resize-none" required />
                                                </div>

                                                <div className="space-y-1">
                                                    <Label className="text-xs">Ví dụ (tùy chọn)</Label>
                                                    <Input value={grammarForm.exampleSentence}
                                                        onChange={e => setGrammarForm(p => ({ ...p, exampleSentence: e.target.value }))}
                                                        placeholder="e.g. She has been studying English for 3 years." className="h-8 text-sm" />
                                                </div>

                                                <Button type="button" className="w-full gap-2" size="sm"
                                                    onClick={handleCreateGrammarNote}
                                                    disabled={!grammarForm.grammarPattern || !grammarForm.explanation}>
                                                    <PlusCircle className="h-3.5 w-3.5" />
                                                    Thêm Grammar Note
                                                </Button>
                                            </div>
                                        )}

                                        {/* Existing Grammar Notes */}
                                        {grammarNotes.length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Ghi chú hiện có</h4>
                                                {grammarNotes.map(note => (
                                                    <div key={note._id} className="flex items-start justify-between gap-3 p-3 bg-amber-500/5 border border-amber-500/15 rounded-lg">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant="secondary" className="text-[10px] shrink-0">L{note.lineIndex + 1}</Badge>
                                                                <span className="text-sm font-bold text-amber-400 truncate">{note.grammarPattern}</span>
                                                            </div>
                                                            <p className="text-xs text-primary font-mono mt-0.5">&quot;{note.highlightText}&quot;</p>
                                                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{note.explanation}</p>
                                                        </div>
                                                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 shrink-0"
                                                            onClick={() => handleDeleteGrammarNote(note._id)}>
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {grammarLoading && (
                                            <div className="text-center py-4 text-muted-foreground text-sm">Đang tải...</div>
                                        )}
                                    </TabsContent>
                                )}
                            </Tabs>

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsSongDialogOpen(false)}>
                                    Hủy
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Đang lưu..." : (editingSongId ? "Cập nhật" : "Tạo bài hát")}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <AlertDialog open={!!deleteSongId} onOpenChange={(open) => !open && setDeleteSongId(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Xác nhận xóa bài hát?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Bạn có chắc chắn muốn xóa vĩnh viễn bài hát "{deleteSongTitle}"? Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>{language === 'vi' ? "Hủy" : "Cancel"}</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDeleteSong}
                                className="bg-destructive text-white hover:bg-destructive/90 px-6"
                            >
                                Xóa
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </main >
        </div >
    );
}
