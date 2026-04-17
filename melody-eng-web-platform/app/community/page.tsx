"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  MessageCircle,
  Share2,
  Music,
  Trophy,
  Users,
  Flame,
  Search,
  TrendingUp,
  Clock,
  Star,
  Crown,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface Post {
  id: number;
  user: {
    name: string;
    avatar: string;
    level: number;
    badge?: string;
  };
  type: "achievement" | "song" | "discussion" | "challenge";
  content: string;
  songInfo?: {
    title: string;
    artist: string;
    score?: number;
  };
  likes: number;
  comments: number;
  timeAgo: string;
  isLiked: boolean;
}

const posts: Post[] = [
  {
    id: 1,
    user: { name: "Minh Anh", avatar: "/avatars/1.jpg", level: 45, badge: "Top Learner" },
    type: "achievement",
    content: "Just reached a 30-day streak! Consistency is key 🔥",
    likes: 124,
    comments: 23,
    timeAgo: "2h ago",
    isLiked: false,
  },
  {
    id: 2,
    user: { name: "Thanh Tung", avatar: "/avatars/2.jpg", level: 32 },
    type: "song",
    content: "This song helped me understand past tense better! Highly recommend for beginners.",
    songInfo: { title: "Yesterday", artist: "The Beatles", score: 98 },
    likes: 89,
    comments: 15,
    timeAgo: "4h ago",
    isLiked: true,
  },
  {
    id: 3,
    user: { name: "Linh Chi", avatar: "/avatars/3.jpg", level: 28 },
    type: "discussion",
    content: "Can someone explain the difference between 'affect' and 'effect'? I always get confused 😅",
    likes: 45,
    comments: 38,
    timeAgo: "6h ago",
    isLiked: false,
  },
  {
    id: 4,
    user: { name: "Duc Huy", avatar: "/avatars/4.jpg", level: 52, badge: "Music Master" },
    type: "challenge",
    content: "Challenge accepted! Who can beat my score on 'Shape of You'? 💪",
    songInfo: { title: "Shape of You", artist: "Ed Sheeran", score: 100 },
    likes: 156,
    comments: 42,
    timeAgo: "8h ago",
    isLiked: false,
  },
  {
    id: 5,
    user: { name: "Ha My", avatar: "/avatars/5.jpg", level: 19 },
    type: "song",
    content: "First time completing Level 3 shadowing! The AI feedback is so helpful.",
    songInfo: { title: "Perfect", artist: "Ed Sheeran", score: 85 },
    likes: 67,
    comments: 12,
    timeAgo: "12h ago",
    isLiked: true,
  },
];

const topContributors = [
  { rank: 1, name: "Minh Anh", avatar: "/avatars/1.jpg", points: 12450, streak: 45 },
  { rank: 2, name: "Duc Huy", avatar: "/avatars/4.jpg", points: 11200, streak: 38 },
  { rank: 3, name: "Thanh Tung", avatar: "/avatars/2.jpg", points: 9800, streak: 30 },
];

const trendingTopics = [
  { tag: "#30DayChallenge", posts: 234 },
  { tag: "#EdSheeranWeek", posts: 189 },
  { tag: "#GrammarTips", posts: 156 },
  { tag: "#BeatlesFan", posts: 98 },
];

