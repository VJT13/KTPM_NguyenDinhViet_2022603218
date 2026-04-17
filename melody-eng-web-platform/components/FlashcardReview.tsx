"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    Check,
    Volume2,
    RotateCw,
    Info,
    ChevronLeft,
    ChevronRight,
    Star,
    BookOpen,
    Languages,
    Trophy,
    AlertCircle,
    ArrowRight,
    Keyboard,
    Mic,
    MicOff,
    History,
    Lightbulb,
    HelpCircle,
    Music,
    Languages as LangIcon,
    VolumeX,
    Search,
    Save,
    ExternalLink,
    Loader2,
    StickyNote
} from "lucide-react";
import { Badge as ShcnBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { VocabItem, useUser } from "@/contexts/UserContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTargetLanguage, targetLanguages } from "@/contexts/TargetLanguageContext";
import { calculatePhraseSimilarity, cleanForPronunciation } from "@/lib/stringUtils";

interface FlashcardReviewProps {
    words: VocabItem[];
    onClose: () => void;
    sessionMode?: SkillMode | 'MIXED';
}

type SkillMode = 'READ' | 'WRITE' | 'LISTEN' | 'SPEAK' | 'FLIP';

export function FlashcardReview({ words, onClose, sessionMode = 'MIXED' }: FlashcardReviewProps) {
    const { t } = useLanguage();
    const { stats, updateVocabReview, updateVocabNote } = useUser();
    const { targetLang } = useTargetLanguage();
    
    // Language locale mapping
    const langLocale: Record<string, string> = { en: 'en-US', ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN' };
    
    const [currentIndex, setCurrentIndex] = useState(0);
    const [skillMode, setSkillMode] = useState<SkillMode>('FLIP');
    const [isFlipped, setIsFlipped] = useState(false);
    const [userInput, setUserInput] = useState("");
    const [quizOptions, setQuizOptions] = useState<string[]>([]);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [score, setScore] = useState<number | null>(null);
    const [showHint, setShowHint] = useState(false);
    
    // Speaking state
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const recognitionRef = useRef<any>(null);
    
    // Notes & Dictionary state
    const [noteInput, setNoteInput] = useState("");
    const [isSavingNote, setIsSavingNote] = useState(false);
    const [dictionaryData, setDictionaryData] = useState<any>(null);
    const [isLoadingDict, setIsLoadingDict] = useState(false);
    const [showDictionary, setShowDictionary] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [dictError, setDictError] = useState<string | null>(null);
    const [viTranslation, setViTranslation] = useState<string>("");
    const [isLoadingVi, setIsLoadingVi] = useState(false);
    
    // Summary state
    const [showSummary, setShowSummary] = useState(false);
    const [sessionResults, setSessionResults] = useState<{word: VocabItem, correct: boolean}[]>([]);
    
    const currentWord = words[currentIndex];
    const totalWords = words.length;
    const progresspct = ((currentIndex) / totalWords) * 100;
    const inputRef = useRef<HTMLInputElement>(null);

    // TTS Function
    const speak = useCallback((text: string, lang?: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = langLocale[lang || currentWord?.language || targetLang] || 'en-US';
            utterance.rate = 0.85;
            window.speechSynthesis.speak(utterance);
        }
    }, [targetLang]);

    // Speech Recognition Setup
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = langLocale[currentWord?.language || targetLang] || 'en-US';

            recognitionRef.current.onresult = (event: any) => {
                const text = event.results[0][0].transcript.toLowerCase().trim();
                setTranscript(text);
                setIsListening(false);
                validateSpeech(text);
            };

            recognitionRef.current.onerror = () => {
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript("");
            setIsListening(true);
            try {
                recognitionRef.current.start();
            } catch (e) {
                console.error("Speech recognition error:", e);
                setIsListening(false);
            }
        }
    };

    const validateSpeech = (text: string) => {
        const target = currentWord.word;
        const cleanSpoken = cleanForPronunciation(text);
        const cleanTarget = cleanForPronunciation(target);
        
        // Use the advanced similarity algorithm for better pronunciation grading
        const similarity = calculatePhraseSimilarity(cleanTarget, cleanSpoken);
        const accuracy = Math.round(similarity * 100);
        
        setScore(accuracy);
        const correct = accuracy >= 70; // Threshold for successful pronunciation
        setIsCorrect(correct);
        if (correct) speak(target);
    };


    // Generate Quiz Options
    const generateOptions = useCallback((correctMeaning: string) => {
        const pool = (stats.vocabCollection || [])
            .filter(v => v.meaning !== correctMeaning)
            .map(v => v.meaning);
        
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        const distractors = shuffled.slice(0, 3);
        const options = [...distractors, correctMeaning].sort(() => 0.5 - Math.random());
        setQuizOptions(options);
    }, [stats.vocabCollection]);

    // Initialize Mode for current card
    useEffect(() => {
        if (!currentWord) return;
        
        // Distribution of modes
        const modes: SkillMode[] = ['READ', 'WRITE', 'LISTEN', 'SPEAK', 'FLIP'];
        const count = currentWord.reviewCount || 0;
        let selectedMode: SkillMode = 'FLIP';
        if (sessionMode !== 'MIXED') {
            selectedMode = sessionMode;
        } else if (count === 0) {
            selectedMode = 'FLIP';
        } else if (count === 1) {
            selectedMode = 'READ';
        } else {
            // Randomly pick a skill
            selectedMode = modes[Math.floor(Math.random() * modes.length)];
        }
        
        setSkillMode(selectedMode);
        setIsFlipped(false);
        setUserInput("");
        setIsCorrect(null);
        setScore(null);
        setShowHint(false);
        setTranscript("");
        setNoteInput(currentWord.notes || "");
        setDictionaryData(null);
        setViTranslation("");
        setShowDictionary(false);
        setShowNotes(false);
        setDictError(null);
        
        if (selectedMode === 'READ' || selectedMode === 'LISTEN') {
            generateOptions(currentWord.meaning);
        }

        if (selectedMode === 'LISTEN') {
            speak(currentWord.word);
        }

        if (selectedMode === 'WRITE') {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [currentIndex, words, sessionMode, generateOptions, speak]);

    // Vietnamese Translation
    const translateToVi = async (text: string) => {
        setIsLoadingVi(true);
        try {
            const wordLang = currentWord?.language || targetLang || 'en';
            const tgtLang = wordLang === 'en' ? 'en' : wordLang;
            const langPair = tgtLang === 'en' ? 'en|vi' : `${tgtLang}|vi`;
            const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.toLowerCase().trim())}&langpair=${langPair}`);
            if (r.ok) {
                const d = await r.json();
                const t = d?.responseData?.translatedText || "";
                setViTranslation(t);
            }
        } catch (error) {
            console.error("Translation failed:", error);
        } finally {
            setIsLoadingVi(false);
        }
    };

    // Handle Dictionary Lookup
    const lookupDictionary = async () => {
        if (dictionaryData || viTranslation) {
            setShowDictionary(!showDictionary);
            return;
        }
        
        setIsLoadingDict(true);
        setDictError(null);
        
        // Fetch Translation and Dictionary in parallel
        await Promise.allSettled([
            translateToVi(currentWord.word),
            fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${currentWord.word}`)
                .then(async res => {
                    if (res.ok) {
                        const data = await res.json();
                        setDictionaryData(data[0]);
                    } else {
                        setDictError("No detailed definition found in English.");
                    }
                })
                .catch(err => {
                    console.error("Dictionary lookup failed:", err);
                    setDictError("English dictionary connection error.");
                })
        ]);
        
        setShowDictionary(true);
        setIsLoadingDict(false);
    };

    // Handle Note Saving
    const handleSaveNote = () => {
        setIsSavingNote(true);
        updateVocabNote(currentWord.word, currentWord.songId, noteInput);
        setTimeout(() => setIsSavingNote(false), 800);
    };

    const handleFlip = () => {
        if (skillMode === 'FLIP') {
            const nextFlipped = !isFlipped;
            setIsFlipped(nextFlipped);
            if (nextFlipped) speak(currentWord.word);
        }
    };

    const handleQuizOption = (option: string) => {
        if (isCorrect !== null) return;
        const correct = option === currentWord.meaning;
        setIsCorrect(correct);
        setScore(correct ? 100 : 0);
        if (correct) speak(currentWord.word);
    };

    const handleTypingSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (isCorrect !== null) return;
        
        const correct = userInput.toLowerCase().trim() === currentWord.word.toLowerCase().trim();
        setIsCorrect(correct);
        setScore(correct ? 100 : 0);
        if (correct) speak(currentWord.word);
    };

    const handleRate = (performance: 'again' | 'hard' | 'good' | 'easy' | 'correct' | 'wrong') => {
        if (!currentWord) return;
        
        let srsRating: 'again' | 'hard' | 'good' | 'easy' = 'good';
        
        if (performance === 'correct') {
            // Map skill score to rating
            if (score && score >= 95) srsRating = 'easy';
            else srsRating = 'good';
        } else if (performance === 'wrong') {
            srsRating = 'again';
        } else {
            srsRating = performance;
        }

        // Record for summary
        setSessionResults(prev => [...prev, { 
            word: currentWord, 
            correct: performance === 'correct' || performance === 'easy' || performance === 'good' || performance === 'hard'
        }]);
        
        updateVocabReview(currentWord.word, currentWord.songId, srsRating);
        
        if (currentIndex < totalWords - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setShowSummary(true);
        }
    };

    if (words.length === 0) return null;

    const getHint = () => {
        const word = currentWord.word;
        if (word.length <= 2) return "_ ".repeat(word.length);
        return word[0] + " _ ".repeat(word.length - 1);
    };

    const renderToolsOverlay = () => (
        <AnimatePresence>
            {(showDictionary || showNotes) && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
                >
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => { setShowDictionary(false); setShowNotes(false); }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
                    />

                    {/* Modal Content */}
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-2xl max-h-[85vh] bg-[#1c1c1e] border-2 border-white/10 rounded-[50px] shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-8 pb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                                    {showDictionary ? <BookOpen className="w-5 h-5 text-primary" /> : <StickyNote className="w-5 h-5 text-primary" />}
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase tracking-wider">
                                        {showDictionary ? "Dictionary Lookup" : "Personal Notes"}
                                    </h3>
                                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">
                                        {currentWord?.word || ""} • {currentWord?.ipa || ""}
                                    </p>
                                </div>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => { setShowDictionary(false); setShowNotes(false); }}
                                className="rounded-full w-10 h-10 hover:bg-white/10 text-white/40"
                            >
                                <X className="w-6 h-6" />
                            </Button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-0 space-y-6">
                            {showDictionary && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Vietnamese Translation</p>
                                        {isLoadingVi ? (
                                            <div className="h-8 w-40 bg-white/5 animate-pulse rounded-lg" />
                                        ) : (
                                            <h3 className="text-3xl font-black text-white">{viTranslation || currentWord.meaning}</h3>
                                        )}
                                    </div>

                                    <div className="h-px bg-white/5 w-full" />

                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Detailed Definitions (EN)</p>
                                        {isLoadingDict ? (
                                            <div className="space-y-3">
                                                <div className="h-4 w-full bg-white/5 animate-pulse rounded" />
                                                <div className="h-4 w-3/4 bg-white/5 animate-pulse rounded" />
                                                <div className="h-4 w-1/2 bg-white/5 animate-pulse rounded" />
                                            </div>
                                        ) : dictError ? (
                                            <div className="bg-rose-500/5 border border-rose-500/20 p-4 rounded-2xl">
                                                <p className="text-xs text-rose-400 font-medium italic">{dictError}</p>
                                            </div>
                                        ) : dictionaryData ? (
                                            <div className="space-y-6">
                                                {dictionaryData.meanings.map((m: any, idx: number) => (
                                                    <div key={idx} className="space-y-3">
                                                        <ShcnBadge variant="outline" className="bg-primary/10 text-primary border-primary/20">{m.partOfSpeech}</ShcnBadge>
                                                        <div className="space-y-3 pl-1">
                                                            {m.definitions.slice(0, 2).map((d: any, dIdx: number) => (
                                                                <div key={dIdx} className="space-y-2">
                                                                    <p className="text-base text-white/80 leading-relaxed">• {d.definition}</p>
                                                                    {d.example && (
                                                                        <div className="pl-4 border-l-2 border-primary/20 py-1 bg-primary/5 rounded-r-lg">
                                                                            <p className="text-sm text-white/50 italic">"{d.example}"</p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : null}
                                    </div>

                                    <a 
                                        href={`https://www.google.com/search?q=translate+${currentWord.word}+to+vietnamese`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-xs font-black text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors"
                                    >
                                        Open Google Translate <ExternalLink className="w-4 h-4" />
                                    </a>
                                </div>
                            )}

                            {showNotes && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Personal Space</p>
                                            {noteInput !== (currentWord.notes || "") && (
                                                <button 
                                                    onClick={handleSaveNote}
                                                    className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary/10 hover:bg-primary hover:text-white transition-all shadow-lg"
                                                >
                                                    {isSavingNote ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                                                    Save Note
                                                </button>
                                            )}
                                        </div>
                                        <textarea 
                                            autoFocus
                                            value={noteInput}
                                            onChange={(e) => setNoteInput(e.target.value)}
                                            placeholder="Ghi chú lại những gì bạn thấy thú vị về từ vựng này..."
                                            className="w-full h-80 bg-black/40 border-2 border-white/5 rounded-[35px] p-8 text-lg text-white/90 placeholder:text-white/10 focus:border-primary/40 outline-none resize-none transition-all custom-scrollbar"
                                        />
                                    </div>
                                    <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-3xl flex items-start gap-4">
                                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                                            <Info className="w-4 h-4 text-blue-400" />
                                        </div>
                                        <p className="text-xs text-white/40 leading-relaxed">
                                            Tip: Notes are saved automatically to your collection for future review.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-8 pt-4 flex justify-end gap-3 bg-gradient-to-t from-black/20 to-transparent">
                            <Button 
                                size="lg" 
                                variant="outline" 
                                onClick={() => { setShowDictionary(false); setShowNotes(false); }}
                                className="rounded-2xl px-8 font-black uppercase tracking-widest border-white/10 text-white/60 hover:text-white"
                            >
                                Close
                            </Button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
    
    const renderSummaryScreen = () => (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4 md:p-8 space-y-8"
        >
            <div className="text-center space-y-4">
                <div className="w-24 h-24 rounded-[40px] bg-primary/10 border-2 border-primary/20 flex items-center justify-center mx-auto shadow-2xl shadow-primary/20">
                    <Trophy className="w-12 h-12 text-primary" />
                </div>
                <div>
                    <h1 className="text-5xl font-black text-white tracking-tighter">Session Complete!</h1>
                    <p className="text-lg text-white/40 font-medium">You've successfully reviewed {totalWords} words today.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-[40px] p-8 text-center space-y-2">
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Accuracy</p>
                    <p className="text-4xl font-black text-white">
                        {Math.round((sessionResults.filter(r => r.correct).length / totalWords) * 100)}%
                    </p>
                </div>
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-[40px] p-8 text-center space-y-2">
                    <p className="text-[10px] font-black text-emerald-500/30 uppercase tracking-widest">Correct</p>
                    <p className="text-4xl font-black text-emerald-500">
                        {sessionResults.filter(r => r.correct).length}
                    </p>
                </div>
                <div className="bg-rose-500/5 border border-rose-500/20 rounded-[40px] p-8 text-center space-y-2">
                    <p className="text-[10px] font-black text-rose-500/30 uppercase tracking-widest">Wrong</p>
                    <p className="text-4xl font-black text-rose-500">
                        {sessionResults.filter(r => !r.correct).length}
                    </p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Study History</p>
                {sessionResults.map((result, idx) => (
                    <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group bg-white/5 hover:bg-white/10 border border-white/5 rounded-3xl p-6 flex items-center justify-between transition-all"
                    >
                        <div className="flex items-center gap-6">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${result.correct ? "bg-emerald-500/20 text-emerald-500" : "bg-rose-500/20 text-rose-500"}`}>
                                {result.correct ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
                            </div>
                            <div>
                                <h4 className="text-xl font-black text-white tracking-widest uppercase">{result.word.word}</h4>
                                <p className="text-sm text-white/40 line-clamp-1">{result.word.meaning}</p>
                            </div>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                                const idx = words.findIndex(w => w.word === result.word.word);
                                if (idx !== -1) {
                                    setCurrentIndex(idx);
                                    lookupDictionary();
                                }
                            }}
                            className="rounded-xl bg-white/5 text-white/40 hover:text-primary transition-all gap-2"
                        >
                            <Search className="w-4 h-4" />
                            Review
                        </Button>
                    </motion.div>
                ))}
            </div>

            <div className="flex gap-4 pt-4">
                <Button 
                    variant="outline"
                    className="flex-1 h-20 rounded-[30px] border-2 border-white/10 text-white/60 font-black uppercase tracking-widest hover:text-white"
                    onClick={() => {
                        setSessionResults([]);
                        setCurrentIndex(0);
                        setShowSummary(false);
                    }}
                >
                    Review Again
                </Button>
                <Button 
                    className="flex-1 h-20 rounded-[30px] text-xl font-black shadow-2xl shadow-primary/20"
                    onClick={onClose}
                >
                    Finish Session
                </Button>
            </div>
        </motion.div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#0c0c0e] flex flex-col p-4 md:p-8 overflow-hidden select-none"
        >
            {/* Tools Overlay (Modal) */}
            {renderToolsOverlay()}

            {showSummary ? renderSummaryScreen() : (
                <>
                {/* Header */}
            <div className="flex items-center justify-between mb-6 max-w-5xl mx-auto w-full px-2">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
                        <Trophy className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-xl md:text-2xl font-black text-white tracking-tight leading-tight flex items-center gap-2">
                            {skillMode === 'SPEAK' ? <><Mic className="w-5 h-5 text-primary" /> Speaking Skill</> : 
                             skillMode === 'LISTEN' ? <><Volume2 className="w-5 h-5 text-primary" /> Listening Skill</> : 
                             skillMode === 'WRITE' ? <><Keyboard className="w-5 h-5 text-primary" /> Writing Skill</> : 
                             skillMode === 'READ' ? <><BookOpen className="w-5 h-5 text-primary" /> Reading Skill</> : 
                             <><RotateCw className="w-5 h-5 text-primary" /> Deep Recall</>}
                        </h2>
                        <div className="flex items-center gap-3 mt-1">
                            <div className="w-32 bg-white/5 h-1.5 rounded-full relative overflow-hidden">
                                <motion.div 
                                    className="absolute inset-y-0 left-0 bg-primary"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progresspct}%` }}
                                />
                            </div>
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">
                                {currentIndex + 1} / {totalWords}
                            </span>
                        </div>
                    </div>
                </div>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={onClose} 
                    className="rounded-full w-12 h-12 hover:bg-white/10 text-white/50 hover:text-white transition-all"
                >
                    <X className="w-8 h-8" />
                </Button>
            </div>

            {/* Stage Container */}
            <div className="flex-1 flex flex-col items-center justify-center relative w-full overflow-y-auto custom-scrollbar px-2 py-4">
                <AnimatePresence mode="wait">
                    {/* Mode: SPEAK (Pronunciation Mastery) */}
                    {skillMode === 'SPEAK' && (
                        <motion.div
                            key={`speak-${currentIndex}`}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 1.1, opacity: 0 }}
                            className="w-full max-w-md flex flex-col items-center text-center space-y-8"
                        >
                            <div className="p-8 md:p-12 bg-white/5 border-2 border-primary/20 rounded-[40px] w-full shadow-2xl overflow-hidden relative">
                                <div className="absolute top-4 left-4">
                                    <Badge className="bg-primary/20 text-primary border-primary/40">Say the word</Badge>
                                </div>
                                
                                <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tighter">
                                    {currentWord.word}
                                </h1>
                                <p className="text-xl font-mono text-white/40 mb-10">/{currentWord.ipa}/</p>
                                
                                <div className="flex flex-col items-center gap-4">
                                    <button 
                                        onClick={startListening}
                                        disabled={isListening || isCorrect !== null}
                                        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 relative ${
                                            isListening ? "bg-primary scale-110 shadow-[0_0_30px_rgba(59,130,246,0.5)]" : 
                                            isCorrect === true ? "bg-emerald-500" :
                                            isCorrect === false ? "bg-rose-500" :
                                            "bg-white/10 hover:bg-white/20"
                                        }`}
                                    >
                                        {isListening ? (
                                            <motion.div 
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ repeat: Infinity, duration: 1 }}
                                            >
                                                <Mic className="w-10 h-10 text-white" />
                                            </motion.div>
                                        ) : isCorrect === true ? <Check className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-white" />}
                                        
                                        {isListening && (
                                            <div className="absolute -inset-2 rounded-full border-2 border-primary animate-ping opacity-50" />
                                        )}
                                    </button>
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                                        {isListening ? "Listening..." : "Tap to speak"}
                                    </p>
                                </div>

                                {transcript && (
                                    <div className="mt-8 p-4 rounded-2xl bg-black/40 border border-white/5 text-left w-full">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">You said:</p>
                                        <p className="text-lg text-white/80 font-medium italic">"{transcript}"</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Mode: LISTEN (Auditory Challenge) */}
                    {skillMode === 'LISTEN' && (
                        <motion.div
                            key={`listen-${currentIndex}`}
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -50, opacity: 0 }}
                            className="w-full max-w-md mx-auto space-y-8"
                        >
                            <div className="text-center">
                                <button 
                                    onClick={() => speak(currentWord.word)}
                                    className="w-28 h-28 rounded-[40px] bg-primary/20 border-2 border-primary/40 flex items-center justify-center mx-auto mb-8 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-primary/10 group"
                                >
                                    <Volume2 className="w-12 h-12 text-primary group-hover:animate-pulse" />
                                </button>
                                <h3 className="text-2xl font-bold text-white mb-2">Select the correct definition you heard</h3>
                                <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Listening Test</p>
                            </div>

                            <div className="grid gap-4 w-full">
                                {quizOptions.map((opt, i) => (
                                    <Button
                                        key={i}
                                        variant="outline"
                                        disabled={isCorrect !== null}
                                        onClick={() => handleQuizOption(opt)}
                                        className={`h-auto min-h-[5rem] text-center px-8 py-6 rounded-[30px] border-2 transition-all flex items-center justify-center gap-6 group hover:scale-[1.02] active:scale-[0.98] ${
                                            isCorrect !== null && opt === currentWord.meaning 
                                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" 
                                                : isCorrect === false && userInput === opt
                                                    ? "bg-rose-500/10 border-rose-500 text-rose-400"
                                                    : "bg-white/5 border-white/5 hover:border-white/20"
                                        }`}
                                    >
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black transition-colors shrink-0 absolute left-6 ${
                                            isCorrect !== null && opt === currentWord.meaning 
                                                ? "bg-emerald-500 text-white" 
                                                : isCorrect === false && userInput === opt
                                                    ? "bg-rose-500 text-white"
                                                    : "bg-white/10 text-white/30 group-hover:bg-primary/20 group-hover:text-primary"
                                        }`}>
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className="text-lg font-bold leading-tight px-10">{opt}</span>
                                    </Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Mode: WRITE (Spelling Master) */}
                    {skillMode === 'WRITE' && (
                        <motion.div
                            key={`write-${currentIndex}`}
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -30, opacity: 0 }}
                            className="w-full max-w-xl"
                        >
                            <div className="bg-[#1c1c1e] border-2 border-white/5 rounded-[50px] p-10 md:p-14 shadow-2xl text-center space-y-8">
                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black uppercase tracking-widest mb-4">
                                        <Keyboard className="w-3.5 h-3.5" /> Translate to English
                                    </div>
                                    <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">
                                        {currentWord.meaning}
                                    </h2>
                                </div>

                                <form onSubmit={handleTypingSubmit} className="space-y-6">
                                    <div className="relative">
                                        <Input
                                            ref={inputRef}
                                            placeholder="Type the word here..."
                                            value={userInput}
                                            onChange={(e) => setUserInput(e.target.value)}
                                            disabled={isCorrect !== null}
                                            className={`h-24 text-4xl text-center font-black rounded-[35px] border-[4px] bg-black/40 transition-all tracking-tighter focus-visible:ring-0 ${
                                                isCorrect === true ? "border-emerald-500 text-emerald-400" : 
                                                isCorrect === false ? "border-rose-500 text-rose-400" : "border-white/5 focus:border-primary"
                                            }`}
                                        />
                                        {showHint && isCorrect === null && (
                                            <motion.p 
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="mt-6 font-mono text-primary/80 text-2xl tracking-[0.4em] font-black"
                                            >
                                                {getHint()}
                                            </motion.p>
                                        )}
                                    </div>

                                    {isCorrect === null && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <Button type="button" variant="ghost" onClick={() => setShowHint(true)} className="h-16 rounded-2xl gap-2 font-black text-white/40 hover:text-white uppercase tracking-widest">
                                                <Lightbulb className="w-5 h-5 text-primary" /> Hint
                                            </Button>
                                            <Button type="submit" className="h-16 rounded-[25px] text-xl font-black shadow-xl shadow-primary/20">
                                                Check
                                            </Button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        </motion.div>
                    )}

                    {/* Mode: READ (Multichoice) */}
                    {skillMode === 'READ' && (
                        <motion.div
                            key={`read-${currentIndex}`}
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 50, opacity: 0 }}
                            className="w-full max-w-md mx-auto"
                        >
                            <div className="text-center mb-10 w-full">
                                <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter mb-4">
                                    {currentWord.word}
                                </h1>
                            </div>

                            <div className="grid gap-4 w-full">
                                {quizOptions.map((opt, i) => (
                                    <Button
                                        key={i}
                                        variant="outline"
                                        disabled={isCorrect !== null}
                                        onClick={() => {
                                            setUserInput(opt);
                                            handleQuizOption(opt);
                                        }}
                                        className={`h-auto min-h-[5rem] text-center px-8 py-6 rounded-[30px] border-2 transition-all flex items-center justify-center gap-6 group hover:scale-[1.02] active:scale-[0.98] relative ${
                                            isCorrect !== null && opt === currentWord.meaning 
                                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" 
                                                : isCorrect !== null && userInput === opt && opt !== currentWord.meaning
                                                    ? "bg-rose-500/10 border-rose-500 text-rose-400"
                                                    : "bg-white/5 border-white/5 hover:border-white/20"
                                        }`}
                                    >
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black transition-colors shrink-0 absolute left-6 ${
                                            isCorrect !== null && opt === currentWord.meaning 
                                                ? "bg-emerald-500 text-white" 
                                                : isCorrect !== null && userInput === opt && opt !== currentWord.meaning
                                                    ? "bg-rose-500 text-white"
                                                    : "bg-white/10 text-white/30 group-hover:bg-primary/20 group-hover:text-primary"
                                        }`}>
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className="text-lg font-bold leading-tight px-10">{opt}</span>
                                    </Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Mode: FLIP (Classic Card) */}
                    {skillMode === 'FLIP' && (
                        <motion.div
                            key={`flip-${currentIndex}`}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 1.2, opacity: 0 }}
                            className="relative w-full max-w-md aspect-[3/4] cursor-pointer perspective-1000"
                            onClick={handleFlip}
                        >
                            <motion.div
                                animate={{ rotateY: isFlipped ? 180 : 0 }}
                                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                                style={{ transformStyle: "preserve-3d" }}
                                className="w-full h-full relative"
                            >
                                {/* Front Card */}
                                <div className="absolute inset-0 bg-gradient-to-br from-[#1c1c1e] to-[#0c0c0e] border-[4px] border-white/5 rounded-[50px] p-10 flex flex-col items-center justify-center text-center backface-hidden shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
                                    <h1 className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tighter leading-tight overflow-hidden break-words w-full">
                                        {currentWord.word}
                                    </h1>
                                    <p className="text-2xl font-mono text-primary/60 mb-12">/{currentWord.ipa}/</p>
                                    <div className="mt-8 text-white/20 animate-bounce flex items-center gap-3 font-black uppercase tracking-[0.3em] text-[10px]">
                                        <RotateCw className="w-5 h-5" /> TAP TO FLIP
                                    </div>
                                </div>
                                {/* Back Card */}
                                <div 
                                    className="absolute inset-0 bg-[#1c1c1e] border-[4px] border-primary/40 rounded-[50px] p-8 flex flex-col shadow-[0_30px_60px_rgba(0,0,0,0.4)]" 
                                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar pr-2 space-y-6">
                                        <div className="text-center space-y-2">
                                            <p className="text-[10px] font-black text-primary/60 uppercase tracking-[0.4em]">English Word</p>
                                            <h2 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase">{currentWord.word}</h2>
                                            <p className="text-xl font-mono text-white/30 tracking-widest">/{currentWord.ipa}/</p>
                                        </div>
                                        
                                        <div className="w-12 h-1 rounded-full bg-white/5 mx-auto" />
                                        
                                        <div className="text-center space-y-2">
                                            <p className="text-[10px] font-black text-emerald-500/60 uppercase tracking-[0.4em]">Vietnamese / Meaning</p>
                                            <p className="text-2xl md:text-3xl font-black text-white/90 leading-tight">
                                                {currentWord.meaning}
                                            </p>
                                        </div>

                                        <div className="flex gap-2 justify-center pt-2">
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={(e) => { e.stopPropagation(); lookupDictionary(); }}
                                                className={`rounded-xl h-10 gap-2 border-white/10 bg-white/5 text-white/60 hover:text-primary transition-all`}
                                            >
                                                {isLoadingDict ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                                                Dictionary
                                            </Button>
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={(e) => { e.stopPropagation(); setShowNotes(true); }}
                                                className={`rounded-xl h-10 gap-2 border-white/10 bg-white/5 text-white/60 hover:text-primary transition-all`}
                                            >
                                                <StickyNote className="w-4 h-4" />
                                                Notes
                                            </Button>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                                        <button onClick={(e) => { e.stopPropagation(); speak(currentWord.word); }} className="w-14 h-14 rounded-2xl bg-white/5 hover:bg-primary/20 text-white/60 hover:text-primary transition-all flex items-center justify-center">
                                            <Volume2 className="w-7 h-7" />
                                        </button>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Mastery Level</p>
                                            <p className="text-xs font-black text-primary uppercase">Level {currentWord.reviewCount || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Panel - Feedback Overlay */}
            <div className="mt-auto pb-12 w-full max-w-5xl mx-auto flex flex-col items-center px-4">
                <AnimatePresence>
                    {isCorrect !== null && (
                        <motion.div 
                            initial={{ y: 200, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className={`w-full max-w-3xl p-8 rounded-[40px] border-[3px] flex flex-col md:flex-row items-center justify-between gap-8 ${
                                isCorrect ? "bg-emerald-500/10 border-emerald-500/30" : "bg-rose-500/10 border-rose-500/30"
                            }`}
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-20 h-20 rounded-[30px] flex items-center justify-center shadow-xl ${isCorrect ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}>
                                    {isCorrect ? <Trophy className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
                                </div>
                                <div className="text-center md:text-left">
                                    <h3 className="text-3xl font-black text-white tracking-tighter mb-2">
                                        {isCorrect ? "EXCELLENT RESULT!" : "KEEP TRYING!"}
                                    </h3>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2">
                                        <span className="text-3xl font-black text-white uppercase tracking-tighter">{currentWord.word}</span>
                                        <div className="w-1 bg-white/10 h-6 hidden md:block" />
                                        <span className="px-4 py-1.5 rounded-xl bg-white/10 text-white/80 font-bold text-base border border-white/10">{currentWord.meaning}</span>
                                        {score !== null && (
                                            <div className={`flex items-center gap-2 px-3 py-1 rounded-xl border ${
                                                isCorrect ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border-rose-500/30"
                                            }`}>
                                                <span className="text-[10px] font-black uppercase">Accuracy:</span>
                                                <span className="text-lg font-black">{score}%</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Quick Tools in Feedback Panel (Modal Triggers) */}
                                    <div className="flex gap-3 mt-4 justify-center md:justify-start">
                                        <Button 
                                            variant="ghost" 
                                            size="sm"
                                            onClick={lookupDictionary}
                                            className={`h-9 rounded-xl gap-2 px-4 transition-all bg-white/5 text-white/40 hover:bg-primary/20 hover:text-primary`}
                                        >
                                            {isLoadingDict ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
                                            <span className="text-[10px] font-black uppercase tracking-widest">Dictionary</span>
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="sm"
                                            onClick={() => setShowNotes(true)}
                                            className={`h-9 rounded-xl gap-2 px-4 transition-all bg-white/5 text-white/40 hover:bg-primary/20 hover:text-primary`}
                                        >
                                            <StickyNote className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Notes</span>
                                        </Button>
                                    </div>
                                </div>
                            </div>

                                {/* Triggers handled globally via overlay logic */}
                            
                            <Button 
                                size="lg" 
                                className={`h-20 px-14 rounded-[30px] text-xl font-black gap-3 shadow-2xl transition-all hover:scale-105 active:scale-95 shrink-0 ${
                                    isCorrect ? "bg-emerald-500 hover:bg-emerald-600" : "bg-rose-500 hover:bg-rose-600"
                                }`} 
                                onClick={() => handleRate(isCorrect ? 'correct' : 'wrong')}
                            >
                                CONTINUE <ArrowRight className="w-6 h-6" />
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Modal Tool Triggers are now handled via overlay state logic */}

                {/* Manual SRS controls for Flip Mode */}
                {skillMode === 'FLIP' && isFlipped && isCorrect === null && (
                    <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {(['again', 'hard', 'good', 'easy'] as const).map(rate => (
                            <Button 
                                key={rate}
                                variant="outline" 
                                onClick={() => handleRate(rate)}
                                className={`h-24 md:h-28 rounded-[35px] border-[3px] flex flex-col items-center justify-center gap-1 transition-all hover:scale-[1.05] shadow-xl ${
                                    rate === 'again' ? "bg-rose-500/5 border-rose-500/40 text-rose-500" :
                                    rate === 'hard' ? "bg-orange-500/5 border-orange-500/40 text-orange-500" :
                                    rate === 'good' ? "bg-emerald-500/5 border-emerald-500/40 text-emerald-500" :
                                    "bg-blue-500/5 border-blue-500/40 text-blue-500"
                                }`}
                            >
                                <span className="text-xl font-black uppercase tracking-widest leading-none">{rate}</span>
                                <span className="text-[10px] font-black opacity-40">SRS ENGINE</span>
                            </Button>
                        ))}
                    </div>
                )}
            </div>

            <p className="text-[11px] font-black text-white/5 uppercase tracking-[0.6em] text-center pb-6">
                TuneTrek 4-Skill Mastery System v3.0
            </p>
                </>
            )}
        </motion.div>
    );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${className}`}>
            {children}
        </div>
    );
}
