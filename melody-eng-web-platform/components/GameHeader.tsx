import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Zap, ArrowLeft, Lightbulb, FastForward, Type, Shield, Music, Star, Clock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

interface GameHeaderProps {
    score: number;
    gapsTotal: number;
    gapsFilled: number;
    comboMultiplier: number;
    comboBarProgress: number;
    timerProgress: number;
    correctCount: number;
    wrongCount: number;
}

export function GameHeader({
    score,
    gapsTotal,
    gapsFilled,
    comboMultiplier,
    comboBarProgress,
    timerProgress,
    correctCount,
    wrongCount,
}: GameHeaderProps) {
    const { t } = useLanguage();

    const getComboColor = () => {
        if (comboMultiplier >= 5) return "from-purple-500 via-pink-500 to-rose-500";
        if (comboMultiplier >= 3) return "from-orange-500 via-amber-500 to-yellow-500";
        if (comboMultiplier >= 2) return "from-cyan-500 via-blue-500 to-indigo-500";
        return "from-emerald-500 to-cyan-500";
    };

    const getComboGlow = () => {
        if (comboMultiplier >= 5) return "shadow-purple-500/50";
        if (comboMultiplier >= 3) return "shadow-orange-500/50";
        if (comboMultiplier >= 2) return "shadow-blue-500/50";
        return "shadow-emerald-500/30";
    };

    return (
        <div className="relative z-50 bg-slate-950/90 backdrop-blur-2xl border-b border-white/10 shadow-2xl">
            <div className="container mx-auto px-4 py-2">
                {/* Row 1: Logo & Score */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-4">
                        <Link href="/browse">
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-white/10 text-white/70">
                                <ArrowLeft className="h-6 w-6" />
                            </Button>
                        </Link>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Stats Summary */}
                        <div className="hidden md:flex items-center gap-3 bg-white/5 p-1 rounded-xl border border-white/10">
                            <div className="flex flex-col items-center px-4 border-r border-white/10">
                                <span className="text-[8px] font-bold text-emerald-400/80 uppercase tracking-widest">Correct</span>
                                <span className="text-xl font-black text-white leading-none">{correctCount}</span>
                            </div>
                            <div className="flex flex-col items-center px-4 border-r border-white/10">
                                <span className="text-[8px] font-bold text-rose-400/80 uppercase tracking-widest">Wrong</span>
                                <span className="text-xl font-black text-white leading-none">{wrongCount}</span>
                            </div>
                            <div className="flex flex-col items-center px-4">
                                <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest">Progress</span>
                                <span className="text-xl font-black text-white leading-none">{gapsFilled}<span className="text-white/20 mx-0.5">/</span>{gapsTotal}</span>
                            </div>
                        </div>

                        {/* Large Score */}
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-[0.2em] mb-1">Total Score</span>
                            <div className="flex items-center gap-3">
                                <Trophy className="h-6 w-6 text-amber-400" />
                                <div
                                    className="font-mono text-3xl font-black text-white tracking-widest leading-none drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]"
                                    suppressHydrationWarning
                                >
                                    {score.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Row 2: Combo Bar */}
                <div className="relative mb-1 flex items-center gap-4">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={comboMultiplier}
                            initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            className={`flex flex-col items-center justify-center min-w-[70px] h-[70px] rounded-2xl border-2 shadow-[0_0_20px_rgba(0,0,0,0.5)] ${comboMultiplier >= 5 ? 'bg-gradient-to-br from-purple-600 to-rose-600 border-purple-400' :
                                comboMultiplier >= 3 ? 'bg-gradient-to-br from-orange-600 to-amber-600 border-orange-400' :
                                    comboMultiplier >= 2 ? 'bg-gradient-to-br from-cyan-600 to-blue-600 border-cyan-400' :
                                        'bg-slate-800 border-slate-700'
                                }`}
                            suppressHydrationWarning
                        >
                            <span className="text-[10px] font-black text-white/70 uppercase leading-none">Combo</span>
                            <span className="text-3xl font-black text-white leading-none">{comboMultiplier}X</span>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex-1 space-y-2">
                        <div className="relative h-10 w-full bg-black/40 rounded-2xl p-1 border border-white/10 overflow-hidden shadow-inner group">
                            <div className="absolute inset-0 bg-white/5 backdrop-blur-sm pointer-events-none" />
                            <motion.div
                                className={`absolute inset-y-1 left-1 rounded-xl bg-gradient-to-r shadow-[0_0_20px_rgba(0,0,0,0.3)] ${getComboColor()}`}
                                initial={{ width: 0 }}
                                animate={{ width: `calc(${comboBarProgress}% - 8px)` }}
                                transition={{ type: "spring", stiffness: 50 }}
                            >
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-1/2"
                                    animate={{ left: ['-100%', '200%'] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                />
                            </motion.div>
                            <div className="absolute inset-0 opacity-10 pointer-events-none"
                                style={{ backgroundImage: 'linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '10% 100%' }} />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className={`text-xs font-black uppercase tracking-[0.3em] transition-all duration-500 whitespace-nowrap ${comboMultiplier >= 5 ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'text-white/40'
                                    }`}>
                                    {comboMultiplier >= 5 ? '🔥🔥🔥 SUPER SONIC COMBO 🔥🔥🔥' :
                                        comboMultiplier >= 3 ? '⚡ SPEED DEMON ⚡' :
                                            comboMultiplier >= 2 ? '🎵 STAY IN TUNE 🎵' :
                                                'Fill gaps to increase combo'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Zap className={`h-4 w-4 ${timerProgress < 30 ? 'text-rose-500 animate-pulse' : 'text-cyan-400'}`} />
                            <div className="flex-1 h-3 bg-black/50 rounded-full border border-white/5 overflow-hidden">
                                <motion.div
                                    className={`h-full rounded-full bg-gradient-to-r ${timerProgress > 50 ? 'from-cyan-500 to-blue-500' :
                                        timerProgress > 25 ? 'from-amber-500 to-orange-500' :
                                            'from-rose-500 to-red-600'
                                        }`}
                                    animate={{
                                        width: `${timerProgress}%`,
                                        boxShadow: timerProgress < 30 ? "0 0 15px rgba(244, 63, 94, 0.5)" : "none"
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </div>
    );
}
