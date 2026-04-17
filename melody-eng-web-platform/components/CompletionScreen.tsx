"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, RefreshCw, Home, Zap, Target, XCircle } from "lucide-react";
import confetti from "canvas-confetti";

interface CompletionScreenProps {
    score: number;
    accuracy: number;
    maxCombo: number;
    correctCount: number;
    wrongCount: number;
    totalBlanks: number;
    songTitle: string;
    artist: string;
    isNewRecord: boolean;
    onReplay: () => void;
    onBack: () => void;
}

export function CompletionScreen({
    score,
    accuracy,
    maxCombo,
    correctCount,
    wrongCount,
    totalBlanks,
    songTitle,
    artist,
    isNewRecord,
    onReplay,
    onBack,
}: CompletionScreenProps) {

    // Trigger confetti if perfect or near perfect (accuracy >= 90%)
    const isSuccess = accuracy >= 90;

    // Trigger confetti if at least 1 star
    React.useEffect(() => {
        if (isSuccess) {
            const duration = 3000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({
                    particleCount: 2,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#ec4899', '#8b5cf6', '#3b82f6'] // Pink, Purple, Blue
                });
                confetti({
                    particleCount: 2,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#ec4899', '#8b5cf6', '#3b82f6']
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            };
            frame();
        }
    }, [isSuccess]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-500">
            <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: "spring", duration: 0.6 }}
                className="w-full max-w-lg"
            >
                <Card className="relative overflow-hidden border-2 border-primary/20 bg-card/95 shadow-2xl backdrop-blur-xl">
                    {/* Background Glow */}
                    <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

                    <div className="relative p-8 text-center space-y-6">

                        {/* Header */}
                        <div className="space-y-2">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring" }}
                                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400/20 to-orange-500/20 border-2 border-yellow-500/50 mb-2 shadow-lg shadow-yellow-500/20"
                            >
                                <Trophy className="w-10 h-10 text-yellow-500" />
                            </motion.div>
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
                                {wrongCount === 0 ? "Perfect!" : accuracy >= 80 ? "Great Job!" : "Completed!"}
                            </h2>
                            <p className="text-muted-foreground">
                                {songTitle} <span className="text-primary/50">•</span> {artist}
                            </p>
                        </div>


                        {/* Main Score */}
                        <div className="relative py-4">
                            <div className="text-sm text-muted-foreground uppercase tracking-widest font-semibold mb-1">Final Score</div>
                            <div className="text-5xl font-black text-foreground tracking-tight">
                                {score.toLocaleString()}
                            </div>
                            {isNewRecord && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute -right-4 top-0 rotate-12 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border border-white/20"
                                >
                                    NEW RECORD!
                                </motion.div>
                            )}
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-secondary/30 rounded-xl p-3 border border-border/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    <Target className="w-4 h-4 text-emerald-500" /> Accuracy
                                </div>
                                <div className="text-xl font-bold">{accuracy}%</div>
                            </div>
                            <div className="bg-secondary/30 rounded-xl p-3 border border-border/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    <Zap className="w-4 h-4 text-yellow-500" /> Max Combo
                                </div>
                                <div className="text-xl font-bold">{maxCombo}x</div>
                            </div>
                            <div className="bg-secondary/30 rounded-xl p-3 border border-border/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    <Trophy className="w-4 h-4 text-blue-500" /> Correct
                                </div>
                                <div className="text-xl font-bold">{correctCount}/{totalBlanks}</div>
                            </div>
                            <div className="bg-secondary/30 rounded-xl p-3 border border-border/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    <XCircle className="w-4 h-4 text-red-500" /> Mistakes
                                </div>
                                <div className="text-xl font-bold text-red-500">{wrongCount}</div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col gap-3 pt-4">
                            <Button onClick={onReplay} variant="outline" size="lg" className="w-full gap-2 hover:bg-primary/10 hover:text-primary transition-colors">
                                <RefreshCw className="w-4 h-4" /> Play Again
                            </Button>
                            <Button onClick={onBack} size="lg" className="w-full gap-2 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity">
                                <Home className="w-4 h-4" /> Back to Browse
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
