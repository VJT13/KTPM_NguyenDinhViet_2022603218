"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Mic,
    Play,
    Pause,
    RotateCcw,
    Home,
    Volume2,
    VolumeX,
    CheckCircle2,
    ThumbsUp,
    RefreshCw,
    Star,
    Zap,
    ArrowLeft,
    Loader2,
    Volume1,
    Lightbulb,
    Square,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { type Song, type Lyric } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";
import Link from "next/link";
import { calculateSimilarity, calculatePhraseSimilarity, cleanForPronunciation, getWordAlignment, fetchPhonetics } from "@/lib/stringUtils";

export type SelfRating = "perfect" | "close" | "practice";
type ShadowDifficulty = "beginner" | "intermediate" | "advanced" | "expert";

interface ShadowLine extends Lyric {
    lineIndex: number;
    endTime: number;
    isBlank: boolean; // Whether lyrics are hidden (user must sing)
}

interface ShadowResult {
    lineIndex: number;
    rating: SelfRating;
    text: string;
    transcript?: string; // What the user actually said
}

interface ShadowSingingModeProps {
    song: Song;
    difficulty: ShadowDifficulty;
    player: any;
}

const SHADOW_SETTINGS = {
    beginner: { blankPercentage: 0.15, showLyrics: true, label: "Beginner", thresholdPerfect: 0.7, thresholdClose: 0.4 },
    intermediate: { blankPercentage: 0.40, showLyrics: false, label: "Intermediate", thresholdPerfect: 0.8, thresholdClose: 0.5 },
    advanced: { blankPercentage: 0.60, showLyrics: false, label: "Advanced", thresholdPerfect: 0.9, thresholdClose: 0.6 },
    expert: { blankPercentage: 0.85, showLyrics: false, label: "Expert", thresholdPerfect: 0.95, thresholdClose: 0.7 },
};

const RATING_CONFIG = {
    perfect: { stars: 80, xp: 15, label: "Perfect!", color: "text-green-400", bg: "bg-green-500/20", icon: CheckCircle2 },
    close: { stars: 40, xp: 10, label: "Close", color: "text-yellow-400", bg: "bg-yellow-500/20", icon: ThumbsUp },
    practice: { stars: 10, xp: 5, label: "Practice", color: "text-orange-400", bg: "bg-orange-500/20", icon: RefreshCw },
};

// Types for Web Speech API
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

