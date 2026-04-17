"use client";

import { Header } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Star,
  Music,
  Flame,
  Target,
  Users,
  Zap,
  Crown,
  Heart,
  BookOpen,
  Mic,
  Clock,
  Award,
  Sparkles,
  Lock,
  Gift,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useUser, Quest } from "@/contexts/UserContext";
import { useLanguage } from "@/contexts/LanguageContext";

const achievementCategories = [
  { id: "all", label: "category.all" },
  { id: "learning", label: "nav.browse" }, // reuse browse/learning translation
  { id: "social", label: "nav.community" },
  { id: "streak", label: "table.streak" },
  { id: "special", label: "quests.tab.special" },
];

export default function AchievementsPage() {
  const { t } = useLanguage();
  const { stats, claimQuest } = useUser();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedAchievement, setSelectedAchievement] = useState<Quest | null>(null);
  const [flyingStars, setFlyingStars] = useState<{ id: number; startX: number; startY: number }[]>([]);

  // Filter only achievement type quests
  const allAchievements = stats.quests.filter(q => q.type === 'achievement');

  // Helper to categorize achievements based on ID ranges
  const getCategory = (id: number) => {
    if (id >= 201 && id <= 208) return "learning";
    if (id >= 209 && id <= 212) return "social";
    if (id >= 213 && id <= 217) return "streak";
    if (id >= 218) return "special";
    return "special";
  };

  const filteredAchievements = selectedCategory === "all"
    ? allAchievements
    : allAchievements.filter(a => getCategory(a.id) === selectedCategory);

  const unlockedCount = allAchievements.filter(a => a.status !== 'locked').length;
  // Calculate total stars earned FROM ACHIEVEMENTS only
  const earnedStars = allAchievements
    .filter(a => a.status === 'claimed')
    .reduce((sum, a) => sum + a.reward, 0);

  // Map iconType to Lucide component
  const getIcon = (type: string) => {
    switch (type) {
      case 'music': return Music;
      case 'target': return Target;
      case 'users': return Users;
      case 'clock': return Clock;
      case 'flame': return Flame;
      case 'trophy': return Trophy;
      case 'star': return Star;
      case 'zap': return Zap;
      case 'crown': return Crown;
      case 'heart': return Heart;
      case 'book': return BookOpen;
      case 'mic': return Mic;
      case 'award': return Award;
      case 'sparkles': return Sparkles;
      default: return Star;
    }
  };

  const getRarity = (reward: number) => {
    if (reward >= 1000) return "legendary";
    if (reward >= 500) return "epic";
    if (reward >= 200) return "rare";
    return "common";
  };

  const rarityColors = {
    common: { bg: "from-gray-500 to-gray-600", border: "border-gray-500/50", text: "text-gray-400" },
    rare: { bg: "from-blue-500 to-cyan-500", border: "border-blue-500/50", text: "text-blue-400" },
    epic: { bg: "from-purple-500 to-pink-500", border: "border-purple-500/50", text: "text-purple-400" },
    legendary: { bg: "from-amber-500 to-yellow-500", border: "border-amber-500/50", text: "text-amber-400" },
  };

  const handleClaim = (e: React.MouseEvent, id: number, reward: number) => {
    e.stopPropagation();

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const newStars = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      startX: rect.left + rect.width / 2 + (Math.random() - 0.5) * 40,
      startY: rect.top + rect.height / 2 + (Math.random() - 0.5) * 40,
    }));
    setFlyingStars(prev => [...prev, ...newStars]);

    claimQuest(id);

    if (selectedAchievement?.id === id) {
      setSelectedAchievement(null);
    }

    setTimeout(() => {
      setFlyingStars(prev => prev.filter(s => !newStars.find(ns => ns.id === s.id)));
    }, 1000);
  };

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
            <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
          </motion.div>
        ))}
      </AnimatePresence>

      <main className="pt-28 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {t('nav.achievements')}
            </h1>
            <p className="text-muted-foreground">
              {t('quests.achievementsDesc')}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <Trophy className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {unlockedCount}/{allAchievements.length}
              </p>
              <p className="text-sm text-muted-foreground">{t('status.completed')}</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <Star className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {earnedStars.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">{t('roadmap.starsEarned')}</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <Crown className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {allAchievements.filter((a) => a.status === 'claimed' && getRarity(a.reward) === "legendary").length}
              </p>
              <p className="text-sm text-muted-foreground">{t('badge.legendaryLinguist')}</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.streakDays}</p>
              <p className="text-sm text-muted-foreground">{t('table.streak')}</p>
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {achievementCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                  }`}
              >
                {cat.id === 'all' ? t(cat.label) : cat.label === 'nav.browse' ? t('nav.browse') : t(cat.label)}
              </button>
            ))}
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredAchievements.map((achievement, index) => {
              const rarity = rarityColors[getRarity(achievement.reward)];
              const progressPercent = Math.min((achievement.progress / achievement.target) * 100, 100);
              const Icon = getIcon(achievement.iconType);
              const isUnlocked = achievement.status !== 'locked';
              const isClaimable = achievement.status === 'claimable' || (achievement.status !== 'claimed' && achievement.progress >= achievement.target);

              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedAchievement(achievement)}
                  className={`relative bg-card border rounded-2xl p-5 text-left transition-all hover:scale-[1.02] cursor-pointer ${isUnlocked
                      ? rarity.border
                      : "border-border opacity-70"
                    } ${isClaimable ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
                >
                  {/* Rarity Badge */}
                  <div className="absolute top-3 right-3">
                    <Badge variant="outline" className={`capitalize ${rarity.text} border-current text-xs`}>
                      {getRarity(achievement.reward)}
                    </Badge>
                  </div>

                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${isUnlocked ? `bg-gradient-to-br ${rarity.bg}` : "bg-secondary"
                    }`}>
                    {isUnlocked ? <Icon className="w-7 h-7 text-white" /> : <Lock className="w-6 h-6 text-muted-foreground" />}
                  </div>

                  {/* Content */}
                  <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{t(achievement.title)}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{t(achievement.description)}</p>

                  {/* Progress or Claim Button */}
                  {isClaimable && achievement.status !== 'claimed' ? (
                    <Button
                      size="sm"
                      className="w-full mb-3 bg-green-500 hover:bg-green-600 text-white animate-pulse"
                      onClick={(e) => handleClaim(e, achievement.id, achievement.reward)}
                    >
                      <Gift className="w-4 h-4 mr-2" />
                      {t('quests.claim')}
                    </Button>
                  ) : !isUnlocked || achievement.status !== 'claimed' ? (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{t('game.progress')}</span>
                        <span className="text-foreground">{achievement.progress}/{achievement.target}</span>
                      </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className={`h-full bg-gradient-to-r ${rarity.bg} rounded-full`} style={{ width: `${progressPercent}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3 text-sm text-green-500 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {t('quests.claimed')}
                    </div>
                  )}

                  {/* Reward */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-medium text-foreground">{achievement.reward}</span>
                    </div>
                    {achievement.xpReward > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-medium text-purple-400">{achievement.xpReward} XP</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Achievement Detail Modal */}
          <AnimatePresence>
            {selectedAchievement && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
                onClick={() => setSelectedAchievement(null)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-card border border-border rounded-3xl p-8 max-w-md w-full"
                >
                  {(() => {
                    const rarity = rarityColors[getRarity(selectedAchievement.reward)];
                    const progressPercent = Math.min((selectedAchievement.progress / selectedAchievement.target) * 100, 100);
                    const Icon = getIcon(selectedAchievement.iconType);
                    const isUnlocked = selectedAchievement.status !== 'locked';
                    const isClaimable = selectedAchievement.status === 'claimable' || (selectedAchievement.status !== 'claimed' && selectedAchievement.progress >= selectedAchievement.target);

                    return (
                      <>
                        <div className="text-center mb-6">
                          <div className={`w-24 h-24 rounded-3xl mx-auto flex items-center justify-center mb-4 ${isUnlocked ? `bg-gradient-to-br ${rarity.bg}` : "bg-secondary"
                            }`}>
                            {isUnlocked ? <Icon className="w-12 h-12 text-white" /> : <Lock className="w-10 h-10 text-muted-foreground" />}
                          </div>
                          <Badge variant="outline" className={`capitalize ${rarity.text} border-current mb-3`}>
                            {getRarity(selectedAchievement.reward)}
                          </Badge>
                          <h2 className="text-2xl font-bold text-foreground mb-2">{t(selectedAchievement.title)}</h2>
                          <p className="text-muted-foreground">{t(selectedAchievement.description)}</p>
                        </div>

                        {/* Progress */}
                        <div className="mb-6">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-muted-foreground">{t('game.progress')}</span>
                            <span className="text-foreground font-medium">{selectedAchievement.progress}/{selectedAchievement.target}</span>
                          </div>
                          <div className="h-3 bg-secondary rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progressPercent}%` }}
                              transition={{ duration: 0.5, delay: 0.2 }}
                              className={`h-full bg-gradient-to-r ${rarity.bg} rounded-full`}
                            />
                          </div>
                        </div>

                        {/* Reward */}
                        <div className="bg-secondary rounded-xl p-4 flex items-center justify-between mb-6">
                          <span className="text-muted-foreground">{t('game.bonus')}</span>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Star className="w-5 h-5 text-amber-500" />
                              <span className="font-bold text-foreground">{selectedAchievement.reward}</span>
                            </div>
                            {selectedAchievement.xpReward > 0 && (
                              <div className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-purple-400" />
                                <span className="font-bold text-purple-400">{selectedAchievement.xpReward} XP</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {isClaimable && (
                          <Button
                            size="lg"
                            className="w-full bg-green-500 hover:bg-green-600 text-white"
                            onClick={(e) => handleClaim(e, selectedAchievement.id, selectedAchievement.reward)}
                          >
                            <Gift className="w-5 h-5 mr-2" />
                            {t('quests.claim')}
                          </Button>
                        )}
                        {selectedAchievement.status === 'claimed' && (
                          <Button disabled size="lg" className="w-full" variant="outline">
                            <CheckCircle2 className="w-5 h-5 mr-2" />
                            {t('quests.claimed')}
                          </Button>
                        )}
                      </>
                    );
                  })()}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function CheckCircle2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>
  )
}
