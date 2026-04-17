"use client";

import { useState } from "react";
import {
  Users,
  Search,
  Crown,
  Star,
  Play,
  Clock,
  Zap,
  Trophy,
  UserPlus,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/header";

const onlineUsers = [
  { id: 1, name: "Sarah M.", avatar: "https://i.pravatar.cc/100?u=sarah", level: 15, stars: 2340, online: true },
  { id: 2, name: "John D.", avatar: "https://i.pravatar.cc/100?u=john", level: 12, stars: 1890, online: true },
  { id: 3, name: "Emily R.", avatar: "https://i.pravatar.cc/100?u=emily", level: 18, stars: 3200, online: true },
  { id: 4, name: "Mike L.", avatar: "https://i.pravatar.cc/100?u=mike", level: 9, stars: 1250, online: true },
  { id: 5, name: "Anna K.", avatar: "https://i.pravatar.cc/100?u=anna", level: 21, stars: 4100, online: true },
];

const recentMatches = [
  {
    id: 1,
    song: "Shape of You",
    partner: "Sarah M.",
    partnerAvatar: "https://i.pravatar.cc/100?u=sarah",
    yourScore: 92,
    partnerScore: 88,
    date: "2 hours ago",
    won: true,
  },
  {
    id: 2,
    song: "Blinding Lights",
    partner: "John D.",
    partnerAvatar: "https://i.pravatar.cc/100?u=john",
    yourScore: 78,
    partnerScore: 85,
    date: "Yesterday",
    won: false,
  },
  {
    id: 3,
    song: "Perfect",
    partner: "Emily R.",
    partnerAvatar: "https://i.pravatar.cc/100?u=emily",
    yourScore: 95,
    partnerScore: 95,
    date: "2 days ago",
    won: null,
  },
];

export default function DuoModePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isMatching, setIsMatching] = useState(false);

  const generateRoomCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startMatching = () => {
    setIsMatching(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16 container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Duo Learning Mode</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Learn together with friends or challenge strangers in real-time music battles
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Play Options */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Match */}
            <Card className="bg-card border-border p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-foreground mb-1">Quick Match</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Get matched with a random player at your skill level
                  </p>
                  {isMatching ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        <span className="text-foreground">Finding a partner...</span>
                      </div>
                      <Button variant="outline" className="bg-transparent" onClick={() => setIsMatching(false)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={startMatching} className="gap-2">
                      <Play className="h-4 w-4" />
                      Find Match
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Create / Join Room */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-card border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <UserPlus className="h-5 w-5 text-accent" />
                  </div>
                  <h3 className="font-semibold text-foreground">Create Room</h3>
                </div>
                {roomCode ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 bg-secondary rounded-lg p-3">
                      <span className="text-2xl font-mono font-bold text-foreground tracking-wider flex-1">
                        {roomCode}
                      </span>
                      <Button variant="ghost" size="icon" onClick={copyRoomCode}>
                        {copied ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Share this code with your friend</p>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setRoomCode("")}>
                        Cancel
                      </Button>
                      <Button className="flex-1">Start</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground mb-4">
                      Create a private room and invite your friend
                    </p>
                    <Button variant="outline" className="w-full bg-transparent" onClick={generateRoomCode}>
                      Generate Room Code
                    </Button>
                  </>
                )}
              </Card>

              <Card className="bg-card border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Join Room</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter the room code shared by your friend
                </p>
                <div className="space-y-3">
                  <Input
                    placeholder="Enter room code"
                    className="bg-secondary border-border text-center font-mono uppercase tracking-wider"
                    maxLength={6}
                  />
                  <Button className="w-full">Join Room</Button>
                </div>
              </Card>
            </div>

            {/* Recent Matches */}
            <Card className="bg-card border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Matches</h3>
              <div className="space-y-3">
                {recentMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-secondary"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={match.partnerAvatar || "/placeholder.svg"} alt={match.partner} />
                      <AvatarFallback>{match.partner[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{match.song}</p>
                      <p className="text-sm text-muted-foreground">vs {match.partner}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{match.yourScore}</span>
                        <span className="text-muted-foreground">-</span>
                        <span className="font-semibold text-foreground">{match.partnerScore}</span>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          match.won === true
                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                            : match.won === false
                            ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                            : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                        }
                      >
                        {match.won === true ? "Won" : match.won === false ? "Lost" : "Draw"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column - Online Users */}
          <div className="space-y-6">
            <Card className="bg-card border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Online Now</h3>
                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-400">
                  {onlineUsers.length} online
                </Badge>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-secondary border-border"
                />
              </div>

              <div className="space-y-2">
                {onlineUsers
                  .filter((user) =>
                    user.name.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors cursor-pointer"
                    >
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                          <AvatarFallback>{user.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-card" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{user.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Crown className="h-3 w-3 text-accent" />
                            Lv.{user.level}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-accent" />
                            {user.stars}
                          </span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="bg-transparent">
                        Invite
                      </Button>
                    </div>
                  ))}
              </div>
            </Card>

            {/* Stats Card */}
            <Card className="bg-card border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Your Duo Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Matches</span>
                  <span className="font-semibold text-foreground">47</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-semibold text-emerald-400">68%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Current Streak</span>
                  <span className="font-semibold text-accent">5 wins</span>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">To next rank</span>
                    <span className="text-sm text-foreground">32/50</span>
                  </div>
                  <Progress value={64} className="h-2" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
