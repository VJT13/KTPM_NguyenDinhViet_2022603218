"use client";

import React from "react"

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import {
  Star,
  Trophy,
  Target,
  Flame,
  Music,
  Users,
  Clock,
  CheckCircle2,
  Lock,
  Sparkles,
  Gift,
  Calendar,
  Zap,
  Crown,
  Headphones,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";

import { type Quest } from "@/contexts/UserContext";

interface FlyingStar {
  id: number;
  startX: number;
  startY: number;
}

interface FlyingStar {
  id: number;
  startX: number;
  startY: number;
}

export default function QuestsPage() {
  const { t } = useLanguage();
  const { stats, claimQuest, claimDailyCheckIn } = useUser();
  const router = useRouter();
  const [flyingStars, setFlyingStars] = useState<FlyingStar[]>([]);

  // Map icon strings to components
  const getIcon = (type: string) => {
    switch (type) {
      case 'music': return <Music className="h-5 w-5" />;
      case 'target': return <Target className="h-5 w-5" />;
      case 'users': return <Users className="h-5 w-5" />;
      case 'clock': return <Clock className="h-5 w-5" />;
      case 'flame': return <Flame className="h-5 w-5" />;
      case 'trophy': return <Trophy className="h-5 w-5" />;
      case 'star': return <Star className="h-5 w-5" />;
      case 'sparkles': return <Sparkles className="h-5 w-5" />;
      case 'zap': return <Zap className="h-5 w-5" />;
      case 'crown': return <Crown className="h-5 w-5" />;
      case 'gift': return <Gift className="h-5 w-5" />;
      case 'calendar': return <Calendar className="h-5 w-5" />;
      case 'headphones': return <Headphones className="h-5 w-5" />;
      case 'book': return <BookOpen className="h-5 w-5" />;
      default: return <Zap className="h-5 w-5" />;
    }
  };

  const quests = stats.quests || [];

  const dailyQuests = quests.filter(q => q.type === 'daily');
  const weeklyQuests = quests.filter(q => q.type === 'weekly');

  const specialQuests = quests.filter(q => q.type === 'special');

  // Calculate completion based on status
  // Completed = claimed OR (progress >= target)
  const completedDaily = dailyQuests.filter(q => q.status === 'claimed' || q.progress >= q.target).length;
  const completedWeekly = weeklyQuests.filter(q => q.status === 'claimed' || q.progress >= q.target).length;

  // Handle claiming rewards
  const handleClaimReward = useCallback((questId: number, reward: number, event: React.MouseEvent) => {
    event.stopPropagation();

    // Find quest to ensure it's claimable
    const quest = quests.find(q => q.id === questId);
    if (!quest || quest.status === 'claimed' || quest.progress < quest.target) return;

    // Create flying stars
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const newStars = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      startX: rect.left + rect.width / 2 + (Math.random() - 0.5) * 40,
      startY: rect.top + rect.height / 2 + (Math.random() - 0.5) * 40,
    }));
    setFlyingStars((prev) => [...prev, ...newStars]);

    // Claim quest in context (awards stars)
    claimQuest(questId);

    // Remove flying stars after animation
    setTimeout(() => {
      setFlyingStars((prev) => prev.filter((star) => !newStars.find((s) => s.id === star.id)));
    }, 1000);
  }, [quests, claimQuest]);

  const handleCheckIn = useCallback((event: React.MouseEvent) => {
    // Find rewards for today
    const now = new Date();
    const isWeekend = now.getDay() === 0 || now.getDay() === 6;
    const todayString = now.toISOString().split('T')[0];

    if (stats.checkInHistory.includes(todayString)) return;

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const newStars = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      startX: rect.left + rect.width / 2 + (Math.random() - 0.5) * 40,
      startY: rect.top + rect.height / 2 + (Math.random() - 0.5) * 40,
    }));
    setFlyingStars((prev) => [...prev, ...newStars]);

    claimDailyCheckIn();

    setTimeout(() => {
      setFlyingStars((prev) => prev.filter((star) => !newStars.find((s) => s.id === star.id)));
    }, 1000);
  }, [stats.checkInHistory, claimDailyCheckIn]);

  const getStatusBadge = (quest: Quest) => {
    if (quest.status === "claimed") {
      return <Badge className="bg-muted text-muted-foreground border-0">{t('quests.claimed')}</Badge>;
    }
    const isCompleted = quest.progress >= quest.target;
    if (isCompleted) {
      return <Badge className="bg-primary/20 text-primary border-0">{t('quests.ready')}</Badge>;
    }
    if (quest.status === "locked") {
      return <Badge className="bg-muted text-muted-foreground border-0">{t('quests.locked')}</Badge>;
    }
    return null;
  };

  const getTypeColor = (type: Quest["type"]) => {
    switch (type) {
      case "daily": return "text-primary";
      case "weekly": return "text-amber-400";
      case "achievement": return "text-yellow-500";
      case "special": return "text-pink-500";
    }
  };

  const getTypeBg = (type: Quest["type"]) => {
    switch (type) {
      case "daily": return "bg-primary/20";
      case "weekly": return "bg-amber-400/20";
      case "achievement": return "bg-yellow-500/20";
      case "special": return "bg-pink-500/20";
    }
  };

  const renderQuestCard = (quest: Quest, index: number) => (
    <motion.div
      key={quest.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-card rounded-2xl border border-border p-5 ${quest.status === "claimed" ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl ${getTypeBg(quest.type)} flex items-center justify-center ${getTypeColor(quest.type)}`}>
          {quest.status === "locked" ? <Lock className="h-5 w-5" /> : getIcon(quest.iconType)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground truncate">{t(quest.title)}</h3>
            {getStatusBadge(quest)}
          </div>
          <p className="text-sm text-muted-foreground mb-3">{t(quest.description)}</p>

          {/* Progress */}
          {quest.status !== "locked" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {quest.progress} / {quest.target}
                </span>
                {/* Removed expiresIn display for now as it's not in Quest type */}
              </div>
              <Progress
                value={Math.min((quest.progress / quest.target) * 100, 100)}
                className="h-2 bg-secondary"
              />
            </div>
          )}
        </div>

        {/* Reward & Action */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-accent/20 px-3 py-1.5 rounded-full">
              <Star className="h-4 w-4 text-amber-400 fill-amber-400/20" />
              <span className="font-bold text-accent">{quest.reward}</span>
            </div>
            {quest.xpReward > 0 && (
              <div className="flex items-center gap-1 bg-purple-500/20 px-3 py-1.5 rounded-full">
                <Zap className="h-4 w-4 text-purple-400" />
                <span className="font-bold text-purple-400">{quest.xpReward} XP</span>
              </div>
            )}
          </div>

          {/* Go button: shown when quest is in progress and not completed */}
          {quest.progress < quest.target && quest.status !== "claimed" && quest.status !== "locked" && quest.route && (
            <Button
              size="sm"
              variant="outline"
              className="border-primary/50 text-primary hover:bg-primary/10 gap-1"
              onClick={(e) => {
                e.stopPropagation();
                router.push(quest.route!);
              }}
            >
              Go
              <ArrowRight className="h-3 w-3" />
            </Button>
          )}

          {/* Claim button: shown when completed but not yet claimed */}
          {quest.progress >= quest.target && quest.status !== "claimed" && (
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90"
              onClick={(e) => handleClaimReward(quest.id, quest.reward, e)}
            >
              <Gift className="h-4 w-4 mr-1" />
              {t('quests.claim')}
            </Button>
          )}

          {quest.status === "claimed" && (
            <div className="flex items-center gap-1 text-muted-foreground text-sm">
              <CheckCircle2 className="h-4 w-4" />
              {t('general.finish')}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Flying Stars Animation */}
      <AnimatePresence>
        {flyingStars.map((star) => (
          <motion.div
            key={star.id}
            initial={{ x: star.startX, y: star.startY, scale: 1, opacity: 1 }}
            animate={{ x: window.innerWidth - 100, y: 60, scale: 0.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-50 pointer-events-none"
            style={{ left: 0, top: 0 }}
          >
            <div className="relative">
              <Star className="h-8 w-8 text-amber-400 fill-amber-400" />
              <motion.div
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.5, repeat: 1 }}
                className="absolute inset-0"
              >
                <Star className="h-8 w-8 text-amber-400" />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <main className="pt-28 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{t('quests.title')}</h1>
              <p className="text-muted-foreground">{t('quests.subtitle')}</p>
            </div>
            <motion.div
              key={stats.totalStars}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-full"
            >
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              <span className="text-xl font-bold text-foreground">{stats.totalStars.toLocaleString()}</span>
            </motion.div>
          </div>

          {/* Daily Check-in Section */}
          <div className="mb-8 p-6 bg-card border border-border rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Calendar className="w-32 h-32" />
            </div>

            <div className="flex items-center justify-between mb-6 relative z-10">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  {t('checkin.title')}
                </h2>
                <p className="text-muted-foreground">{t('checkin.subtitle')}</p>
              </div>
              <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1 rounded-full">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="font-bold text-foreground">{stats.streakDays}</span>
                <span className="text-xs text-muted-foreground uppercase">{t('checkin.streak')}</span>
              </div>
            </div>

            <div className="flex justify-between items-center gap-2 relative z-10 overflow-x-auto pb-2 scrollbar-hide">
              {(() => {
                const today = new Date();
                const days = [];
                // Generate last 3 days and next 3 days relative to today to center it, 
                // OR simpler: just show current week (Mon-Sun) or a rolling 7 days.
                // Rolling 7 days (today - 3 to today + 3) is good for visibility.
                for (let i = -3; i <= 3; i++) {
                  const d = new Date();
                  d.setDate(today.getDate() + i);
                  days.push(d);
                }

                return days.map((date, i) => {
                  const dateString = date.toISOString().split('T')[0];
                  const isChecked = stats.checkInHistory.includes(dateString);
                  const isToday = i === 3; // center index
                  const dayOfWeek = date.getDay();
                  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

                  return (
                    <div key={i} className={`flex flex-col items-center gap-2 min-w-[60px] p-3 rounded-xl border ${isToday ? "bg-primary/10 border-primary" : "bg-background border-border"
                      }`}>
                      <span className="text-xs text-muted-foreground">
                        {date.toLocaleDateString(navigator.language, { weekday: 'short' })}
                      </span>

                      <div className={`w-10 h-10 rounded-full flex items-center justify-center relative ${isChecked ? "bg-green-500 text-white" :
                        isToday ? "bg-primary/20 text-primary animate-pulse" : "bg-secondary text-muted-foreground"
                        }`}>
                        {isChecked ? <CheckCircle2 className="w-6 h-6" /> :
                          isWeekend ? <Gift className="w-5 h-5" /> :
                            <Star className="w-4 h-4" />
                        }
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold">
                        <span className={isWeekend ? "text-pink-500" : "text-amber-500"}>
                          {isWeekend ? "+100" : "+50"}
                        </span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Check In Button */}
            {(() => {
              const todayString = new Date().toISOString().split('T')[0];
              const isChecked = stats.checkInHistory.includes(todayString);

              return (
                <div className="mt-6 flex justify-center relative z-10">
                  <Button
                    size="lg"
                    className={`w-full max-w-sm font-bold text-lg ${isChecked ? "bg-secondary text-muted-foreground hover:bg-secondary" : "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20"}`}
                    onClick={handleCheckIn}
                    disabled={isChecked}
                  >
                    {isChecked ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        {t('checkin.claimed')}
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        {t('checkin.claim')}
                      </>
                    )}
                  </Button>
                </div>
              );
            })()}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-card rounded-xl border border-border p-4 text-center">
              <div className="text-2xl font-bold text-primary">{completedDaily}/{dailyQuests.length}</div>
              <div className="text-sm text-muted-foreground">{t('quests.tab.daily')}</div>
            </div>
            <div className="bg-card rounded-xl border border-border p-4 text-center">
              <div className="text-2xl font-bold text-accent">{completedWeekly}/{weeklyQuests.length}</div>
              <div className="text-sm text-muted-foreground">{t('quests.tab.weekly')}</div>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 text-center">
              <div className="text-2xl font-bold text-pink-500">
                {specialQuests.filter(q => q.status === 'claimed' || (q.progress >= q.target)).length}/{specialQuests.length}
              </div>
              <div className="text-sm text-muted-foreground">{t('quests.tab.special')}</div>
            </div>
          </div>

          {/* Quests Tabs */}
          <Tabs defaultValue="daily" className="w-full">
            <TabsList className="bg-card border border-border w-full justify-start mb-6">
              <TabsTrigger value="daily" className="flex items-center gap-2">
                <Flame className="h-4 w-4" />
                {t('quests.tab.daily')}
              </TabsTrigger>
              <TabsTrigger value="weekly" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {t('quests.tab.weekly')}
              </TabsTrigger>

              <TabsTrigger value="special" className="flex items-center gap-2">
                <Gift className="h-4 w-4" />
                {t('quests.tab.special')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-muted-foreground text-sm">{t('quests.dailyDesc')}</p>
                {completedDaily === dailyQuests.length && dailyQuests.length > 0 && (
                  <Badge className="bg-primary/20 text-primary border-0">{t('quests.dailyBonus')}</Badge>
                )}
              </div>
              {dailyQuests.map((quest, index) => renderQuestCard(quest, index))}
            </TabsContent>

            <TabsContent value="weekly" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-muted-foreground text-sm">{t('quests.weeklyDesc')}</p>
                {completedWeekly === weeklyQuests.length && weeklyQuests.length > 0 && (
                  <Badge className="bg-accent/20 text-accent border-0">{t('quests.weeklyBonus')}</Badge>
                )}
              </div>
              {weeklyQuests.map((quest, index) => renderQuestCard(quest, index))}
            </TabsContent>



            <TabsContent value="special" className="space-y-4">
              <p className="text-muted-foreground text-sm mb-4">{t('quests.specialDesc')}</p>
              {specialQuests.map((quest, index) => renderQuestCard(quest, index))}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
