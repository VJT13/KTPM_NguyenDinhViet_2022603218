"use client";

import { motion } from "framer-motion";
import { Music, Headphones, Mic, BookOpen, ChevronRight, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export type GameMode = "listen" | "fill" | "shadow" | "analysis";

interface ModeSelectionProps {
    onSelect: (mode: GameMode) => void;
}

export function ModeSelectionScreen({ onSelect }: ModeSelectionProps) {
    const { t } = useLanguage();

    const modes = [
        {
            id: "listen" as GameMode,
            titleKey: "mode.listen",
            descriptionKey: "mode.listenDesc",
            icon: Headphones,
            color: "from-blue-500 to-cyan-500",
            disabled: false,
        },
        {
            id: "fill" as GameMode,
            titleKey: "mode.fill",
            descriptionKey: "mode.fillDesc",
            icon: Music,
            color: "from-primary to-emerald-500",
            disabled: false,
        },
        {
            id: "shadow" as GameMode,
            titleKey: "mode.shadow",
            descriptionKey: "mode.shadowDesc",
            icon: Mic,
            color: "from-purple-500 to-pink-500",
            disabled: false,
        },
        {
            id: "analysis" as GameMode,
            titleKey: "mode.analysis",
            descriptionKey: "mode.analysisDesc",
            icon: BookOpen,
            color: "from-amber-500 to-orange-500",
            disabled: false,
        },
    ];

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-4xl"
            >
                {/* Back Button */}
                <Link href="/browse">
                    <Button variant="ghost" className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        {t('mode.back')}
                    </Button>
                </Link>

                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-foreground mb-3">
                        {t('mode.selectMode')}
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        {t('mode.subtitle')}
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {modes.map((mode, index) => {
                        const Icon = mode.icon;
                        return (
                            <motion.div
                                key={mode.id}
                                className="h-full"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card
                                    className={`relative h-full flex flex-col overflow-hidden border-2 transition-all duration-300 ${mode.disabled
                                        ? "opacity-50 cursor-not-allowed border-border"
                                        : "cursor-pointer hover:border-primary/50 hover:shadow-xl hover:shadow-primary/20 border-border"
                                        }`}
                                    onClick={() => !mode.disabled && onSelect(mode.id)}
                                >
                                    {/* Gradient Background */}
                                    <div
                                        className={`absolute inset-0 bg-gradient-to-br ${mode.color} opacity-10 pointer-events-none`}
                                    />

                                    <div className="relative p-6 flex flex-col flex-1 items-center text-center space-y-4">
                                        {/* Icon */}
                                        <div
                                            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mode.color} flex items-center justify-center`}
                                        >
                                            <Icon className="h-8 w-8 text-white" />
                                        </div>

                                        {/* Title */}
                                        <h3 className="text-xl font-bold text-foreground">
                                            {t(mode.titleKey)}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-sm text-muted-foreground flex-1">
                                            {t(mode.descriptionKey)}
                                        </p>

                                        {/* Button */}
                                        <div className="w-full mt-auto pt-4">
                                            {!mode.disabled && (
                                                <Button
                                                    className="w-full group"
                                                    variant="outline"
                                                >
                                                    {t('mode.select')}
                                                    <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                                </Button>
                                            )}

                                            {mode.disabled && (
                                                <div className="text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
                                                    {t('mode.comingSoon')}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        </div>
    );
}
