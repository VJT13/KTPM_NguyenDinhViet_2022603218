"use client";

import { useState, useEffect } from "react";
import {
  Trophy,
  Crown,
  Star,
  Flame,
  Medal,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  Globe,
  Calendar,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Header } from "@/components/header";
import { useLanguage } from "@/contexts/LanguageContext";
import { leaderboardApi, LeaderboardEntry } from "@/lib/api";

// Fallback sample data (shown when DB has fewer than 3 users)
const samplePlayers = [
  { rank: 1, name: "Emma Wilson", avatar: "https://i.pravatar.cc/100?u=emma", stars: 15420, streak: 45, level: 32, change: "up" },
  { rank: 2, name: "Liam Chen", avatar: "https://i.pravatar.cc/100?u=liam", stars: 14890, streak: 38, level: 30, change: "up" },
  { rank: 3, name: "Sophia Kim", avatar: "https://i.pravatar.cc/100?u=sophia", stars: 13650, streak: 52, level: 28, change: "down" },
  { rank: 4, name: "Noah Garcia", avatar: "https://i.pravatar.cc/100?u=noah", stars: 12340, streak: 28, level: 26, change: "up" },
  { rank: 5, name: "Olivia Smith", avatar: "https://i.pravatar.cc/100?u=olivia", stars: 11890, streak: 21, level: 25, change: "same" },
  { rank: 6, name: "James Brown", avatar: "https://i.pravatar.cc/100?u=james", stars: 10450, streak: 19, level: 23, change: "down" },
  { rank: 7, name: "Ava Johnson", avatar: "https://i.pravatar.cc/100?u=ava", stars: 9870, streak: 15, level: 22, change: "up" },
  { rank: 8, name: "William Davis", avatar: "https://i.pravatar.cc/100?u=william", stars: 9340, streak: 12, level: 21, change: "up" },
  { rank: 9, name: "Isabella Martinez", avatar: "https://i.pravatar.cc/100?u=isabella", stars: 8920, streak: 18, level: 20, change: "down" },
  { rank: 10, name: "Benjamin Lee", avatar: "https://i.pravatar.cc/100?u=benjamin", stars: 8450, streak: 9, level: 19, change: "same" },
];

interface PlayerDisplay {
  rank: number;
  name: string;
  avatar: string;
  stars: number;
  streak: number;
  level: number;
  change: string;
  isReal?: boolean;
}

