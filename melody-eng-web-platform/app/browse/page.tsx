"use client";

import { useState, useEffect } from "react";
import { 
  Search, 
  Filter, 
  Play, 
  Star, 
  Clock, 
  Music2, 
  TrendingUp, 
  Zap, 
  Sparkles, 
  BookOpen, 
  Lock, 
  Gift 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/header";
import { MusicNotes } from "@/components/music-notes";
import Link from "next/link";
import { songsApi, requestsApi, type Song } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTargetLanguage } from "@/contexts/TargetLanguageContext";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const difficultyColors: Record<string, string> = {
  Easy: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Hard: "bg-rose-500/20 text-rose-400 border-rose-500/30",
};

const genreColors: Record<string, string> = {
  Pop: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  Rock: "bg-red-500/20 text-red-400 border-red-500/30",
  Ballad: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "R&B": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "Hip Hop": "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Country: "bg-amber-700/20 text-amber-600 border-amber-700/30",
  Electronic: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  Indie: "bg-lime-500/20 text-lime-400 border-lime-500/30",
  Jazz: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  Other: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const genres = ['All', 'Pop', 'Rock', 'Ballad', 'R&B', 'Hip Hop', 'Country', 'Electronic', 'Indie', 'Jazz', 'Other'];

  const getSongProgress = (id: string, stats: any) => {
    const accuracy = stats.songCompletion?.[id] || 0;
    
    // For now, we use the same accuracy for Level 2 and 3 as they are the primary "scored" modes
    // Level 1 (Listen) is marked as 100% if they have either a score or accuracy recorded
    const hasPlayed = (stats.songScores?.[id] || 0) > 0 || accuracy > 0;
    
    return {
      level1: hasPlayed ? 100 : 0,
      level2: accuracy,
      level3: accuracy,
    };
  };

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [requestData, setRequestData] = useState({ title: "", artist: "", youtubeUrl: "", message: "" });
  const { stats, getRank, isInitialized, isSongUnlocked, purchaseSong } = useUser();
  const { t } = useLanguage();
  const { targetLang } = useTargetLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [selectedSongToUnlock, setSelectedSongToUnlock] = useState<Song | null>(null);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!token || !userStr) {
      toast.error("Please login to request songs");
      return;
    }

    try {
      const user = JSON.parse(userStr);
      await requestsApi.create({
        title: requestData.title,
        artist: requestData.artist,
        youtubeUrl: requestData.youtubeUrl,
        message: requestData.message,
        userId: user._id || "anonymous",
      }, token);

      setIsRequestOpen(false);
      setRequestData({ title: "", artist: "", youtubeUrl: "", message: "" });
      toast.success("Song request submitted! 🎵");
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit request.");
    }
  };

  useEffect(() => {
    const fetchSongs = async () => {
      setIsLoading(true);
      try {
        const data = await songsApi.getAll();
        setSongs(data);
      } catch (error) {
        console.error("Failed to fetch songs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();
  }, []);

  const calculateProgress = () => {
    return (stats.currentXP / stats.maxXP) * 100;
  };

  const currentRank = getRank(stats.level);

  const filteredSongs = songs.filter((song) => {
    const langMatch = !song.language || song.language === targetLang;
    return (
      langMatch &&
      (song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (selectedGenre === "All" ||
        song.genres?.includes(selectedGenre) ||
        song.genre === selectedGenre)
    );
  });

  const weeklyTop = [...filteredSongs].sort((a, b) => b.title.length - a.title.length).slice(0, 4);
  const trending = [...filteredSongs].slice(0, 4);
  const newReleases = [...filteredSongs].sort((a, b) => (new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())).slice(0, 4);
  const easySongs = filteredSongs.filter(s => s.difficulty === 'Easy').slice(0, 4);
  const weeklyFreeSongs = songs.filter(s => s.isFreeOfWeek).slice(0, 6);

    const SongCard = ({ song }: { song: Song }) => {
    const progress = getSongProgress(song._id, stats);
    const isUnlocked = isSongUnlocked(song._id, song.isFree, song.isFreeOfWeek);
    const isTrial = song.isFreeOfWeek;

    const handleSongClick = (e: React.MouseEvent) => {
        if (!isUnlocked) {
            e.preventDefault();
            setSelectedSongToUnlock(song);
            setIsUnlockModalOpen(true);
        }
    };

    return (
      <Link href={isUnlocked ? `/learn/${song._id}` : "#"} onClick={handleSongClick} className="block h-full">
        <Card className={`group relative bg-card border-border hover:border-primary/50 transition-all duration-300 overflow-hidden cursor-pointer h-full flex flex-col ${!isUnlocked ? 'opacity-80' : ''} ${isTrial ? 'border-amber-400/50 shadow-[0_0_15px_rgba(251,191,36,0.1)]' : ''}`}>
          {isTrial && (
            <div className="absolute -right-12 top-4 rotate-45 bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[10px] font-bold py-1 px-12 z-20 shadow-lg uppercase tracking-wider">
              Free Trial
            </div>
          )}
          <div className="flex gap-4 p-4">
            <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={`https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`}
                alt={song.title}
                className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 ${!isUnlocked ? 'grayscale' : ''}`}
              />
              <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {isUnlocked ? (
                    <Play className="h-8 w-8 text-primary fill-primary" />
                ) : (
                    <Lock className="h-8 w-8 text-amber-500" />
                )}
              </div>
              {!isUnlocked && (
                  <div className="absolute top-1 right-1">
                      <div className="bg-amber-500 rounded-full p-1 shadow-lg">
                          <Lock className="h-3 w-3 text-white" />
                      </div>
                  </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {song.title}
              </h3>
              <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge className={difficultyColors[song.difficulty]}>
                  {song.difficulty}
                </Badge>
                {song.genres?.slice(0, 3).map(g => (
                  <Badge key={g} variant="outline" className={`${genreColors[g] || genreColors.Other}`}>
                    {g}
                  </Badge>
                ))}
                {(!song.genres || song.genres.length === 0) && song.genre && (
                  <Badge variant="outline" className={`${genreColors[song.genre] || genreColors.Other}`}>
                    {song.genre}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="px-4 pb-4 mt-auto space-y-2">
            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-emerald-500">L1 Listen</span>
                <Progress value={progress.level1} className="h-1 bg-secondary" indicatorClassName="bg-emerald-500" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-amber-500">L2 Fill</span>
                <Progress value={progress.level2} className="h-1 bg-secondary" indicatorClassName="bg-amber-500" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-rose-500">L3 Speak</span>
                <Progress value={progress.level3} className="h-1 bg-secondary" indicatorClassName="bg-rose-500" />
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  };

  const Section = ({ title, icon: Icon, songs }: { title: string, icon: any, songs: Song[] }) => {
    if (songs.length === 0) return null;
    return (
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {songs.map(song => (
            <SongCard key={song._id} song={song} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-background">
      <Header />

      <main suppressHydrationWarning className={`pt-20 pb-16 transition-opacity duration-500 ${isMounted && isInitialized ? 'opacity-100' : 'opacity-0'}`}>
        {(!isMounted || !isInitialized) ? (
          <div suppressHydrationWarning className="container mx-auto px-4 h-[60vh] flex items-center justify-center">
            <div suppressHydrationWarning className="flex flex-col items-center gap-4">
              <div suppressHydrationWarning className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p suppressHydrationWarning className="text-sm font-black text-muted-foreground uppercase tracking-widest animate-pulse">Loading Browse...</p>
            </div>
          </div>
        ) : (
          <>
            <div suppressHydrationWarning className="bg-primary/5 border-b border-border pt-8 pb-8 mb-8 relative overflow-hidden">
              <MusicNotes />
              <div suppressHydrationWarning className="container mx-auto px-4 relative z-10">
                <div suppressHydrationWarning className="flex flex-col items-center justify-center">
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mb-4 px-4 py-1 rounded-full bg-gradient-to-r ${currentRank.color} border border-white/20 shadow-lg flex items-center gap-2`}
                  >
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">
                      {t(currentRank.name)}
                    </span>
                  </motion.div>

                  <div suppressHydrationWarning className="relative mb-6">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-muted/20"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={351}
                        suppressHydrationWarning
                        strokeDashoffset={351 - (351 * calculateProgress()) / 100}
                        className="text-primary transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div suppressHydrationWarning className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t('stats.level')}</span>
                      <span suppressHydrationWarning className="text-3xl font-bold text-foreground">{stats.level}</span>
                    </div>
                  </div>

                  <div suppressHydrationWarning className="grid grid-cols-4 w-full max-w-lg gap-8">
                    <div className="flex flex-col items-center">
                      <span suppressHydrationWarning className="text-xl font-bold text-foreground">{stats.wordsCorrect}</span>
                      <span className="text-xs text-muted-foreground uppercase">{t('stats.words')}</span>
                    </div>
                    <div suppressHydrationWarning className="flex flex-col items-center border-l border-border">
                      <span suppressHydrationWarning className="text-xl font-bold text-foreground">{stats.songsCompleted}</span>
                      <span className="text-xs text-muted-foreground uppercase">{t('stats.lyrics')}</span>
                    </div>
                    <div suppressHydrationWarning className="flex flex-col items-center border-l border-border">
                      <span suppressHydrationWarning className="text-xl font-bold text-foreground">{stats.totalStars}</span>
                      <span className="text-xs text-muted-foreground uppercase">{t('stats.stars') || 'Stars'}</span>
                    </div>
                    <div suppressHydrationWarning className="flex flex-col items-center border-l border-border">
                      <span suppressHydrationWarning className="text-xl font-bold text-foreground">{stats.streakDays}</span>
                      <span className="text-xs text-muted-foreground uppercase">{t('stats.days')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div suppressHydrationWarning className="container mx-auto px-4 space-y-8">
              <div suppressHydrationWarning className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8 bg-card p-4 rounded-xl border border-border shadow-sm">
                <div suppressHydrationWarning className="relative flex-1 w-full md:max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search songs, artists..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-background border-border h-10"
                  />
                </div>

                <div suppressHydrationWarning className="flex items-center gap-3 w-full md:w-auto">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="gap-2 shrink-0 h-10 border-border">
                        <Filter className="h-4 w-4" />
                        {selectedGenre === "All" ? "Filter by Genre" : selectedGenre}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 max-h-[300px] overflow-y-auto">
                      {genres.map((genre) => (
                        <DropdownMenuItem
                          key={genre}
                          onClick={() => setSelectedGenre(genre)}
                          className={selectedGenre === genre ? "bg-accent" : ""}
                        >
                          {genre}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Dialog open={isRequestOpen} onOpenChange={setIsRequestOpen}>
                    <Button 
                      className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-10 shadow-md"
                      onClick={() => setIsRequestOpen(true)}
                    >
                      <Music2 className="h-4 w-4" />
                      Request Song
                    </Button>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Request a Song</DialogTitle>
                        <DialogDescription>
                          Can't find your favorite song? Let us know!
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleRequestSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="req-title">Tên bài hát</Label>
                          <Input
                            id="req-title"
                            value={requestData.title}
                            onChange={(e) => setRequestData({ ...requestData, title: e.target.value })}
                            placeholder="vd: Bohemian Rhapsody"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="req-artist">Artist</Label>
                          <Input
                            id="req-artist"
                            value={requestData.artist}
                            onChange={(e) => setRequestData({ ...requestData, artist: e.target.value })}
                            placeholder="e.g. Queen"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="req-url">Link YouTube (Tùy chọn)</Label>
                          <Input
                            id="req-url"
                            value={requestData.youtubeUrl}
                            onChange={(e) => setRequestData({ ...requestData, youtubeUrl: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="req-message">Lời nhắn cho Admin (Tùy chọn)</Label>
                          <Input
                            id="req-message"
                            value={requestData.message}
                            onChange={(e) => setRequestData({ ...requestData, message: e.target.value })}
                            placeholder="vd: Hãy thêm bài này sớm nhé!"
                          />
                        </div>
                        <DialogFooter>
                          <Button type="submit">Gửi yêu cầu</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-32">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-muted-foreground">Đang tải...</p>
                  </div>
                </div>
              ) : (
                <>
                  {searchQuery || selectedGenre !== "All" ? (
                    <Section title={selectedGenre === "All" ? "Kết quả tìm kiếm" : `Bài hát ${selectedGenre}`} icon={Search} songs={filteredSongs} />
                  ) : (
                    <div className="space-y-10">
                      {/* Weekly Free Section */}
                      {weeklyFreeSongs.length > 0 && (
                        <Section 
                          title="🔥 Bài hát miễn phí theo tuần" 
                          icon={Sparkles} 
                          songs={weeklyFreeSongs} 
                        />
                      )}

                      <div className="space-y-4">
                        <Section title="Bảng xếp hạng tuần" icon={TrendingUp} songs={weeklyTop} />
                        <Section title="Thịnh hành" icon={Zap} songs={trending} />
                        <Section title="Mới ra mắt" icon={Sparkles} songs={newReleases} />
                        <Section title="Dễ học" icon={BookOpen} songs={easySongs} />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </main>

      {/* Unlock Modal */}
      <Dialog open={isUnlockModalOpen} onOpenChange={setIsUnlockModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-500" />
              Bản nhạc này đang bị khóa
            </DialogTitle>
            <DialogDescription>
              Bạn cần mở khóa bài hát <strong>{selectedSongToUnlock?.title}</strong> để bắt đầu luyện tập.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex flex-col items-center gap-4 my-2">
             <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center">
                 <Star className="w-8 h-8 text-amber-500" />
             </div>
             <div className="text-center">
                 <p className="text-sm text-muted-foreground mb-1">Giá mở khóa cá nhân</p>
                 <p className="text-3xl font-bold text-foreground flex items-center justify-center gap-2">
                     {selectedSongToUnlock?.unlockPrice || 50} 
                     <span className="text-lg text-amber-500">Sao</span>
                 </p>
             </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => {
                  setIsUnlockModalOpen(false);
                  window.location.href = '/shop';
              }}
            >
              <Gift className="w-4 h-4 mr-2" />
              Mua gói tiết kiệm hơn
            </Button>
            <Button 
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-white font-bold"
                disabled={isUnlocking || (stats.totalStars < (selectedSongToUnlock?.unlockPrice || 50))}
                onClick={async () => {
                    if (!selectedSongToUnlock) return;
                    setIsUnlocking(true);
                    const success = await purchaseSong(selectedSongToUnlock._id);
                    setIsUnlocking(false);
                    if (success) {
                        toast.success(`Đã mở khóa: ${selectedSongToUnlock.title}`);
                        setIsUnlockModalOpen(false);
                    } else {
                        toast.error("Mở khóa thất bại. Hãy kiểm tra lại số Sao của bạn.");
                    }
                }}
            >
              {isUnlocking ? "Đang xử lý..." : "Mở khóa ngay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