export function ShadowSingingMode({ song, difficulty, player }: ShadowSingingModeProps) {
    const router = useRouter();
    const { t } = useLanguage();
    const { addXP, addStars, completeSong: completeSongStats } = useUser();

    // Player
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    // Game state
    const [shadowLines, setShadowLines] = useState<ShadowLine[]>([]);
    const [currentLineIndex, setCurrentLineIndex] = useState(-1);
    const [results, setResults] = useState<ShadowResult[]>([]);
    const [isCompleted, setIsCompleted] = useState(false);
    const [totalBlankLines, setTotalBlankLines] = useState(0);
    const [dur, setDur] = useState(0);

    // Voice Recognition State
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [isWaitingForSpeech, setIsWaitingForSpeech] = useState(false);
    const [ratingLineIndex, setRatingLineIndex] = useState(-1);
    const [micError, setMicError] = useState<string | null>(null);
    const [recognitionSupported, setRecognitionSupported] = useState(true);
    const recognitionRef = useRef<any>(null);

    // Review & Hint States
    const [reviewResult, setReviewResult] = useState<ShadowResult | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [currentPhonetics, setCurrentPhonetics] = useState<string>("");

    // Volume
    const [isMuted, setIsMuted] = useState(false);

    // Refs for stale closures in Web Speech API callbacks
    const shadowLinesRef = useRef<ShadowLine[]>([]);
    const ratingLineIndexRef = useRef<number>(-1);
    const difficultyRef = useRef<ShadowDifficulty>(difficulty);
    const resultsRef = useRef<ShadowResult[]>([]);
    const lyricsRef = useRef<HTMLDivElement>(null);

    // Sync state to refs for use in voice callbacks
    useEffect(() => { shadowLinesRef.current = shadowLines; }, [shadowLines]);
    useEffect(() => { ratingLineIndexRef.current = ratingLineIndex; }, [ratingLineIndex]);
    useEffect(() => { difficultyRef.current = difficulty; }, [difficulty]);
    useEffect(() => { resultsRef.current = results; }, [results]);

    // Sync with parent player
    useEffect(() => {
        if (!player || !song) return;
        const iv = setInterval(() => {
            try {
                const t = player.getCurrentTime?.();
                const d = player.getDuration?.();
                const st = player.getPlayerState?.();
                if (t !== undefined) setCurrentTime(t);
                if (d !== undefined && d > 0) setDur(d);
                setIsPlaying(st === 1);
            } catch { }
        }, 200);
        return () => clearInterval(iv);
    }, [player, song]);

    // Initialize Web Speech API
    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = true;
                const localeMap: Record<string, string> = { en: "en-US", ko: "ko-KR", ja: "ja-JP", zh: "zh-CN" };
                recognition.lang = localeMap[song?.language || "en"] || "en-US";

                recognition.onstart = () => {
                    setIsListening(true);
                    setMicError(null);
                };

                recognition.onresult = (event: any) => {
                    let interimTranscript = "";
                    let finalTranscript = "";

                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        } else {
                            interimTranscript += event.results[i][0].transcript;
                        }
                    }

                    if (finalTranscript) {
                        setTranscript(finalTranscript);
                        processVoiceResult(finalTranscript);
                    } else if (interimTranscript) {
                        setTranscript(interimTranscript);
                    }
                };

                recognition.onerror = (event: any) => {
                    // Ignore 'no-speech' and 'aborted' as they are common lifecycle events, not real errors
                    if (event.error !== 'no-speech' && event.error !== 'aborted') {
                        console.error("Speech recognition error:", event.error);
                    }
                    
                    setIsListening(false);
                    
                    if (event.error === 'not-allowed') {
                        setMicError("Microphone access denied. Please allow mic or use fallback buttons below.");
                    } else if (event.error === 'no-speech') {
                        setMicError("No speech detected. Please speak louder.");
                    } else if (event.error === 'aborted') {
                        // Silent - common when stopping manually
                        setMicError(null);
                    } else {
                        setMicError(`Mic error: ${event.error}`);
                    }
                };

                recognition.onend = () => {
                    setIsListening(false);
                };

                recognitionRef.current = recognition;
            } else {
                setRecognitionSupported(false);
                setMicError("Browser does not support voice recognition. Please use fallback buttons.");
            }
        }
        return () => {
            if (recognitionRef.current) {
                try { recognitionRef.current.abort(); } catch (e) { }
            }
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    // Generate shadow lines
    useEffect(() => {
        if (!song) return;

        const settings = SHADOW_SETTINGS[difficulty];
        const lines: ShadowLine[] = song.lyrics.map((line, i) => {
            const nextLine = song.lyrics[i + 1];
            // Give a bit of buffer at the end of the line
            const endTime = nextLine ? nextLine.time - 0.2 : song.duration;
            // Skip first line (intro), apply blank percentage to rest
            const isBlank = i > 0 && Math.random() < settings.blankPercentage;

            return {
                lineIndex: i,
                text: line.text,
                time: line.time,
                endTime: Math.max(line.time + 1, endTime), // Ensure min duration
                isBlank,
            };
        });

        setShadowLines(lines);
        setTotalBlankLines(lines.filter(l => l.isBlank).length);
    }, [song, difficulty]);

    // Track current line 
    useEffect(() => {
        if (!player || !shadowLines.length || isWaitingForSpeech || reviewResult) return;

        const line = shadowLines.find(
            (l, i) => currentTime >= l.time && (i === shadowLines.length - 1 || currentTime < shadowLines[i + 1]?.time)
        );

        if (line) {
            setCurrentLineIndex(line.lineIndex);
        }
    }, [currentTime, shadowLines, player, isWaitingForSpeech, reviewResult]);

    // Auto-pause at end of blank line for Voice Recognition
    useEffect(() => {
        if (!player || !isPlaying || isWaitingForSpeech || reviewResult || !shadowLines.length) return;

        const currentLine = shadowLines.find(
            (l, i) => currentTime >= l.time && (i === shadowLines.length - 1 || currentTime < shadowLines[i + 1]?.time)
        );

        if (!currentLine || !currentLine.isBlank) return;

        // Check if we've already rated this line
        const alreadyRated = results.some(r => r.lineIndex === currentLine.lineIndex);
        if (alreadyRated) return;

        // Pause at end of blank line
        if (currentTime >= currentLine.endTime) {
            player.pauseVideo();
            setIsWaitingForSpeech(true);
            setRatingLineIndex(currentLine.lineIndex);
            setTranscript("");
            setShowHint(false); // Reset hint state for the new line
            setCurrentPhonetics(""); // Reset phonetics

            // Pre-fetch phonetics for this line
            fetchPhonetics(currentLine.text, song?.language || 'en').then(ipa => setCurrentPhonetics(ipa));

            // Auto start listening
            startListening();
        }
    }, [currentTime, shadowLines, player, isPlaying, results, isWaitingForSpeech, reviewResult]);

    // Auto-scroll lyrics
    useEffect(() => {
        if (lyricsRef.current && currentLineIndex >= 0) {
            const lineEl = lyricsRef.current.querySelector(`[data-line="${currentLineIndex}"]`);
            if (lineEl) {
                lineEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }
    }, [currentLineIndex]);

    // Check completion
    useEffect(() => {
        if (totalBlankLines > 0 && results.length >= totalBlankLines && !isCompleted && !isWaitingForSpeech && !reviewResult) {
            
            // Calculate accuracy: Perfect = 100%, Close = 50%, Practice = 0%
            const perfectCount = results.filter(r => r.rating === "perfect").length;
            const closeCount = results.filter(r => r.rating === "close").length;
            const accuracy = Math.round(((perfectCount + (closeCount * 0.5)) / totalBlankLines) * 100);
            
            // Calculate total stars for score persistence
            const totalStarsEarned = results.reduce((sum, r) => sum + RATING_CONFIG[r.rating].stars, 0);

            if (song) {
                completeSongStats(song._id, totalStarsEarned, accuracy);
            }

            // Give a slight delay before showing completion screen
            const timeout = setTimeout(() => setIsCompleted(true), 1500);
            return () => clearTimeout(timeout);
        }
    }, [results, totalBlankLines, isCompleted, isWaitingForSpeech, reviewResult, song, completeSongStats]);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            try {
                // Ensure TTS is stopped before listening to avoid echo
                window.speechSynthesis.cancel();
                recognitionRef.current.start();
                setMicError(null);
            } catch (error) {
                console.error("Error starting recognition:", error);
                setMicError("Failed to start microphone. Please try again.");
            }
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
        }
    };

    const processVoiceResult = (finalText: string) => {
        const lines = shadowLinesRef.current;
        const curIdx = ratingLineIndexRef.current;
        const line = lines.find(l => l.lineIndex === curIdx);
        
        if (!line) {
            console.warn("No line found for rating index:", curIdx);
            return;
        }

        const originalText = cleanForPronunciation(line.text);
        const spokenText = cleanForPronunciation(finalText);

        const similarity = calculatePhraseSimilarity(originalText, spokenText);
        const settings = SHADOW_SETTINGS[difficultyRef.current];

        let rating: SelfRating = "practice";
        if (similarity >= settings.thresholdPerfect) {
            rating = "perfect";
        } else if (similarity >= settings.thresholdClose) {
            rating = "close";
        }

        finalizeRating(rating, finalText);
    };

    const finalizeRating = useCallback((rating: SelfRating, spokenText: string = "") => {
        const lines = shadowLinesRef.current;
        const curIdx = ratingLineIndexRef.current;
        const line = lines.find(l => l.lineIndex === curIdx);
        
        if (!line) return;

        const resultObj: ShadowResult = {
            lineIndex: curIdx,
            rating,
            text: line.text,
            transcript: spokenText
        };

        setIsWaitingForSpeech(false);

        // Stop listening if still active
        if (recognitionRef.current && isListening) {
            try { recognitionRef.current.stop(); } catch (e) { }
        }

        // Show the review result overlay instead of auto continuing
        setReviewResult(resultObj);
    }, [ratingLineIndex, shadowLines, isListening]);

    // Use Text-to-Speech to pronounce the current line clearly
    const pronounceCurrentLine = () => {
        const line = shadowLines.find(l => l.lineIndex === ratingLineIndex || (reviewResult && l.lineIndex === reviewResult.lineIndex));
        if (!line) return;

        // Stop recognition so it doesn't transcribe the computer's voice
        if (isListening) stopListening();
        window.speechSynthesis.cancel(); // Cancel any ongoing speech

        const utterance = new SpeechSynthesisUtterance(line.text);
        const localeMap: Record<string, string> = { en: "en-US", ko: "ko-KR", ja: "ja-JP", zh: "zh-CN" };
        utterance.lang = localeMap[song?.language || "en"] || "en-US";
        utterance.rate = 0.9; // Slightly slower for clear pronunciation

        utterance.onend = () => {
            // Autostart listening again if we are currently in the waiting phase
            if (isWaitingForSpeech && !reviewResult) {
                startListening();
            }
        };

        window.speechSynthesis.speak(utterance);
    };

    const handleCheckAnswer = () => {
        if (!transcript) {
            setMicError("Please speak something before checking.");
            return;
        }
        processVoiceResult(transcript);
    };

    const handleRetryLine = () => {
        setReviewResult(null);
        setTranscript("");
        setCurrentPhonetics("");
        setIsWaitingForSpeech(true);
        startListening();
    };

    // Continue from review screen
    const handleContinueReview = () => {
        if (reviewResult) {
            const config = RATING_CONFIG[reviewResult.rating];
            addStars(config.stars);
            addXP(config.xp);
            setResults(prev => [...prev, reviewResult]);
        }
        setReviewResult(null);
        setTranscript("");
        if (player) {
            player.playVideo();
        }
    };

    // Manual override for rating (fallback)
    const handleManualRating = (rating: SelfRating) => {
        finalizeRating(rating, "[Auto-rated]");
    };

    const togglePlayPause = () => {
        if (!player) return;
        if (isPlaying) player.pauseVideo();
        else player.playVideo();
    };

    const replay10s = () => {
        if (!player) return;
        const time = player.getCurrentTime?.() || 0;
        player.seekTo(Math.max(0, time - 10), true);
        player.playVideo();
    };

    const toggleMute = () => {
        if (!player) return;
        if (isMuted) {
            player.setVolume(100);
            setIsMuted(false);
        } else {
            player.setVolume(0);
            setIsMuted(true);
        }
    };

    // Utility to get diff per word
    const alignedDiff = reviewResult
        ? getWordAlignment(reviewResult.text, reviewResult.transcript || "")
        : [];

    // Calculate summary stats
    const perfectCount = results.filter(r => r.rating === "perfect").length;
    const closeCount = results.filter(r => r.rating === "close").length;
    const practiceCount = results.filter(r => r.rating === "practice").length;
    const totalStarsEarned = results.reduce((sum, r) => sum + RATING_CONFIG[r.rating].stars, 0);
    const totalXPEarned = results.reduce((sum, r) => sum + RATING_CONFIG[r.rating].xp, 0);
    const progressPercent = totalBlankLines > 0 ? (results.length / totalBlankLines) * 100 : 0;

    // Completion Screen
    if (isCompleted) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-background p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-lg w-full"
                >
                    <Card className="p-8 border-2 border-primary/30 bg-card hide-scrollbar max-h-[90vh] overflow-y-auto">
                        <div className="text-center mb-6">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.2 }}
                                className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4"
                            >
                                <Mic className="w-10 h-10 text-white" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-foreground mb-1">Shadow Singing Complete!</h2>
                            <p className="text-muted-foreground">{song.title} — {song.artist}</p>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            <div className="bg-green-500/10 rounded-xl p-3 text-center">
                                <CheckCircle2 className="w-6 h-6 text-green-400 mx-auto mb-1" />
                                <div className="text-xl font-bold text-green-400">{perfectCount}</div>
                                <div className="text-xs text-muted-foreground">Perfect</div>
                            </div>
                            <div className="bg-yellow-500/10 rounded-xl p-3 text-center">
                                <ThumbsUp className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                                <div className="text-xl font-bold text-yellow-400">{closeCount}</div>
                                <div className="text-xs text-muted-foreground">Close</div>
                            </div>
                            <div className="bg-orange-500/10 rounded-xl p-3 text-center">
                                <RefreshCw className="w-6 h-6 text-orange-400 mx-auto mb-1" />
                                <div className="text-xl font-bold text-orange-400">{practiceCount}</div>
                                <div className="text-xs text-muted-foreground">Practice</div>
                            </div>
                        </div>

                        {/* Results Breakdown */}
                        <div className="mb-6 space-y-2 text-sm text-left bg-slate-900/50 p-4 rounded-xl">
                            <h3 className="font-semibold text-white/80 mb-3 border-b border-white/10 pb-2">Pronunciation Analysis:</h3>
                            {results.map((r, i) => (
                                <div key={i} className="mb-2 last:mb-0">
                                    <div className="flex justify-between items-start">
                                        <span className="text-white/60 w-16 flex-shrink-0">Target:</span>
                                        <span className="text-white text-right font-medium">{r.text}</span>
                                    </div>
                                    <div className="flex justify-between items-start mt-1">
                                        <span className={`font-semibold ${RATING_CONFIG[r.rating].color} text-xs uppercase w-20 flex-shrink-0`}>
                                            {r.rating === 'perfect' ? '✅ Pass' : r.rating === 'close' ? '👍 Close' : '🔄 Practice'}
                                        </span>
                                        <span className={`text-right italic ${r.rating === 'perfect' ? 'text-green-300' : r.rating === 'close' ? 'text-yellow-300' : 'text-orange-300'}`}>
                                            "{r.transcript || 'N/A'}"
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Rewards */}
                        <div className="flex justify-center gap-6 mb-6">
                            <div className="flex items-center gap-2">
                                <Star className="w-5 h-5 text-accent fill-accent" />
                                <span className="text-lg font-bold text-foreground">+{totalStarsEarned}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-purple-400" />
                                <span className="text-lg font-bold text-purple-400">+{totalXPEarned} XP</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-3">
                            <Link href={`/learn/${song._id}`}>
                                <Button variant="outline" className="w-full">
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Play Again
                                </Button>
                            </Link>
                            <Link href="/browse">
                                <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                                    <Home className="w-4 h-4 mr-2" />
                                    Return Home
                                </Button>
                            </Link>
                        </div>
                    </Card>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-950">
            {/* Header */}
            <div className="flex-shrink-0 bg-slate-900/80 backdrop-blur border-b border-white/10 px-4 py-2">
                <div className="flex items-center justify-between max-w-6xl mx-auto">
                    <div className="flex items-center gap-3">
                        <Link href="/browse">
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-white/70 hover:text-white hover:bg-white/10">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-sm font-bold text-white truncate max-w-[200px]">{song.title}</h1>
                            <p className="text-xs text-white/50">{song.artist} • Shadow Singing</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 bg-purple-500/20 px-3 py-1 rounded-full">
                            <Mic className="h-3.5 w-3.5 text-purple-400" />
                            <span className="text-xs font-bold text-purple-400">{SHADOW_SETTINGS[difficulty].label}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-accent/20 px-3 py-1 rounded-full">
                            <Star className="h-3.5 w-3.5 text-accent" />
                            <span className="text-xs font-bold text-accent">{totalStarsEarned}</span>
                        </div>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="max-w-6xl mx-auto mt-1.5">
                    <Progress value={progressPercent} className="h-1.5" />
                    <div className="flex justify-between text-[10px] text-white/40 mt-0.5">
                        <span>{results.length}/{totalBlankLines} lines</span>
                        <span>{Math.round(progressPercent)}%</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden">
                <div className="h-full max-w-6xl mx-auto px-4 py-3 grid lg:grid-cols-[40%_60%] gap-4">

                    {/* Left: Video + Controls */}
                    <div className="flex flex-col gap-3 min-h-0">
                        <Card className="overflow-hidden border border-white/10 flex-shrink-0">
                            <div id="player-anchor" className="aspect-video bg-black/40 relative flex items-center justify-center">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 pointer-events-none" />
                                <div className="text-white/20 text-xs font-mono animate-pulse">
                                    VIDEO RENDERED BY PARENT
                                </div>
                            </div>
                        </Card>

                        {/* Controls - Disabled while listening or reviewing */}
                        <Card className="p-3 border border-white/10 flex-shrink-0 bg-slate-900/50">
                            <div className="grid grid-cols-3 gap-2">
                                <Button onClick={togglePlayPause} variant="outline" size="sm"
                                    className="border-white/20 text-white/80 hover:bg-white/10" disabled={isWaitingForSpeech || reviewResult !== null}>
                                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                </Button>
                                <Button onClick={replay10s} variant="outline" size="sm"
                                    className="border-white/20 text-white/80 hover:bg-white/10" disabled={isWaitingForSpeech || reviewResult !== null}>
                                    <RotateCcw className="h-4 w-4 mr-1" /> -10s
                                </Button>
                                <Button onClick={toggleMute} variant="outline" size="sm"
                                    className="border-white/20 text-white/80 hover:bg-white/10" disabled={reviewResult !== null}>
                                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                </Button>
                            </div>
                        </Card>

                        {/* Dynamic Panels (Listening OR Reviewing) */}
                        <AnimatePresence mode="wait">
                            {reviewResult ? (
                                <motion.div
                                    key="review"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex-1 min-h-[300px] max-h-[400px] flex flex-col"
                                >
                                    <Card className={`flex-1 p-4 border-2 ${RATING_CONFIG[reviewResult.rating].color.replace('text', 'border')} ${RATING_CONFIG[reviewResult.rating].bg} flex flex-col overflow-hidden`}>
                                        {/* Header Row */}
                                        <div className="flex items-center justify-between mb-3 flex-shrink-0">
                                            <h3 className="text-white/70 text-xs font-bold uppercase tracking-wider">Pronunciation Result</h3>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-sm font-bold ${RATING_CONFIG[reviewResult.rating].color}`}>
                                                    {RATING_CONFIG[reviewResult.rating].label}
                                                </span>
                                                {(() => {
                                                    const Icon = RATING_CONFIG[reviewResult.rating].icon;
                                                    return <Icon className={`h-4 w-4 ${RATING_CONFIG[reviewResult.rating].color}`} />
                                                })()}
                                            </div>
                                        </div>

                                        {/* Content Area (Scrollable if needed) */}
                                        <div className="flex-1 overflow-y-auto px-1 hide-scrollbar">
                                            <div className="flex flex-wrap gap-x-1.5 gap-y-1.5 mb-2 text-lg">
                                                {alignedDiff.map((w, i) => (
                                                    <span key={i} className={`font-bold transition-all ${w.isCorrect ? "text-green-400" : "text-red-400 border-b-2 border-red-500/50"}`}>
                                                        {w.word}
                                                    </span>
                                                ))}
                                            </div>

                                            {currentPhonetics && (
                                                <p className="text-purple-300/60 font-mono text-xs tracking-wide mb-3 italic">
                                                    /{currentPhonetics}/
                                                </p>
                                            )}

                                            <div className="text-xs italic text-white/40 bg-black/40 p-2.5 rounded-lg border border-white/5 mb-2">
                                                <div className="text-[10px] uppercase text-white/20 mb-1 font-bold">Transcription</div>
                                                <span className="text-white/70">"{reviewResult.transcript || '(Speech not detected)'}"</span>
                                            </div>
                                        </div>

                                        {/* Action Buttons (Fixed at Bottom) */}
                                        <div className="flex gap-2 w-full mt-3 pt-3 border-t border-white/10 flex-shrink-0">
                                            <Button onClick={pronounceCurrentLine} variant="outline" size="sm" className="flex-1 bg-white/5 text-white border-white/10 hover:bg-white/10 h-10">
                                                <Volume1 className="w-4 h-4 mr-1" /> Listen
                                            </Button>
                                            <Button onClick={handleRetryLine} variant="outline" size="sm" className="flex-1 bg-white/5 text-white border-blue-500/30 hover:bg-blue-500/10 h-10 text-blue-400 font-medium">
                                                <RotateCcw className="w-4 h-4 mr-1" /> Retry
                                            </Button>
                                            <Button onClick={handleContinueReview} size="sm" className="flex-[1.5] bg-green-600 hover:bg-green-700 text-white border-0 shadow-lg h-10 font-bold">
                                                Next <ArrowRight className="w-4 h-4 ml-1" />
                                            </Button>
                                        </div>
                                    </Card>
                                </motion.div>
                            ) : isWaitingForSpeech ? (
                                <motion.div
                                    key="listening"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 20 }}
                                    className="flex-1 min-h-0 relative"
                                >
                                    <Card className="p-4 border-2 border-purple-500 bg-purple-500/10 h-full flex flex-col justify-center relative overflow-hidden">
                                        {/* Waveform animation background when listening */}
                                        {isListening && (
                                            <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                                                {[...Array(5)].map((_, i) => (
                                                    <motion.div
                                                        key={i}
                                                        animate={{ scaleY: [1, 2, 1] }}
                                                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
                                                        className="w-4 h-16 bg-purple-500 rounded-full mx-1"
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <div className="relative z-10 flex flex-col h-full">
                                            <p className="text-sm font-bold text-white/80 text-center mb-1 flex items-center justify-center gap-2">
                                                {isListening ? (
                                                    <><Mic className="text-red-400 animate-pulse w-4 h-4" /> Listening...</>
                                                ) : micError ? (
                                                    <>⚠️ Microphone Error</>
                                                ) : (
                                                    <>Waiting...</>
                                                )}
                                            </p>

                                            <div className="text-center flex-1 flex flex-col justify-center">
                                                <div className="mt-2 min-h-[60px] flex items-center justify-center bg-black/40 rounded-lg p-3 border border-white/5 relative">
                                                    {transcript ? (
                                                        <p className="text-lg italic text-purple-200">"{transcript}"</p>
                                                    ) : isListening ? (
                                                        <p className="text-white/40 text-sm">Please read the sentence aloud...</p>
                                                    ) : null}
                                                    {isListening && !transcript && (
                                                        <Loader2 className="w-5 h-5 animate-spin text-purple-500/50 absolute" />
                                                    )}
                                                </div>
                                            </div>

                                            {/* Extra action rows for UX */}
                                            <div className="flex justify-center gap-2 mt-4 relative z-10 w-full flex-wrap">
                                                <Button variant="outline" size="sm" onClick={pronounceCurrentLine} className="border-white/20 text-white/90 hover:bg-white/10 flex-[1] bg-black/20 px-2">
                                                    <Volume1 className="w-3.5 h-3.5 mr-1" /> Listen
                                                </Button>

                                                {!showHint && !SHADOW_SETTINGS[difficulty].showLyrics && (
                                                    <Button variant="outline" size="sm" onClick={() => setShowHint(true)} className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10 flex-[1] bg-black/20 px-2">
                                                        <Lightbulb className="w-3.5 h-3.5 mr-1" /> Hint
                                                    </Button>
                                                )}

                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    onClick={() => isListening ? stopListening() : startListening()}
                                                    className={`flex-[1] ${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-purple-600 hover:bg-purple-700 font-bold'} text-white border-0 shadow-lg px-2`}
                                                >
                                                    {isListening ? <Square className="w-3.5 h-3.5 mr-1" /> : <Mic className="w-3.5 h-3.5 mr-1" />}
                                                    {isListening ? "Stop" : "Mic"}
                                                </Button>

                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    onClick={handleCheckAnswer}
                                                    disabled={!transcript}
                                                    className="flex-[2] min-w-[90px] bg-green-600 hover:bg-green-700 font-bold text-white border-0 shadow-lg"
                                                >
                                                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                                    Check
                                                </Button>
                                            </div>

                                            {/* Fallback Manual Controls */}
                                            {(!recognitionSupported || (micError && !isListening)) && (
                                                <div className="mt-4 border-t border-white/10 pt-4">
                                                    <p className="text-xs text-red-300 mb-2 text-center">{micError || "Voice recognition not supported."}</p>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {(Object.entries(RATING_CONFIG) as [SelfRating, typeof RATING_CONFIG["perfect"]][]).map(([key, config]) => {
                                                            const Icon = config.icon;
                                                            return (
                                                                <Button
                                                                    key={key}
                                                                    onClick={() => handleManualRating(key)}
                                                                    variant="outline"
                                                                    className={`flex-col h-auto py-2 border-white/20 hover:${config.bg} ${config.color}`}
                                                                >
                                                                    <Icon className="w-4 h-4 mb-1" />
                                                                    <span className="text-[10px]">{config.label}</span>
                                                                </Button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </Card>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                    </div>

                    {/* Right: Karaoke Lyrics */}
                    <div className="flex flex-col min-h-0">
                        <Card className="flex-1 overflow-y-auto hide-scrollbar border border-white/10 p-4 bg-slate-900/40 shadow-inner"
                            ref={lyricsRef}>
                            <div className="space-y-4">
                                {shadowLines.map((line) => {
                                    const isCurrent = line.lineIndex === currentLineIndex;
                                    const isPast = line.lineIndex < currentLineIndex;
                                    const isBlank = line.isBlank;
                                    const result = results.find(r => r.lineIndex === line.lineIndex);
                                    const isWaiting = (isWaitingForSpeech || reviewResult !== null) && ratingLineIndex === line.lineIndex;
                                    const forceShowLyrics = SHADOW_SETTINGS[difficulty].showLyrics || (isWaiting && showHint) || (reviewResult && reviewResult.lineIndex === line.lineIndex);

                                    // Determine what text to show
                                    let displayText = line.text;
                                    let textClass = "text-white/40";
                                    let wrapperClass = "p-3 rounded-xl transition-all duration-500 bg-transparent";

                                    if (isWaiting) {
                                        // Auto-paused, waiting for speech or reviewing
                                        textClass = "text-purple-300 text-2xl font-bold";
                                        wrapperClass = "p-4 rounded-xl transition-all duration-300 bg-purple-500/20 border-l-4 border-purple-500 scale-[1.05] shadow-lg shadow-purple-500/10";
                                        if (!forceShowLyrics) {
                                            if (difficulty === "advanced") displayText = "🎤 • • • • •";
                                            else displayText = "🎤 " + line.text.replace(/[a-zA-Z]/g, "•"); // Show dots for words
                                        }
                                    } else if (isCurrent) {
                                        // Playing through
                                        textClass = "text-white text-xl font-bold drop-shadow-md";
                                        wrapperClass = "p-3 rounded-xl transition-all duration-300 bg-primary/20 border-l-4 border-primary scale-[1.02]";
                                        if (isBlank && !result) {
                                            if (forceShowLyrics) {
                                                textClass = "text-purple-300 text-xl font-bold italic";
                                                wrapperClass = "p-3 rounded-xl transition-all duration-300 bg-purple-500/20 border-l-4 border-purple-500 scale-[1.02]";
                                            } else {
                                                displayText = "🎤 Get ready to sing...";
                                                textClass = "text-purple-400 text-lg font-bold animate-pulse";
                                                wrapperClass = "p-3 rounded-xl transition-all duration-300 bg-purple-500/10 border-l-4 border-purple-500";
                                            }
                                        }
                                    } else if (isPast) {
                                        // Already passed
                                        textClass = "text-white/30";
                                        if (isBlank && !result && !forceShowLyrics) {
                                            displayText = "• • • • •";
                                        }
                                    } else {
                                        // Future lines
                                        if (isBlank && !forceShowLyrics) {
                                            displayText = "• • • • •";
                                            textClass = "text-white/20";
                                        }
                                    }

                                    return (
                                        <div
                                            key={line.lineIndex}
                                            data-line={line.lineIndex}
                                            className={wrapperClass}
                                        >
                                            <span className={textClass}>{displayText}</span>

                                            {/* Show mini result badge for completed lines */}
                                            {result && !isWaiting && (
                                                <div className="mt-2 flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${RATING_CONFIG[result.rating].bg} ${RATING_CONFIG[result.rating].color} flex items-center gap-1`}>
                                                        {(() => {
                                                            const Icon = RATING_CONFIG[result.rating].icon;
                                                            return <Icon className="w-3 h-3" />;
                                                        })()}
                                                        {RATING_CONFIG[result.rating].label}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Blank indicator for future lines */}
                                            {isBlank && !result && !isCurrent && !isWaiting && (
                                                <Mic className="inline-block w-4 h-4 text-purple-500/40 ml-2" />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