export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState("weekly");
  const [players, setPlayers] = useState<PlayerDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    // Get current user info
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUsername(user.username);
      } catch { }
    }

    // Fetch leaderboard from API
    const fetchLeaderboard = async () => {
      try {
        const data = await leaderboardApi.getTop(20);

        // Convert API data to display format
        const realPlayers: PlayerDisplay[] = data.map((entry) => ({
          rank: entry.rank,
          name: entry.name,
          avatar: `https://i.pravatar.cc/100?u=${entry.userId}`,
          stars: entry.stars,
          streak: 0,
          level: entry.level,
          change: "up",
          isReal: true,
        }));

        // If fewer than 3 real users, merge with sample data as fallback
        if (realPlayers.length < 3) {
          const merged = [...realPlayers];
          let nextRank = realPlayers.length + 1;
          for (const sample of samplePlayers) {
            if (merged.length >= 10) break;
            merged.push({ ...sample, rank: nextRank++, isReal: false });
          }
          setPlayers(merged);
        } else {
          setPlayers(realPlayers);
        }
      } catch (error) {
        console.error("Failed to fetch leaderboard:", error);
        // Fallback to sample data on error
        setPlayers(samplePlayers.map(p => ({ ...p, isReal: false })));
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const topPlayers = players.slice(0, 3);
  const restPlayers = players.slice(3);

  // Find current user in the list
  const currentUserEntry = currentUsername
    ? players.find(p => p.name === currentUsername && p.isReal)
    : null;

  const renderChangeIcon = (change: string) => {
    if (change === "up") return <TrendingUp className="h-4 w-4 text-emerald-500" />;
    if (change === "down") return <TrendingDown className="h-4 w-4 text-rose-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16 container mx-auto px-4 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading leaderboard...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16 container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
            <Trophy className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('leaderboard.title')}</h1>
          <p className="text-muted-foreground">{t('leaderboard.subtitle')}</p>
        </div>

        {/* Timeframe Tabs */}
        <div className="flex justify-center mb-8">
          <Tabs value={timeframe} onValueChange={setTimeframe}>
            <TabsList className="bg-secondary">
              <TabsTrigger value="daily" className="gap-2">
                <Calendar className="h-4 w-4" />
                {t('time.daily')}
              </TabsTrigger>
              <TabsTrigger value="weekly" className="gap-2">
                <Users className="h-4 w-4" />
                {t('time.weekly')}
              </TabsTrigger>
              <TabsTrigger value="alltime" className="gap-2">
                <Globe className="h-4 w-4" />
                {t('time.allTime')}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Top 3 Players */}
        {topPlayers.length >= 3 && (
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {/* Second Place */}
            <div className="order-2 md:order-1">
              <Card className="bg-card border-border p-6 text-center h-full">
                <div className="relative inline-block mb-4">
                  <Avatar className="h-20 w-20 border-4 border-gray-400">
                    <AvatarImage src={topPlayers[1].avatar || "/placeholder.svg"} alt={topPlayers[1].name} />
                    <AvatarFallback>{topPlayers[1].name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center text-white font-bold">
                    2
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-1">{topPlayers[1].name}</h3>
                {topPlayers[1].isReal && <Badge variant="outline" className="text-xs mb-1">Real Player</Badge>}
                <Badge variant="secondary" className="mb-3">
                  <Crown className="h-3 w-3 mr-1 text-gray-400" />
                  {t('table.level')} {topPlayers[1].level}
                </Badge>
                <div className="flex items-center justify-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-foreground">
                    <Star className="h-4 w-4 text-accent" />
                    {topPlayers[1].stars.toLocaleString()}
                  </span>
                </div>
              </Card>
            </div>

            {/* First Place */}
            <div className="order-1 md:order-2">
              <Card className="bg-card border-accent/30 p-6 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />
                <div className="relative inline-block mb-4">
                  <Avatar className="h-24 w-24 border-4 border-accent">
                    <AvatarImage src={topPlayers[0].avatar || "/placeholder.svg"} alt={topPlayers[0].name} />
                    <AvatarFallback>{topPlayers[0].name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                    <Crown className="h-5 w-5 text-accent-foreground" />
                  </div>
                </div>
                <h3 className="font-bold text-lg text-foreground mb-1">{topPlayers[0].name}</h3>
                {topPlayers[0].isReal && <Badge variant="outline" className="text-xs mb-1">Real Player</Badge>}
                <Badge className="bg-accent/20 text-accent border-accent/30 mb-3">
                  <Crown className="h-3 w-3 mr-1" />
                  {t('table.level')} {topPlayers[0].level}
                </Badge>
                <div className="flex items-center justify-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-foreground">
                    <Star className="h-4 w-4 text-accent" />
                    {topPlayers[0].stars.toLocaleString()}
                  </span>
                </div>
              </Card>
            </div>

            {/* Third Place */}
            <div className="order-3">
              <Card className="bg-card border-border p-6 text-center h-full">
                <div className="relative inline-block mb-4">
                  <Avatar className="h-20 w-20 border-4 border-amber-600">
                    <AvatarImage src={topPlayers[2].avatar || "/placeholder.svg"} alt={topPlayers[2].name} />
                    <AvatarFallback>{topPlayers[2].name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold">
                    3
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-1">{topPlayers[2].name}</h3>
                {topPlayers[2].isReal && <Badge variant="outline" className="text-xs mb-1">Real Player</Badge>}
                <Badge variant="secondary" className="mb-3">
                  <Crown className="h-3 w-3 mr-1 text-amber-600" />
                  {t('table.level')} {topPlayers[2].level}
                </Badge>
                <div className="flex items-center justify-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-foreground">
                    <Star className="h-4 w-4 text-accent" />
                    {topPlayers[2].stars.toLocaleString()}
                  </span>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <Card className="bg-card border-border overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="grid grid-cols-12 text-sm font-medium text-muted-foreground">
              <div className="col-span-1">{t('table.rank')}</div>
              <div className="col-span-5">{t('table.player')}</div>
              <div className="col-span-2 text-center">{t('table.stars')}</div>
              <div className="col-span-2 text-center">XP</div>
              <div className="col-span-2 text-center">{t('table.level')}</div>
            </div>
          </div>

          <div className="divide-y divide-border">
            {restPlayers.map((player) => (
              <div
                key={player.rank}
                className={`grid grid-cols-12 items-center p-4 hover:bg-secondary/50 transition-colors ${currentUsername && player.name === currentUsername ? 'bg-primary/5 border-l-2 border-primary' : ''
                  }`}
              >
                <div className="col-span-1 flex items-center gap-2">
                  <span className="font-semibold text-foreground">{player.rank}</span>
                  {renderChangeIcon(player.change)}
                </div>
                <div className="col-span-5 flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={player.avatar || "/placeholder.svg"} alt={player.name} />
                    <AvatarFallback>{player.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{player.name}</span>
                    {currentUsername && player.name === currentUsername && (
                      <Badge variant="outline" className="text-xs bg-transparent">
                        {t('label.you')}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <span className="flex items-center justify-center gap-1 text-foreground">
                    <Star className="h-4 w-4 text-accent" />
                    {player.stars.toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-foreground font-medium">
                    {(player as any).xp?.toLocaleString() || '-'}
                  </span>
                </div>
                <div className="col-span-2 text-center">
                  <Badge variant="secondary">Lv.{player.level}</Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Current User Position (if not in top list) */}
          {currentUserEntry && currentUserEntry.rank > 10 && (
            <div className="border-t-2 border-primary bg-primary/5">
              <div className="grid grid-cols-12 items-center p-4">
                <div className="col-span-1 flex items-center gap-2">
                  <span className="font-semibold text-foreground">{currentUserEntry.rank}</span>
                  {renderChangeIcon(currentUserEntry.change)}
                </div>
                <div className="col-span-5 flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-primary">
                    <AvatarImage src={currentUserEntry.avatar || "/placeholder.svg"} alt={currentUserEntry.name} />
                    <AvatarFallback>{currentUserEntry.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <span className="font-medium text-foreground">{currentUserEntry.name}</span>
                    <Badge variant="outline" className="ml-2 text-xs bg-transparent">
                      {t('label.you')}
                    </Badge>
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <span className="flex items-center justify-center gap-1 text-foreground">
                    <Star className="h-4 w-4 text-accent" />
                    {currentUserEntry.stars.toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-foreground font-medium">-</span>
                </div>
                <div className="col-span-2 text-center">
                  <Badge variant="secondary">Lv.{currentUserEntry.level}</Badge>
                </div>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