export default function CommunityPage() {
  const [postsState, setPostsState] = useState(posts);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLike = (postId: number) => {
    setPostsState((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const getTypeIcon = (type: Post["type"]) => {
    switch (type) {
      case "achievement":
        return <Trophy className="h-4 w-4 text-accent" />;
      case "song":
        return <Music className="h-4 w-4 text-primary" />;
      case "discussion":
        return <MessageCircle className="h-4 w-4 text-blue-400" />;
      case "challenge":
        return <Flame className="h-4 w-4 text-orange-400" />;
    }
  };

  const getTypeBadge = (type: Post["type"]) => {
    switch (type) {
      case "achievement":
        return (
          <Badge className="bg-accent/20 text-accent border-0">Achievement</Badge>
        );
      case "song":
        return (
          <Badge className="bg-primary/20 text-primary border-0">Song Share</Badge>
        );
      case "discussion":
        return (
          <Badge className="bg-blue-400/20 text-blue-400 border-0">Discussion</Badge>
        );
      case "challenge":
        return (
          <Badge className="bg-orange-400/20 text-orange-400 border-0">Challenge</Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-28 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Community</h1>
            <p className="text-muted-foreground">
              Connect, share, and learn together with fellow music lovers
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Feed */}
            <div className="lg:col-span-2 space-y-6">
              {/* Search & Create Post */}
              <div className="bg-card rounded-2xl border border-border p-4">
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search posts, topics, or users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-secondary border-0"
                    />
                  </div>
                  <Button>
                    <Sparkles className="h-4 w-4 mr-2" />
                    New Post
                  </Button>
                </div>
              </div>

              {/* Feed Tabs */}
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="bg-card border border-border w-full justify-start">
                  <TabsTrigger value="all">All Posts</TabsTrigger>
                  <TabsTrigger value="achievements">Achievements</TabsTrigger>
                  <TabsTrigger value="songs">Song Shares</TabsTrigger>
                  <TabsTrigger value="discussions">Discussions</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-4 space-y-4">
                  <AnimatePresence>
                    {postsState.map((post, index) => (
                      <motion.div
                        key={post.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-card rounded-2xl border border-border p-5"
                      >
                        {/* Post Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="w-12 h-12 rounded-full bg-secondary overflow-hidden">
                                <Image
                                  src={post.user.avatar || "/placeholder.svg"}
                                  alt={post.user.name}
                                  width={48}
                                  height={48}
                                  className="object-cover"
                                />
                              </div>
                              <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full">
                                {post.user.level}
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  {post.user.name}
                                </span>
                                {post.user.badge && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs border-primary/50 text-primary"
                                  >
                                    {post.user.badge}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {post.timeAgo}
                              </div>
                            </div>
                          </div>
                          {getTypeBadge(post.type)}
                        </div>

                        {/* Post Content */}
                        <p className="text-foreground mb-4">{post.content}</p>

                        {/* Song Card (if applicable) */}
                        {post.songInfo && (
                          <div className="bg-secondary rounded-xl p-4 mb-4 flex items-center gap-4">
                            <div className="w-16 h-16 rounded-lg bg-primary/20 flex items-center justify-center">
                              <Music className="h-8 w-8 text-primary" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-foreground">
                                {post.songInfo.title}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {post.songInfo.artist}
                              </p>
                            </div>
                            {post.songInfo.score && (
                              <div className="text-right">
                                <div className="text-2xl font-bold text-primary">
                                  {post.songInfo.score}%
                                </div>
                                <div className="text-xs text-muted-foreground">Score</div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Post Actions */}
                        <div className="flex items-center gap-6 pt-4 border-t border-border">
                          <button
                            onClick={() => handleLike(post.id)}
                            className={`flex items-center gap-2 transition-colors ${
                              post.isLiked
                                ? "text-red-500"
                                : "text-muted-foreground hover:text-red-500"
                            }`}
                          >
                            <Heart
                              className={`h-5 w-5 ${post.isLiked ? "fill-current" : ""}`}
                            />
                            <span className="text-sm">{post.likes}</span>
                          </button>
                          <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                            <MessageCircle className="h-5 w-5" />
                            <span className="text-sm">{post.comments}</span>
                          </button>
                          <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                            <Share2 className="h-5 w-5" />
                            <span className="text-sm">Share</span>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </TabsContent>

                <TabsContent value="achievements" className="mt-4">
                  <div className="text-center py-12 text-muted-foreground">
                    Filter by achievements coming soon...
                  </div>
                </TabsContent>

                <TabsContent value="songs" className="mt-4">
                  <div className="text-center py-12 text-muted-foreground">
                    Filter by song shares coming soon...
                  </div>
                </TabsContent>

                <TabsContent value="discussions" className="mt-4">
                  <div className="text-center py-12 text-muted-foreground">
                    Filter by discussions coming soon...
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Top Contributors */}
              <div className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Crown className="h-5 w-5 text-accent" />
                  <h3 className="font-semibold text-foreground">Top Contributors</h3>
                </div>
                <div className="space-y-3">
                  {topContributors.map((user) => (
                    <div
                      key={user.rank}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary transition-colors cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          user.rank === 1
                            ? "bg-yellow-500/20 text-yellow-500"
                            : user.rank === 2
                              ? "bg-gray-400/20 text-gray-400"
                              : "bg-amber-600/20 text-amber-600"
                        }`}
                      >
                        {user.rank}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-secondary overflow-hidden">
                        <Image
                          src={user.avatar || "/placeholder.svg"}
                          alt={user.name}
                          width={40}
                          height={40}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-foreground text-sm">
                          {user.name}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Star className="h-3 w-3 text-accent" />
                          {user.points.toLocaleString()}
                          <span className="text-orange-400">
                            {user.streak} days
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trending Topics */}
              <div className="bg-card rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Trending Topics</h3>
                </div>
                <div className="space-y-2">
                  {trendingTopics.map((topic) => (
                    <button
                      key={topic.tag}
                      className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <span className="text-primary font-medium">{topic.tag}</span>
                      <span className="text-xs text-muted-foreground">
                        {topic.posts} posts
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Community Stats */}
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold text-foreground mb-4">Community Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-secondary rounded-xl">
                    <Users className="h-5 w-5 text-primary mx-auto mb-1" />
                    <div className="text-xl font-bold text-foreground">12.5K</div>
                    <div className="text-xs text-muted-foreground">Members</div>
                  </div>
                  <div className="text-center p-3 bg-secondary rounded-xl">
                    <MessageCircle className="h-5 w-5 text-primary mx-auto mb-1" />
                    <div className="text-xl font-bold text-foreground">45K</div>
                    <div className="text-xs text-muted-foreground">Posts</div>
                  </div>
                  <div className="text-center p-3 bg-secondary rounded-xl">
                    <Music className="h-5 w-5 text-primary mx-auto mb-1" />
                    <div className="text-xl font-bold text-foreground">8.2K</div>
                    <div className="text-xs text-muted-foreground">Songs Shared</div>
                  </div>
                  <div className="text-center p-3 bg-secondary rounded-xl">
                    <Flame className="h-5 w-5 text-orange-400 mx-auto mb-1" />
                    <div className="text-xl font-bold text-foreground">320</div>
                    <div className="text-xs text-muted-foreground">Active Today</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
