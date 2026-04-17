"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Play, Mic, CheckCircle2, XCircle, RotateCcw, ArrowRight, Star, Trophy, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { type Song } from "@/lib/api";
import { cleanForPronunciation, calculateSimilarity } from "@/lib/stringUtils";
import { useUser } from "@/contexts/UserContext";

interface VocabEchoProps {
    song: Song;
    onComplete?: (stars: number, xp: number) => void;
}

interface VocabWord {
    original: string;
    cleaned: string;
}

export function VocabEchoGame({ song, onComplete }: VocabEchoProps) {
    const { addXP, addStars } = useUser();
    
    // Game State
    const [words, setWords] = useState<VocabWord[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [gameState, setGameState] = useState<"loading" | "echo" | "listen" | "result" | "finished">("loading");
    
    // Speech States
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [lastAccuracy, setLastAccuracy] = useState(0);
    
    // Refs
    const recognitionRef = useRef<any>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Initialize Words
    useEffect(() => {
        if (!song) return;
        
        // Extract interesting words (longer than 3 chars, unique)
        const allWords = song.lyrics.flatMap(l => l.text.split(/\s+/));
        const uniqueWords = Array.from(new Set(
            allWords
                .map(w => cleanForPronunciation(w))
                .filter(w => w.length > 3)
        ));
        
        // Pick 8 random words
        const selection = uniqueWords
            .sort(() => Math.random() - 0.5)
            .slice(0, 8)
            .map(w => ({ original: w, cleaned: w }));
            
        setWords(selection);
        setGameState("echo");
    }, [song]);

    // Initialize Speech Recognition
    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = false;
                recognition.lang = song.language === 'en' ? 'en-US' : (song.language === 'ko' ? 'ko-KR' : 'en-US');

                recognition.onstart = () => setIsListening(true);
                recognition.onend = () => setIsListening(false);
                recognition.onresult = (event: any) => {
                    const result = event.results[0][0].transcript;
                    setTranscript(result);
                    processResult(result);
                };
                recognition.onerror = () => setIsListening(false);
                
                recognitionRef.current = recognition;
            }
        }
    }, [song.language]);

    const playWord = () => {
        if (gameState !== "echo") return;
        
        const currentWord = words[currentIndex].original;
        const utterance = new SpeechSynthesisUtterance(currentWord);
        utterance.lang = recognitionRef.current?.lang || "en-US";
        utterance.rate = 0.9;
        
        utterance.onend = () => {
            setGameState("listen");
            startListening();
        };
        
        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript("");
            try {
                recognitionRef.current.start();
            } catch (e) {
                console.error("Speech recognition error:", e);
            }
        }
    };

    const processResult = (spoken: string) => {
        const target = words[currentIndex].cleaned;
        const accuracy = calculateSimilarity(target, cleanForPronunciation(spoken));
        
        setLastAccuracy(accuracy);
        setGameState("result");
        
        // Auto-next if very accurate
        if (accuracy > 0.85) {
            timerRef.current = setTimeout(() => handleNext(), 2000);
        }
    };

    const handleNext = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        
        if (currentIndex < words.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setGameState("echo");
            setTranscript("");
        } else {
            finishGame();
        }
    };

    const finishGame = () => {
        setGameState("finished");
        const earnedStars = Math.floor(words.length * 2);
        const earnedXP = words.length * 10;
        
        addStars(earnedStars);
        addXP(earnedXP);
    };

    const progress = (currentIndex / words.length) * 100;

    if (gameState === "loading") {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 pt-10">
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Vocab Progress</span>
                    <span>{currentIndex + 1} / {words.length}</span>
                </div>
                <Progress value={progress} className="h-2 bg-white/5" />
            </div>

            <AnimatePresence mode="wait">
                {gameState === "finished" ? (
                    <motion.div
                        key="finished"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-8 py-12"
                    >
                        <div className="inline-flex p-6 bg-yellow-500/10 rounded-full border-2 border-yellow-500/20">
                            <Trophy className="w-16 h-16 text-yellow-500" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-black text-white">Great Echoing!</h2>
                            <p className="text-muted-foreground">You've mastered these words from "{song.title}"</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                            <Card className="bg-white/5 border-white/10 p-4 text-center">
                                <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                                <div className="text-2xl font-black">+{words.length * 2}</div>
                                <div className="text-[10px] uppercase text-muted-foreground">Stars</div>
                            </Card>
                            <Card className="bg-white/5 border-white/10 p-4 text-center">
                                <Trophy className="w-6 h-6 text-primary mx-auto mb-2" />
                                <div className="text-2xl font-black">+{words.length * 10}</div>
                                <div className="text-[10px] uppercase text-muted-foreground">XP</div>
                            </Card>
                        </div>

                        <Button 
                            onClick={() => onComplete?.(words.length * 2, words.length * 10)} 
                            className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90"
                        >
                            Return to Browse
                        </Button>
                    </motion.div>
                ) : (
                    <motion.div
                        key="game"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <Card className="relative overflow-hidden border-2 border-white/10 bg-slate-900/40 backdrop-blur-xl">
                            {/* Visual Feedback Overlays */}
                            {gameState === "listen" && (
                                <motion.div 
                                    className="absolute inset-0 bg-primary/5 pointer-events-none"
                                    animate={{ opacity: [0.2, 0.4, 0.2] }}
                                    transition={{ repeat: Infinity, duration: 2 }}
                                />
                            )}
                            
                            <CardContent className="p-10 text-center space-y-8">
                                <div className="space-y-4">
                                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">Target Word</div>
                                    <h1 className="text-6xl font-black text-white tracking-tight capitalize">
                                        {words[currentIndex]?.original}
                                    </h1>
                                </div>

                                <div className="flex justify-center items-center gap-8 h-32">
                                    <AnimatePresence mode="wait">
                                        {gameState === "echo" ? (
                                            <motion.div key="btn-echo" className="flex flex-col items-center gap-4">
                                                <Button
                                                    size="lg"
                                                    onClick={playWord}
                                                    className="w-24 h-24 rounded-full bg-primary shadow-[0_0_30px_rgba(var(--primary-rgb),0.3)] hover:scale-105 transition-transform"
                                                >
                                                    <Headphones className="w-10 h-10 text-white" />
                                                </Button>
                                                <p className="text-sm font-bold text-white/50 animate-pulse">Click to Hear Echo</p>
                                            </motion.div>
                                        ) : gameState === "listen" ? (
                                            <motion.div key="btn-listen" className="flex flex-col items-center gap-4">
                                                <div className="relative">
                                                    <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
                                                    <Button
                                                        size="lg"
                                                        className="w-24 h-24 rounded-full bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                                                        disabled
                                                    >
                                                        <Mic className="w-10 h-10 text-white" />
                                                    </Button>
                                                </div>
                                                <p className="text-sm font-bold text-red-400">Listening to you...</p>
                                            </motion.div>
                                        ) : (
                                            <motion.div key="btn-result" className="flex flex-col items-center space-y-4">
                                                <div className={`text-4xl font-black ${lastAccuracy > 0.8 ? 'text-green-400' : 'text-amber-400'}`}>
                                                    {Math.round(lastAccuracy * 100)}% Match
                                                </div>
                                                <div className="text-sm text-white/50 font-medium">You said: "{transcript || "..."}"</div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <div className="flex gap-4 pt-6">
                                    {gameState === "result" && (
                                        <>
                                            <Button 
                                                variant="outline" 
                                                className="flex-1 h-12 border-white/10 hover:bg-white/5"
                                                onClick={() => {
                                                    setGameState("echo");
                                                    setTranscript("");
                                                }}
                                            >
                                                <RotateCcw className="w-4 h-4 mr-2" /> Retry
                                            </Button>
                                            <Button 
                                                className="flex-[2] h-12 bg-white text-black hover:bg-white/90 font-bold"
                                                onClick={handleNext}
                                            >
                                                Next Word <ArrowRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
