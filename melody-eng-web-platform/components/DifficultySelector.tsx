"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Zap, Target, Flame } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";

interface DifficultySelectorProps {
    onSelect: (difficulty: Difficulty) => void;
    onBack: () => void;
}

const difficulties = [
    {
        id: "beginner" as Difficulty,
        titleKey: "difficulty.easy",
        subtitleKey: "difficulty.beginnerMsg",
        icon: Target,
        color: "from-emerald-500 to-green-500",
        borderColor: "border-emerald-500/30",
        textColor: "text-emerald-400",
        bgColor: "bg-emerald-500/10",
        stats: {
            blanks: "10-15%",
            timePerBlank: "12s",
            comboThreshold: ">5s",
        },
    },
    {
        id: "intermediate" as Difficulty,
        titleKey: "difficulty.medium",
        subtitleKey: "difficulty.intermediateMsg",
        icon: Zap,
        color: "from-amber-500 to-orange-500",
        borderColor: "border-amber-500/30",
        textColor: "text-amber-400",
        bgColor: "bg-amber-500/10",
        stats: {
            blanks: "20-30%",
            timePerBlank: "8s",
            comboThreshold: ">4s",
        },
    },
    {
        id: "advanced" as Difficulty,
        titleKey: "difficulty.hard",
        subtitleKey: "difficulty.advancedMsg",
        icon: Flame,
        color: "from-orange-500 to-red-500",
        borderColor: "border-orange-500/30",
        textColor: "text-orange-400",
        bgColor: "bg-orange-500/10",
        stats: {
            blanks: "35-50%",
            timePerBlank: "5s",
            comboThreshold: ">3s",
        },
    },
    {
        id: "expert" as Difficulty,
        titleKey: "difficulty.expert",
        subtitleKey: "difficulty.expertMsg",
        icon: Flame,
        color: "from-red-500 to-red-600",
        borderColor: "border-red-500/30",
        textColor: "text-red-400",
        bgColor: "bg-red-500/10",
        stats: {
            blanks: "60%+",
            timePerBlank: "3s",
            comboThreshold: ">2s",
        },
    },
];

export function DifficultySelector({ onSelect, onBack }: DifficultySelectorProps) {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-5xl"
            >
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-foreground mb-3">
                        {t('difficulty.select')}
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        {t('difficulty.subtitle')}
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {difficulties.map((diff, index) => {
                        const Icon = diff.icon;
                        return (
                            <motion.div
                                key={diff.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card
                                    className={`relative overflow-hidden border-2 ${diff.borderColor} cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2`}
                                    onClick={() => onSelect(diff.id)}
                                >
                                    {/* Gradient Background */}
                                    <div
                                        className={`absolute inset-0 bg-gradient-to-br ${diff.color} opacity-10`}
                                    />

                                    <div className="relative p-5 flex flex-col space-y-4">
                                        {/* Icon & Title */}
                                        <div className="flex items-center justify-between">
                                            <div
                                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${diff.color} flex items-center justify-center`}
                                            >
                                                <Icon className="h-6 w-6 text-white" />
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className={`text-xl font-bold ${diff.textColor}`}>
                                                {t(diff.titleKey)}
                                            </h3>
                                            <p className="text-xs text-muted-foreground">
                                                {t(diff.subtitleKey)}
                                            </p>
                                        </div>

                                        {/* Stats */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground">{t('difficulty.blanks')}:</span>
                                                <Badge variant="outline" className={diff.bgColor}>
                                                    {diff.stats.blanks}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {t('difficulty.time')}:
                                                </span>
                                                <Badge variant="outline" className={diff.bgColor}>
                                                    {diff.stats.timePerBlank}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground">{t('difficulty.combo')}:</span>
                                                <Badge variant="outline" className={diff.bgColor}>
                                                    {diff.stats.comboThreshold}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="mt-8 text-center">
                    <Button variant="outline" onClick={onBack}>
                        ← {t('difficulty.back')}
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}
