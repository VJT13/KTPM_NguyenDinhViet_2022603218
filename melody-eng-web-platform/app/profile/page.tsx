"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useUser, VocabItem } from "@/contexts/UserContext";
import { songsApi, type Song } from "@/lib/api";
import { useTargetLanguage, targetLanguages } from "@/contexts/TargetLanguageContext";
import { useRouter } from "next/navigation";
import {
  Star,
  Trophy,
  Flame,
  Music2,
  Target,
  TrendingUp,
  Crown,
  BookOpen,
  Edit3,
  Search,
  PlayCircle,
  CheckCircle2,
  Clock3,
  Trash2,
  RotateCw,
  Volume2,
  Keyboard,
  Mic,
  Camera,
  LogOut,
  Calendar,
  Mail,
  Shield,
  Sparkles,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/header";
import { FlashcardReview } from "@/components/FlashcardReview";
import { motion, AnimatePresence } from "framer-motion";

const achievements = [
  { id: 1, name: "First Song", description: "Complete your first song", icon: Music2, unlocked: true, date: "Jan 15" },
  { id: 2, name: "Week Warrior", description: "7-day learning streak", icon: Flame, unlocked: true, date: "Jan 22" },
  { id: 3, name: "Perfect Score", description: "Get 100% on any level", icon: Target, unlocked: true, date: "Jan 25" },
  { id: 4, name: "Duo Master", description: "Win 10 duo battles", icon: Trophy, unlocked: true, date: "Feb 1" },
  { id: 5, name: "Vocabulary King", description: "Learn 500 new words", icon: BookOpen, unlocked: false, progress: 342 },
  { id: 6, name: "Shadowing Pro", description: "Complete 50 Level 3", icon: Target, unlocked: false, progress: 28 },
];

const weeklyActivity = [
  { day: "Mon", minutes: 45, songs: 3 },
  { day: "Tue", minutes: 30, songs: 2 },
  { day: "Wed", minutes: 60, songs: 4 },
  { day: "Thu", minutes: 15, songs: 1 },
  { day: "Fri", minutes: 45, songs: 3 },
  { day: "Sat", minutes: 90, songs: 6 },
  { day: "Sun", minutes: 75, songs: 5 },
];

// Mock data removed in favor of real UserContext data - using derived recentSongs below

export default function ProfilePage() {
  const { stats, removeVocab, getRank } = useUser();
  const router = useRouter();
  const [isReviewing, setIsReviewing] = useState(false);
  const [activeReviewWords, setActiveReviewWords] = useState<VocabItem[]>([]);
  const [chosenMode, setChosenMode] = useState<'READ' | 'WRITE' | 'LISTEN' | 'SPEAK' | 'FLIP' | 'MIXED'>('MIXED');
  const [searchQuery, setSearchQuery] = useState("");
  const { targetLang, setTargetLang } = useTargetLanguage();

  // Profile state
  const [displayName, setDisplayName] = useState("User");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [editNameValue, setEditNameValue] = useState("");
  const [editBioValue, setEditBioValue] = useState("");
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoadingSongs, setIsLoadingSongs] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load user data
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setDisplayName(user.username || "User");
        setEmail(user.email || "");
      } catch (e) {
        console.error("Error parsing user:", e);
      }
    }
    const savedBio = localStorage.getItem("userBio");
    if (savedBio) setBio(savedBio);
    const fetchSongs = async () => {
      try {
        const data = await songsApi.getAll();
        setSongs(data);
      } catch (e) {
        console.error("Failed to fetch songs:", e);
      } finally {
        setIsLoadingSongs(false);
      }
    };
    fetchSongs();
  }, []);

  const maxMinutes = Math.max(...weeklyActivity.map((d) => d.minutes));
  const xpProgress = (stats.currentXP / stats.maxXP) * 100;
  const rank = getRank(stats.level);

  const reviewQueue = useMemo(() => {
    const now = new Date();
    return (stats.vocabCollection || []).filter((v: VocabItem) => {
      const vLang = v.language || 'en';
      if (vLang !== targetLang) return false;
      if (!v.nextReview) return true;
      return new Date(v.nextReview) <= now;
    });
  }, [stats.vocabCollection, targetLang]);

  const filteredVocab = useMemo(() => {
    return (stats.vocabCollection || []).filter((v: VocabItem) => {
      const vLang = v.language || 'en';
      if (vLang !== targetLang) return false;
      return v.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
             v.meaning.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [stats.vocabCollection, searchQuery, targetLang]);

  const userRecentSongs = useMemo(() => {
    if (!songs.length) return [];
    
    return Object.keys(stats.songScores || {})
      .map(id => {
        const song = songs.find(s => s._id === id);
        if (!song) return null;
        return {
          id: song._id,
          title: song.title,
          artist: song.artist,
          progress: stats.songCompletion?.[id] || 0,
          stars: stats.songScores[id] || 0,
          difficulty: song.difficulty
        };
      })
      .filter(Boolean)
      .slice(0, 10) as any[]; 
  }, [songs, stats.songScores, stats.songCompletion]);

  // Handlers
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatar(base64);
      localStorage.setItem("userAvatar", base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveName = () => {
    if (editNameValue.trim()) {
      setDisplayName(editNameValue.trim());
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          user.username = editNameValue.trim();
          localStorage.setItem("user", JSON.stringify(user));
        } catch (e) { /* ignore */ }
      }
    }
    setIsEditingName(false);
  };

  const handleSaveBio = () => {
    setBio(editBioValue.trim());
    localStorage.setItem("userBio", editBioValue.trim());
    setIsEditingBio(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('userAvatar');
    localStorage.removeItem('userBio');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950" suppressHydrationWarning>
      <Header />
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />

      <main className="pt-20">
        {/* ═══════════════════════════════════════════ */}
        {/* DISCORD-STYLE PROFILE HEADER               */}
        {/* ═══════════════════════════════════════════ */}
        <div className="relative">
          {/* Banner */}
          <div className="h-48 md:h-60 bg-gradient-to-r from-emerald-900 via-teal-800 to-blue-900 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-opacity%3D%220.05%22%20stroke-width%3D%220.5%22%3E%3Cpath%20d%3D%22M0%20.5H31.5V32%22%2F%3E%3C%2Fsvg%3E')] opacity-50" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="absolute -top-10 -right-10 w-60 h-60 rounded-full bg-blue-500/10 blur-3xl" />
          </div>

          {/* Profile Card Overlay */}
          <div className="max-w-5xl mx-auto px-4 -mt-20 relative z-10">
            <div className="glass-dark rounded-2xl p-6 md:p-8 border-white/10">
              <div className="flex flex-col md:flex-row items-start gap-6">
                {/* Avatar */}
                <div className="relative group -mt-20 md:-mt-24 flex-shrink-0">
                  <div
                    className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-slate-900 bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center overflow-hidden cursor-pointer shadow-2xl group-hover:border-emerald-500/50 transition-all"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {avatar ? (
                      <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-4xl md:text-5xl font-black">{displayName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <button
                    className="absolute bottom-1 right-1 w-9 h-9 bg-slate-800 hover:bg-emerald-600 rounded-full border-2 border-slate-900 flex items-center justify-center transition-colors shadow-lg"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                  {/* Online Status Indicator */}
                  <div className="absolute bottom-1 left-1 w-5 h-5 bg-emerald-500 rounded-full border-[3px] border-slate-900" />
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0 pt-2">
                  {/* Display Name */}
                  <div className="flex items-center gap-3 mb-1">
                    {isEditingName ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-2xl font-black text-white focus:outline-none focus:border-emerald-500 w-64"
                          autoFocus
                        />
                        <button onClick={handleSaveName} className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400"><Check className="w-4 h-4" /></button>
                        <button onClick={() => setIsEditingName(false)} className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400"><X className="w-4 h-4" /></button>
                      </div>
                    ) : (
                      <>
                        <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">{displayName}</h1>
                        <button
                          className="p-1.5 rounded-lg hover:bg-white/5 text-white/30 hover:text-white/60 transition-colors"
                          onClick={() => { setEditNameValue(displayName); setIsEditingName(true); }}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <Badge className={`bg-gradient-to-r ${rank.color} text-white border-0 px-3 py-1 font-bold text-xs shadow-lg`}>
                          <Crown className="w-3 h-3 mr-1" />
                          Level {stats.level}
                        </Badge>
                      </>
                    )}
                  </div>

                  {/* Email/Username */}
                  <p className="text-white/30 text-sm mb-3">@{displayName.toLowerCase().replace(/\s+/g, '_')}</p>

                  {/* About Me */}
                  <div className="mb-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">ABOUT ME</p>
                    {isEditingBio ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          value={editBioValue}
                          onChange={(e) => setEditBioValue(e.target.value)}
                          placeholder="Tell us about yourself..."
                          maxLength={190}
                          rows={3}
                          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 focus:outline-none focus:border-emerald-500 resize-none w-full md:w-96"
                          autoFocus
                        />
                        <div className="flex items-center gap-2">
                          <button onClick={handleSaveBio} className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold">Save</button>
                          <button onClick={() => setIsEditingBio(false)} className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 text-xs font-bold">Cancel</button>
                          <span className="text-[10px] text-white/20 ml-auto">{editBioValue.length}/190</span>
                        </div>
                      </div>
                    ) : (
                      <p
                        className="text-white/50 text-sm cursor-pointer hover:text-white/70 transition-colors"
                        onClick={() => { setEditBioValue(bio); setIsEditingBio(true); }}
                      >
                        {bio || "Click to add a bio..."}
                      </p>
                    )}
                  </div>

                  {/* Member Since & Info */}
                  <div className="flex flex-wrap gap-4 text-xs text-white/30">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Member since Jan 2024</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span>{email}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-start pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400 hover:text-red-300 rounded-lg gap-2 font-bold"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </Button>
                </div>
              </div>

              {/* Stats Bar — Discord-style divider */}
              <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center group">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-xl font-black text-white group-hover:text-amber-400 transition-colors">{stats.totalStars.toLocaleString()}</span>
                  </div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">Stars</span>
                </div>
                <div className="text-center group">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span className="text-xl font-black text-white group-hover:text-orange-400 transition-colors">{stats.streakDays}</span>
                  </div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">Day Streak</span>
                </div>
                <div className="text-center group">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Music2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xl font-black text-white group-hover:text-emerald-400 transition-colors">{stats.songsCompleted}</span>
                  </div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">Songs</span>
                </div>
                <div className="text-center group">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Target className="w-4 h-4 text-blue-400" />
                    <span className="text-xl font-black text-white group-hover:text-blue-400 transition-colors">{stats.wordsCorrect}</span>
                  </div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">Words</span>
                </div>
                <div className="text-center col-span-2 md:col-span-1">
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center justify-between w-full max-w-[160px]">
                      <span className="text-[10px] text-white/30 font-bold">Lv.{stats.level}</span>
                      <span className="text-[10px] text-white/30 font-bold">{stats.currentXP}/{stats.maxXP} XP</span>
                    </div>
                    <Progress value={xpProgress} className="h-2 w-full max-w-[160px]" />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">Progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════ */}
        {/* CONTENT TABS                                */}
        {/* ═══════════════════════════════════════════ */}
        <div className="max-w-5xl mx-auto px-4 py-8">
          <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid grid-cols-4 mb-8 bg-white/5 border border-white/5 rounded-xl p-1">
              <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/40 font-bold">Activity</TabsTrigger>
              <TabsTrigger value="songs" className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/40 font-bold">Songs</TabsTrigger>
              <TabsTrigger value="vocabulary" className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/40 font-bold">
                Vocabulary
                {reviewQueue.length > 0 && (
                  <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-emerald-500 rounded-full text-[10px] text-white">
                    {reviewQueue.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="achievements" className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/40 font-bold">Achievements</TabsTrigger>
            </TabsList>

            {/* ─── ACTIVITY TAB ─── */}
            <TabsContent value="activity" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-8">
                <Card className="glass-dark border-white/5 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-white">Weekly Activity</h2>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1">
                      <TrendingUp className="h-3 w-3" /> +15%
                    </Badge>
                  </div>
                  <div className="flex items-end justify-between gap-2 h-32 mb-4">
                    {weeklyActivity.map((day) => (
                      <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                        <div
                          className="w-full bg-emerald-500/20 rounded-t-lg transition-all hover:bg-emerald-500/40"
                          style={{ height: `${(day.minutes / maxMinutes) * 100}%`, minHeight: "8px" }}
                        />
                        <span className="text-xs text-white/30">{day.day}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5">
                    <div className="text-center">
                      <p className="text-2xl font-black text-white">6h</p>
                      <p className="text-xs text-white/30">Total Time</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-black text-white">24</p>
                      <p className="text-xs text-white/30">Songs</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-black text-white">156</p>
                      <p className="text-xs text-white/30">Words</p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* ─── SONGS TAB ─── */}
            <TabsContent value="songs" className="space-y-6">
              <Card className="glass-dark border-white/5 p-6">
                <h2 className="text-lg font-bold text-white mb-4">Recent Songs</h2>
                <div className="space-y-3">
                  {userRecentSongs.length === 0 ? (
                    <div className="text-center py-10 text-white/20">
                      <Music2 className="w-10 h-10 mx-auto mb-2 opacity-10" />
                      <p>You haven't played any songs yet!</p>
                    </div>
                  ) : (
                    userRecentSongs.map((song) => (
                      <div key={song.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center">
                          <Music2 className="h-6 w-6 text-white/30" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-white truncate">{song.title}</p>
                          <p className="text-sm text-white/30 truncate">{song.artist}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="hidden sm:block w-32">
                            <div className="flex justify-between text-[10px] text-white/40 mb-1">
                              <span>Accuracy</span>
                              <span>{song.progress}%</span>
                            </div>
                            <Progress value={song.progress} className="h-1.5" />
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-amber-400" />
                            <span className="font-bold text-white text-sm">{song.stars}</span>
                          </div>
                          <Badge variant="outline" className={
                             song.difficulty === 'Hard' ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                              : song.difficulty === 'Medium' ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                                : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          }>{song.difficulty}</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* ─── VOCABULARY TAB ─── */}
            <TabsContent value="vocabulary" className="space-y-6">
              
              {/* Language Selector for Vocabulary */}
              <div className="flex gap-2 p-1 bg-white/5 border border-white/5 rounded-xl w-max">
                {targetLanguages.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setTargetLang(lang.code as any)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${targetLang === lang.code ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70 hover:bg-white/5"}`}
                  >
                    <span>{lang.flag}</span>
                    <span className="hidden sm:inline">{lang.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 glass-dark border-white/5 p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                  <div className="w-24 h-24 rounded-3xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0 animate-pulse">
                    <BookOpen className="w-12 h-12 text-emerald-400" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-black text-white mb-2">Ready for Review?</h2>
                    <p className="text-white/40 mb-6">
                      You have <span className="text-emerald-400 font-bold">{reviewQueue.length}</span> words waiting to be reviewed.
                    </p>
                    <div className="flex flex-col gap-4 w-full">
                      <div className="flex flex-wrap justify-center md:justify-start gap-2">
                        {[
                          { id: 'MIXED', label: 'Mixed Mode', icon: Target },
                          { id: 'FLIP', label: 'Flashcards', icon: RotateCw },
                          { id: 'READ', label: 'Reading', icon: BookOpen },
                          { id: 'LISTEN', label: 'Listening', icon: Volume2 },
                          { id: 'WRITE', label: 'Writing', icon: Keyboard },
                          { id: 'SPEAK', label: 'Speaking', icon: Mic },
                        ].map((mode) => (
                          <Button
                            key={mode.id}
                            variant={chosenMode === mode.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => setChosenMode(mode.id as any)}
                            className={`rounded-xl gap-2 font-bold transition-all ${chosenMode === mode.id ? "bg-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-transparent border-white/10 text-white/40 hover:text-white"}`}
                          >
                            <mode.icon className="w-3.5 h-3.5" />
                            {mode.label}
                          </Button>
                        ))}
                      </div>
                      <Button
                        size="lg"
                        disabled={reviewQueue.length === 0}
                        onClick={() => { setActiveReviewWords(reviewQueue); setIsReviewing(true); }}
                        className="rounded-xl px-12 h-14 font-bold gap-3 shadow-xl shadow-emerald-500/30 w-full md:w-auto self-center md:self-start bg-emerald-500 hover:bg-emerald-400"
                      >
                        <PlayCircle className="w-6 h-6" />
                        Start {reviewQueue.length} Words Review
                      </Button>
                    </div>
                  </div>
                </Card>
                <Card className="glass-dark border-white/5 p-6 flex flex-col justify-center items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4 text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-black text-white">{(stats.vocabCollection || []).length}</h3>
                  <p className="text-sm text-white/30">Total Words Learned</p>
                </Card>
              </div>

              <Card className="glass-dark border-white/5 overflow-hidden">
                <div className="p-4 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h2 className="font-bold text-white flex items-center gap-2">
                    My Vocabulary
                    <Badge className="bg-white/10 text-white/60 border-0 px-1.5 py-0">{(stats.vocabCollection || []).length}</Badge>
                  </h2>
                  <div className="relative group w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-focus-within:text-emerald-400 transition-colors" />
                    <input
                      type="text"
                      placeholder="Search words..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-white/20"
                    />
                  </div>
                </div>
                <div className="divide-y divide-white/5">
                  {filteredVocab.length === 0 ? (
                    <div className="p-12 text-center text-white/20">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>No words found matching your search.</p>
                    </div>
                  ) : (
                    filteredVocab.map((v: VocabItem, idx: number) => (
                      <div key={`${v.word}-${idx}`} className="p-4 hover:bg-white/5 transition-colors group">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-lg text-white capitalize">{v.word}</h3>
                              {v.ipa && <span className="text-xs font-mono text-emerald-400/60">/{v.ipa}/</span>}
                            </div>
                            <p className="text-sm text-white/60 mb-2">{v.meaning}</p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline" className="text-[10px] bg-white/5 border-white/10 text-white/40">
                                {v.songTitle.split(' - ')[0]}
                              </Badge>
                              <div className="flex items-center gap-1 text-[10px] text-white/20">
                                <Clock3 className="w-3 h-3" />
                                Next: {v.nextReview ? new Date(v.nextReview).toLocaleDateString() : 'Now'}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10" onClick={() => removeVocab(v.word, v.songId)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* ─── ACHIEVEMENTS TAB ─── */}
            <TabsContent value="achievements" className="space-y-6">
              <Card className="glass-dark border-white/5 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white">Achievements</h2>
                  <Badge className="bg-white/10 text-white/60 border-0">4/6</Badge>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.map((achievement) => {
                    const Icon = achievement.icon;
                    return (
                      <div
                        key={achievement.id}
                        className={`p-4 rounded-xl border transition-all ${achievement.unlocked
                          ? "bg-white/5 border-white/10 hover:border-emerald-500/30"
                          : "bg-white/[0.02] border-white/5 opacity-50"
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${achievement.unlocked ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-white/20"}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-bold text-white text-sm">{achievement.name}</p>
                              {achievement.unlocked && (
                                <span className="text-[10px] text-white/20">{achievement.date}</span>
                              )}
                            </div>
                            <p className="text-xs text-white/30">{achievement.description}</p>
                            {!achievement.unlocked && achievement.progress !== undefined && (
                              <div className="mt-2">
                                <Progress
                                  value={
                                    achievement.name === "Vocabulary King"
                                      ? (achievement.progress / 500) * 100
                                      : (achievement.progress / 50) * 100
                                  }
                                  className="h-1.5"
                                />
                                <p className="text-[10px] text-white/20 mt-1">
                                  {achievement.progress}/{achievement.name === "Vocabulary King" ? 500 : 50}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <AnimatePresence>
        {isReviewing && (
          <FlashcardReview
            words={activeReviewWords}
            sessionMode={chosenMode}
            onClose={() => {
              setIsReviewing(false);
              setActiveReviewWords([]);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
