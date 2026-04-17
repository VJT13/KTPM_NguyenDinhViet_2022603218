"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  Lock,
  Zap,
  CheckCircle2,
  Play,
  Trophy,
  ChevronRight,
  TrendingUp,
  Crown,
  Music,
  ExternalLink,
  Swords,
  Skull
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";
import { MusicNotes } from "@/components/music-notes";
import Link from "next/link";
import { ranks, allMilestones, RankData, Milestone } from "@/lib/roadmap-data";

export default function RoadmapPage() {
  const { t } = useLanguage();
  const { stats, claimMilestone, getRank, isInitialized } = useUser();
  const [selectedMilestone, setSelectedMilestone] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentRank = getRank(stats.level);

  const completedCount = stats.completedMilestones.length;
  const totalMilestones = allMilestones.length;
  const progressPercent = Math.round((completedCount / totalMilestones) * 100);

  // Logo Component for each Rank
  const RankLogo = ({ rank }: { rank: RankData }) => (
    <div className="relative group cursor-help scale-110">
      <div className={`absolute inset-0 bg-gradient-to-br ${rank.color} blur-3xl opacity-30 group-hover:opacity-50 transition-opacity rounded-full`} />
      <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-[3rem] bg-neutral-900/80 border-2 border-white/20 overflow-hidden shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex items-center justify-center p-5 backdrop-blur-xl">
        {/* Poly-mesh Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

        {/* Glossy Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent opacity-40" />

        {/* 3D-effect Rank Icon */}
        <div className="relative">
          <rank.icon className={`w-14 h-14 md:w-20 md:h-20 ${rank.textColor} drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] transform -rotate-6 group-hover:rotate-0 transition-transform duration-500`} />
          <div className={`absolute inset-0 ${rank.textColor} blur-lg opacity-20 group-hover:opacity-40 transition-opacity`}>
            <rank.icon className="w-full h-full" />
          </div>
        </div>

        {/* Rank Level indicator */}
        <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-white/10 backdrop-blur-md text-[11px] font-black text-white uppercase border border-white/10 shadow-lg">
          Lvl {rank.minLevel}+
        </div>
      </div>
    </div>
  );

  return (
    <div suppressHydrationWarning className="min-h-screen bg-[#050505] text-foreground overflow-x-hidden">
      <Header />
      <MusicNotes />

      <main
        suppressHydrationWarning
        className={`pt-28 pb-40 px-4 relative z-10 transition-opacity duration-1000 ${isMounted && isInitialized ? 'opacity-100' : 'opacity-0'}`}
      >
        {(!isMounted || !isInitialized) ? (
          <div className="max-w-5xl mx-auto h-[60vh] flex items-center justify-center text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
              </div>
              <p className="text-sm font-black text-muted-foreground uppercase tracking-[0.3em] animate-pulse">
                {t("roadmap.loading")}
              </p>
            </div>
          </div>
        ) : (
          <div suppressHydrationWarning className="max-w-5xl mx-auto">
            {/* Enhanced Hero Section */}
            <div className="relative mb-32 overflow-hidden px-8 py-16 rounded-[3rem] border border-white/10 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-2xl">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[150px] -z-10 rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/10 blur-[120px] -z-10 rounded-full -translate-x-1/2 translate-y-1/2" />

              <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                <div className="flex-1 text-center md:text-left">
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 shadow-[0_0_20px_rgba(var(--primary),0.1)]"
                  >
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary">
                      {t("roadmap.badge")}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-6xl md:text-8xl font-black mb-6 tracking-[ -0.05em] leading-tight"
                  >
                    TuneTrek <span className="text-primary italic drop-shadow-[0_0_30px_rgba(var(--primary),0.3)]">Roadmap</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-muted-foreground max-w-xl text-lg leading-relaxed font-medium"
                  >
                    {t("roadmap.description")}
                  </motion.p>
                </div>

                <div className="flex items-center gap-8 bg-black/40 p-10 rounded-[2.5rem] border border-white/5 shadow-2xl backdrop-blur-3xl group">
                  <div className="text-center md:text-right">
                    <p className="text-[10px] font-black text-muted-foreground uppercase mb-2 tracking-widest">{t("roadmap.yourRank")}</p>
                    <h3 className={`text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${currentRank.color} drop-shadow-sm`}>
                      {t(currentRank.name)}
                    </h3>
                  </div>
                  <div className="w-px h-20 bg-white/10 hidden md:block" />
                  <div className="relative w-28 h-28 group-hover:scale-105 transition-transform duration-500">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                      <motion.circle
                        cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="10" fill="transparent"
                        strokeDasharray={301.6}
                        initial={{ strokeDashoffset: 301.6 }}
                        animate={{ strokeDashoffset: 301.6 - (301.6 * progressPercent) / 100 }}
                        transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
                        className="text-primary" strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center font-black">
                      <span className="text-2xl">{progressPercent}%</span>
                    </div>
                    {/* Progress Glow */}
                    <div className="absolute inset-0 bg-primary/20 blur-2xl -z-10 rounded-full animate-pulse" />
                  </div>
                </div>
              </div>
            </div>

            {/* Vertical Path */}
            <div className="relative">
              {/* Central Glowing Path Connector */}
              <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary/40 via-blue-500/20 to-transparent -translate-x-1/2 rounded-full hidden md:block shadow-[0_0_20px_rgba(var(--primary),0.2)]" />

              <div className="space-y-64">
                {ranks.map((rank) => (
                  <div key={rank.id} className="relative">
                    {/* Rank Section Heading */}
                    <div className="flex flex-col items-center mb-28 relative z-10">
                      {/* Rank Title Chip - Positioned Above Icon */}
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-8 px-8 py-4 rounded-2xl bg-black/60 backdrop-blur-3xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] group/rank-chip overflow-visible"
                      >
                        <h2 className={`text-2xl md:text-3xl font-black tracking-[0.1em] bg-clip-text text-transparent bg-gradient-to-r ${rank.color} drop-shadow-sm py-1`}>
                          {t(rank.name).toUpperCase()}
                        </h2>
                        {/* Interactive under-glow */}
                        <div className={`absolute -bottom-px left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-${rank.textColor.replace('text-', '')} to-transparent opacity-50 group-hover/rank-chip:w-full transition-all duration-700`} />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                      >
                        <RankLogo rank={rank} />
                      </motion.div>
                    </div>

                    {/* Milestone Tree */}
                    <div className="space-y-48 relative">
                      {rank.milestones.map((milestone, idx) => {
                        const isCompleted = stats.completedMilestones.includes(milestone.id);
                        const isLocked = stats.level < milestone.minLevel;
                        const side = idx % 2 === 0 ? "left" : "right";

                        return (
                          <div key={milestone.id} className={`flex flex-col md:flex-row items-center w-full gap-16 ${side === 'left' ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                            {/* Roadmap Node (The interactive point) */}
                            <div className="w-full md:w-1/2 flex justify-center relative">
                              <motion.div
                                initial={{ opacity: 0, scale: 0.4 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true, margin: "-50px" }}
                                className="relative z-20"
                              >
                                <button
                                  onClick={() => setSelectedMilestone(milestone.id === selectedMilestone ? null : milestone.id)}
                                  className={`
                                        w-28 h-28 md:w-36 md:h-36 rounded-[2.5rem] flex items-center justify-center transition-all duration-700 relative overflow-hidden group
                                        ${isCompleted
                                      ? `bg-gradient-to-br ${rank.color} shadow-[0_30px_60px_-12px_rgba(0,0,0,0.6)] ring-4 ring-white/20`
                                      : isLocked
                                        ? "bg-white/5 border-2 border-white/10 opacity-40 grayscale-[0.8] cursor-not-allowed"
                                        : milestone.type === 'boss'
                                          ? `bg-red-950 border-4 border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)] hover:shadow-[0_0_80px_rgba(239,68,68,0.6)] animate-pulse`
                                          : `bg-[#111] border-4 border-primary shadow-[0_0_50px_rgba(var(--primary),0.2)] hover:shadow-[0_0_70px_rgba(var(--primary),0.4)]`
                                    }
                                        hover:scale-110 active:scale-95
                                    `}
                                >
                                  {isCompleted ? (
                                    <CheckCircle2 className="w-14 h-14 text-white drop-shadow-2xl" />
                                  ) : isLocked ? (
                                    <Lock className="w-12 h-12 text-white/30" />
                                  ) : (
                                    <div className="relative">
                                      {milestone.type === 'boss'
                                        ? <Swords className="w-14 h-14 text-red-500 animate-bounce-slow" />
                                        : milestone.type === 'challenge'
                                          ? <Trophy className="w-14 h-14 text-primary animate-bounce-slow" />
                                          : <Play className="w-14 h-14 text-primary fill-primary group-hover:drop-shadow-[0_0_15px_rgba(var(--primary),0.6)] transition-all" />
                                      }
                                    </div>
                                  )}

                                  {/* High-end Reflection Effect */}
                                  <div className="absolute -top-[100%] left-[-100%] w-[300%] h-[300%] bg-gradient-to-br from-white/20 via-transparent to-transparent rotate-[35deg] pointer-events-none group-hover:translate-x-1/2 group-hover:translate-y-1/2 transition-transform duration-1000" />
                                </button>

                                {/* Floating Reward Text */}
                                {!isCompleted && !isLocked && (
                                  <motion.div
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ repeat: Infinity, duration: 3 }}
                                    className="absolute -top-4 -right-4 bg-yellow-500 text-black font-black text-[9px] px-2 py-1 rounded-md shadow-xl z-30"
                                  >
                                    +{milestone.stars} ⭐
                                  </motion.div>
                                )}

                                {/* Animated background glow for active node */}
                                {!isCompleted && !isLocked && (
                                  <div className="absolute inset-0 -z-10">
                                    <div className={`absolute inset-0 ${milestone.type === 'boss' ? 'bg-red-500/40' : 'bg-primary/40'} blur-[40px] rounded-full animate-pulse`} />
                                    <div className={`absolute inset-0 border-2 ${milestone.type === 'boss' ? 'border-red-500/50' : 'border-primary/50'} rounded-[2.5rem] animate-ping opacity-20`} />
                                  </div>
                                )}
                              </motion.div>

                              {/* Path Link Connector (Glowy line to center) */}
                              <div className={`hidden md:block absolute top-1/2 -translate-y-1/2 w-48 h-1 -z-10 ${side === 'left' ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'} from-primary/40 to-transparent shadow-[0_0_10px_rgba(var(--primary),0.2)]`} />
                            </div>

                            {/* Milestone Card */}
                            <div className={`w-full md:w-1/2 ${side === 'left' ? 'text-center md:text-right' : 'text-center md:text-left'}`}>
                              <motion.div
                                initial={{ opacity: 0, x: side === 'left' ? 40 : -40 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                className={`
                                    p-10 rounded-[3rem] border backdrop-blur-3xl transition-all duration-700 relative overflow-hidden group
                                    ${selectedMilestone === milestone.id
                                    ? milestone.type === 'boss'
                                        ? "bg-red-950/40 border-red-500/50 shadow-[0_40px_80px_-20px_rgba(239,68,68,0.3)] ring-1 ring-red-500/30 scale-[1.03]"
                                        : "bg-white/10 border-primary/50 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-primary/20 scale-[1.03]"
                                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.05] hover:border-white/20"
                                  }
                                `}
                              >
                                {/* Decorative Gradient Blobs */}
                                <div className={`absolute top-0 ${side === 'left' ? 'right-0' : 'left-0'} w-32 h-32 bg-primary/10 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />

                                <div className={`flex items-center gap-4 mb-6 ${side === 'left' ? 'justify-center md:justify-end' : 'justify-center md:justify-start'}`}>
                                  {milestone.type === 'boss' && (
                                    <Badge className="bg-red-600/30 text-rose-400 border border-red-500/50 font-black uppercase text-[10px] tracking-[0.2em] px-4 py-1.5 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse">
                                      ⚔️ BOSS BATTLE
                                    </Badge>
                                  )}
                                  {milestone.type === 'challenge' && (
                                    <Badge className="bg-rose-500/30 text-rose-400 border border-rose-500/30 font-black uppercase text-[9px] tracking-[0.15em] px-3 py-1">
                                      {t("roadmap.hardChallenge")}
                                    </Badge>
                                  )}
                                  <h4 className="text-3xl font-black tracking-tight text-white/90">{t(milestone.name)}</h4>
                                </div>

                                <p className="text-white/50 mb-8 line-clamp-2 text-sm leading-relaxed font-medium italic">
                                  {t(milestone.description)}
                                </p>

                                <div className={`flex items-center gap-7 mb-10 ${side === 'left' ? 'justify-center md:justify-end' : 'justify-center md:justify-start'}`}>
                                  <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                    </div>
                                    <span className="font-black text-2xl text-white/90">{milestone.stars.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                                      <Zap className="w-5 h-5 text-orange-500 fill-orange-500" />
                                    </div>
                                    <span className="font-black text-2xl text-white/90">{milestone.xp.toLocaleString()} <span className="text-xs text-white/40 ml-1">XP</span></span>
                                  </div>
                                  <div className="hidden sm:flex items-center gap-2 opacity-60">
                                    <Music className="w-4 h-4 text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white/60">
                                      {milestone.subTasks.length} {t("roadmap.subTasks")}
                                    </span>
                                  </div>
                                </div>

                                <AnimatePresence>
                                  {selectedMilestone === milestone.id && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="overflow-hidden border-t border-white/10 pt-8 mt-8"
                                    >
                                      <div className="space-y-4 mb-10">
                                        {milestone.subTasks.map((task, stidx) => (
                                          <div key={stidx} className={`flex items-center gap-4 ${side === 'left' ? 'justify-end' : 'justify-start'} group/task`}>
                                            <span className="text-sm font-bold text-white/70 group-hover/task:text-white transition-colors">
                                              {t(task.title)}
                                            </span>
                                            <div className={`p-1.5 rounded-full shadow-lg ${isCompleted ? 'bg-emerald-500/20 border border-emerald-500/40' : 'bg-white/5 border border-white/10'}`}>
                                              {isCompleted
                                                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                                : <div className="w-4 h-4" />
                                              }
                                            </div>
                                          </div>
                                        ))}
                                      </div>

                                      <div className={`flex flex-wrap gap-4 ${side === 'left' ? 'justify-end' : 'justify-start'}`}>
                                        {!isCompleted && !isLocked && (
                                          <Link href={milestone.link}>
                                            <Button className={`rounded-2xl px-8 h-14 bg-gradient-to-r ${rank.color} hover:brightness-125 font-black text-[11px] tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95`}>
                                              {t("roadmap.playChallenge")} <Play className="w-4 h-4 ml-3 fill-current" />
                                            </Button>
                                          </Link>
                                        )}
                                        {!isCompleted && !isLocked && (
                                          <Button
                                            variant="outline"
                                            className="rounded-2xl px-8 h-14 border-white/20 bg-white/5 hover:bg-white/10 font-black text-[11px] tracking-widest backdrop-blur-md transition-all hover:scale-105"
                                            onClick={() => claimMilestone(milestone.id, milestone.stars, milestone.xp)}
                                          >
                                            {t("roadmap.claimReward")}
                                          </Button>
                                        )}
                                        {isCompleted && (
                                          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-8 py-4 rounded-[2rem] flex items-center gap-3 font-black text-[11px] tracking-widest uppercase">
                                            {t("status.completed")} <CheckCircle2 className="w-5 h-5" />
                                          </div>
                                        )}
                                        {isLocked && (
                                          <p className="flex items-center gap-3 text-sm font-black text-rose-500 uppercase tracking-[0.2em] bg-rose-500/10 px-6 py-3 rounded-2xl border border-rose-500/20">
                                            <Lock className="w-4 h-4" /> {t("roadmap.lockedMsg").replace("{level}", milestone.minLevel.toString())}
                                          </p>
                                        )}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>

                                {!selectedMilestone && !isLocked && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="mt-2 text-primary hover:text-primary/100 hover:bg-primary/5 group font-black uppercase text-[10px] tracking-widest"
                                    onClick={() => setSelectedMilestone(milestone.id)}
                                  >
                                    {t("roadmap.viewDetails")} <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
                                  </Button>
                                )}
                              </motion.div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* The Ultimate Trophy */}
              <div className="flex justify-center mt-80 pb-40">
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 3 }}
                  className="relative text-center group"
                >
                  <div className="absolute inset-0 bg-rose-500/20 blur-[120px] rounded-full group-hover:bg-rose-500/30 transition-colors" />
                  <div className="relative z-10 w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-to-br from-rose-500 via-rose-600 to-red-900 p-1.5 shadow-[0_50px_100px_-20px_rgba(225,29,72,0.5)]">
                    <div className="w-full h-full rounded-full bg-[#0a0a0a] flex flex-col items-center justify-center border-4 border-white/10 overflow-hidden relative">
                      <div className="absolute inset-0 bg-rose-500/5 animate-pulse" />
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />

                      <Crown className="w-32 h-32 md:w-44 md:h-44 text-rose-500 mb-4 drop-shadow-[0_0_30px_rgba(225,29,72,0.6)] transform group-hover:scale-110 transition-transform duration-700" />
                      <div className="bg-rose-600 text-[11px] font-black px-6 py-2 rounded-full text-white uppercase tracking-[0.3em] shadow-[0_10px_20px_rgba(0,0,0,0.4)] border border-white/20">
                        {t("roadmap.deity")}
                      </div>
                    </div>
                  </div>
                  {/* Floating particles (conceptual, could add actual particles) */}
                  <motion.div
                    animate={{ y: [-10, 10, -10], x: [-5, 5, -5] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="absolute -top-10 -left-10 w-4 h-4 bg-primary rounded-full blur-sm opacity-50"
                  />
                  <motion.div
                    animate={{ y: [10, -10, 10], x: [5, -5, 5] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="absolute bottom-0 -right-10 w-6 h-6 bg-rose-500 rounded-full blur-md opacity-40"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Progress Bar (Modernized) */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] px-8 py-5 flex items-center gap-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] pointer-events-auto"
        >
          <div className="flex-1">
            <div className="flex justify-between items-end mb-2">
              <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{t("roadmap.overallProgress")}</span>
              <span className="text-sm font-black text-primary">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-blue-600 to-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]"
              />
            </div>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{t("nav.milestones")}</span>
            <span className="text-xl font-black text-white/90">{completedCount}/{totalMilestones}</span>
          </div>
        </motion.div>
      </div>

      <div className="fixed bottom-10 right-10 z-50">
        <Button
          className="rounded-2xl h-16 w-16 shadow-2xl bg-primary hover:bg-primary/90 p-0 shadow-[0_0_30px_rgba(var(--primary),0.3)] transition-all hover:scale-110 active:scale-95"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ChevronRight className="h-8 w-8 -rotate-90" />
        </Button>
      </div>
    </div>
  );
}
