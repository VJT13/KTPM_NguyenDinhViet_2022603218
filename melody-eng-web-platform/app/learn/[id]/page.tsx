"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, SkipForward, Check, X, Home, Play, Pause, RotateCcw, RefreshCw, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { songsApi, type Song, type Lyric } from "@/lib/api";
import { ModeSelectionScreen, type GameMode } from "@/components/ModeSelectionScreen";
import { DifficultySelector, type Difficulty } from "@/components/DifficultySelector";
import { GameHeader } from "@/components/GameHeader";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";
import { CompletionScreen } from "@/components/CompletionScreen";
import { QuizService, DIFFICULTY_SETTINGS } from "@/lib/quizService";
import { MusicAnalysisMode } from "@/components/MusicAnalysisMode";
import { ShadowSingingMode } from "@/components/ShadowSingingMode";

interface BlankWord {
  lineIndex: number;
  wordIndex: number;
  correctAnswer: string;
  time: number;
  options?: string[];
  powerUpReward?: 'hint' | 'freeze' | 'doubleStars' | 'skip';
}

interface Answer {
  text: string;
  isCorrect: boolean | null;
}


export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const [song, setSong] = useState<Song | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();
  const { stats, addXP, incrementWordsCorrect, completeSong: completeSongStats } = useUser();
  const [isSongCompleted, setIsSongCompleted] = useState(false);

  // Mode & Difficulty Selection
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);



  // YouTube Player
  const [player, setPlayer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playerStyle, setPlayerStyle] = useState<React.CSSProperties>({ display: 'none' });

  // Player Follower Logic: Measurement and Alignment
  useEffect(() => {
    if (!selectedMode || (selectedMode !== "analysis" && !selectedDifficulty)) {
      setPlayerStyle({ display: 'none' });
      return;
    }

    const updatePosition = () => {
      // Find the active anchor for the current mode
      let anchor = document.getElementById("player-anchor");
      
      // Fallback for Fill/Listen modes which use a placeholder inside the LearnPage layout
      if (!anchor) {
        anchor = document.getElementById("player-placeholder");
      }

      if (!anchor) {
        setPlayerStyle(prev => ({ ...prev, opacity: 0 }));
        return;
      }

      const rect = anchor.getBoundingClientRect();
      setPlayerStyle({
        position: 'fixed',
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        display: 'block',
        zIndex: 20,
        transition: 'all 0.3s ease-out',
        pointerEvents: selectedMode === "analysis" ? 'auto' : 'none',
        borderRadius: '0.75rem',
        overflow: 'hidden',
        opacity: 1
      });
    };

    updatePosition();
    // Use both interval and resize for maximum robustness
    const interval = setInterval(updatePosition, 100);
    window.addEventListener('resize', updatePosition);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updatePosition);
    };
  }, [selectedMode, selectedDifficulty]);

  // Game State
  const [blanks, setBlanks] = useState<BlankWord[]>([]);
  const [currentBlankIndex, setCurrentBlankIndex] = useState(0);
  const [userInput, setUserInput] = useState<Record<number, string>>({});
  const [wrongAttempts, setWrongAttempts] = useState<Record<number, number>>({});
  const [revealedBlanks, setRevealedBlanks] = useState<Set<number>>(new Set());
  const [currentInput, setCurrentInput] = useState("");

  // Scoring & Combo
  const [score, setScore] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [comboBarProgress, setComboBarProgress] = useState(100);
  const [timerProgress, setTimerProgress] = useState(100);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState<number | null>(null);
  const [filledWordsHistory, setFilledWordsHistory] = useState<Array<{ blankIndex: number; lineIndex: number; time: number }>>([]);
  const [wrongWordsSet, setWrongWordsSet] = useState<Set<number>>(new Set()); // Track wrong WORDS (not chars);

  // Star Words & Power-Ups
  const [starWordIndices, setStarWordIndices] = useState<Set<number>>(new Set());
  const [claimedStarWords, setClaimedStarWords] = useState<Set<number>>(new Set());

  // Active Power-Ups
  const [activePowerUps, setActivePowerUps] = useState<{
    timeFreeze?: { endTime: number };
    scoreMultiplier?: { multiplier: number; remainingWords: number };
  }>({});

  // Shop & Currency - now uses global stats.totalStars
  const [isShopOpen, setIsShopOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const revealedBlanksRef = useRef(revealedBlanks);
  const currentBlankIndexRef = useRef(currentBlankIndex);
  const comboMultiplierRef = useRef(comboMultiplier);
  const activePowerUpsRef = useRef(activePowerUps);
  const isReplayingRef = useRef(false); // Guard: suppress auto-pause during replay seeks

  // Sync refs with state
  useEffect(() => {
    revealedBlanksRef.current = revealedBlanks;
    currentBlankIndexRef.current = currentBlankIndex;
    comboMultiplierRef.current = comboMultiplier;
    activePowerUpsRef.current = activePowerUps;
  }, [revealedBlanks, currentBlankIndex, comboMultiplier, activePowerUps]);

  // Restart timer when switching blanks manually (if paused)
  useEffect(() => {
    if (!isPlaying && blanks.length > 0) {
      startQuestionTimer();
    }
  }, [currentBlankIndex]);

  // Song Completion Check
  useEffect(() => {
    if (blanks.length > 0 && correctCount === blanks.length && !isSongCompleted) {
      setIsSongCompleted(true);
      
      const accuracy = Math.max(0, Math.round(((blanks.length - wrongCount) / blanks.length) * 100));
      
      if (song) {
        completeSongStats(song._id, score, accuracy);
      }
      addXP(100); // Song completion bonus
      console.log("Song Completed! Accuracy:", accuracy);
    }
  }, [correctCount, blanks.length, isSongCompleted]);

  // Fetch song data
  useEffect(() => {
    const fetchSong = async () => {
      try {
        const data = await songsApi.getById(params.id as string);
        setSong(data);
      } catch (error) {
        console.error("Failed to fetch song:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSong();
  }, [params.id]);

  // Generate blanks using QuizService
  useEffect(() => {
    if (!song || !selectedDifficulty || !selectedMode) return;

    const generateQuiz = async () => {
      try {
        const data = await QuizService.generateQuiz(song, selectedDifficulty, selectedMode);
        setBlanks(data.blanks);
      } catch (error) {
        console.error("Failed to generate quiz:", error);
      }
    };

    generateQuiz();
  }, [song, selectedDifficulty, selectedMode]);

  // Load YouTube IFrame API
  useEffect(() => {
    if (!song || typeof window === "undefined" || !selectedMode || (selectedMode !== "fill" && selectedMode !== "listen" && selectedMode !== "analysis" && selectedMode !== "shadow")) return;

    let retryCount = 0;
    const maxRetries = 10;

    const loadYouTubeAPI = () => {
      // Check if script already exists
      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');

      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }

      // Set up API ready callback
      (window as any).onYouTubeIframeAPIReady = () => {
        console.log("YouTube API ready");
        initializePlayer();
      };

      // If API already loaded, initialize immediately
      if ((window as any).YT && (window as any).YT.Player) {
        console.log("YouTube API already loaded");
        initializePlayer();
      }
    };

    function initializePlayer() {
      if (!song) return;

      const element = document.getElementById("youtube-player");
      if (!element) {
        console.warn("Player element not found, retrying...");
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(initializePlayer, 200);
        }
        return;
      }

      try {
        console.log("Initializing player with videoId:", song.youtubeId);
        const ytPlayer = new (window as any).YT.Player("youtube-player", {
          height: "100%",
          width: "100%",
          videoId: song.youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0, // Disable controls to prevent seeking
            modestbranding: 1,
            rel: 0,
            fs: 0, // Disable fullscreen to keep user in learning mode
            disablekb: 1, // Disable keyboard controls
          },
          events: {
            onReady: (event: any) => {
              console.log("✅ YouTube player ready!");
              setPlayer(event.target);
            },
            onStateChange: (event: any) => {
              console.log("Player state:", event.data);
              if (event.data === (window as any).YT.PlayerState.PLAYING) {
                setIsPlaying(true);
              } else if (event.data === (window as any).YT.PlayerState.PAUSED) {
                setIsPlaying(false);
              }
            },
            onError: (event: any) => {
              console.error("❌ YouTube player error:", event.data);
              alert(`YouTube Error: ${event.data}. Please check video ID: ${song.youtubeId}`);
            },
          },
        });
      } catch (error) {
        console.error("Error initializing YouTube player:", error);
      }
    }

    loadYouTubeAPI();

    return () => {
      if (player && player.destroy) {
        try {
          player.destroy();
        } catch (e) {
          console.error("Error destroying player:", e);
        }
      }
    };
  }, [song, selectedMode]);

  // Update current time
  useEffect(() => {
    if (!player || !isPlaying) return;

    const interval = setInterval(() => {
      if (player && player.getCurrentTime) {
        const time = player.getCurrentTime();
        setCurrentTime(time);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [player, isPlaying]);

  // Auto-pause detection - plays until the next line starts
  useEffect(() => {
    if (!player || !song || !blanks.length || currentBlankIndex >= blanks.length || !isPlaying) return;

    // Skip auto-pause while contextual replay is in progress
    if (isReplayingRef.current) return;

    const currentBlank = blanks[currentBlankIndex];
    const lineIndex = currentBlank.lineIndex;

    // Determine pause time: start of next line, or end of song
    let pauseTime;
    if (lineIndex < song.lyrics.length - 1) {
      // Pause at the start of the next line
      pauseTime = song.lyrics[lineIndex + 1].time;
    } else {
      // For the last line, let it play until near the end
      pauseTime = song.duration - 0.5;
    }

    // Check if we reached the pause time
    // Use a small window to catch the time
    if (currentTime >= pauseTime && currentTime < pauseTime + 0.5) {
      player.pauseVideo();
      startQuestionTimer();

      // Auto-focus the current blank input
      setTimeout(() => {
        const input = document.getElementById(`blank-${currentBlankIndex}`) as HTMLInputElement;
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [currentTime, currentBlankIndex, blanks, player, isPlaying, song]);

  // Stop timer when video is playing
  useEffect(() => {
    if (isPlaying && timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      setTimerProgress(100);
    }
  }, [isPlaying]);

  if (!isClient) return null; // Prevent hydration mismatch

  // Timer countdown for current question
  const startQuestionTimer = () => {
    // Clear existing timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    setTimerProgress(100);

    const settings = DIFFICULTY_SETTINGS[selectedDifficulty!];
    const updateInterval = 100; // ms
    const totalSteps = settings.timePerBlank / updateInterval;
    const decayPerStep = 100 / totalSteps;

    timerIntervalRef.current = setInterval(() => {
      setTimerProgress((prev) => {
        const isRevealed = revealedBlanksRef.current.has(currentBlankIndexRef.current);
        const currentCombo = comboMultiplierRef.current;
        const currentPowerUps = activePowerUpsRef.current;

        // Check for Time Freeze
        if (currentPowerUps.timeFreeze && currentPowerUps.timeFreeze.endTime > Date.now()) {
          return prev; // Freeze timer
        }

        // Extreme Difficulty Scaling
        if (prev <= 0) {
          // Exponential drain based on combo level
          // Base: 0.2, Combo 7+: 0.2 * combo^1.5 (e.g., 10x combo = 6.3% drain per tick)
          const drainAmount = currentCombo >= 7
            ? 0.2 * Math.pow(currentCombo, 1.5)
            : 0.2 * (1 + (currentCombo - 1) * 0.5);
          reduceComboBar(drainAmount);
          return 0;
        }

        // Timer Speed Scaling
        // Combo 7+: 5x speed
        // Below 7: Gradual scaling
        let comboSpeedFactor;
        // Harder Scaling: 1.0 -> 1.4 -> 1.8 ... increases by 0.4 per combo level
        comboSpeedFactor = 1 + ((currentCombo - 1) * 0.4);

        const revealMultiplier = isRevealed ? 5 : 1;
        const newProgress = prev - (decayPerStep * revealMultiplier * comboSpeedFactor);

        return Math.max(0, newProgress);
      });
    }, updateInterval);
  };

  const handleTimeUp = () => {
    if (!isPlaying) {
      setComboBarProgress(0); // Strict Penalty: Lose entire bar
      setComboMultiplier(1);
      // Timer loop: fail -> penalty -> restart timer
      startQuestionTimer();
    }
  };

  const calculateSpeedBonus = (timeMs: number): number => {
    const seconds = timeMs / 1000;
    if (seconds < 2) return 2.0;
    if (seconds < 4) return 1.5;
    if (seconds < 6) return 1.2;
    return 1.0;
  };

  const increaseComboBar = (amount: number) => {
    setComboBarProgress((prev) => Math.min(100, prev + amount));
  };

  const reduceComboBar = (amount: number) => {
    setComboBarProgress((prev) => {
      const newProgress = Math.max(0, prev - amount);
      if (newProgress === 0) {
        setComboMultiplier(1);
      }
      return newProgress;
    });
  };

  // Power-Up Activation Handlers Removed

  const togglePlayPause = () => {
    if (!player) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  const replaySentence = () => {
    if (!player) return;
    const time = player.getCurrentTime?.() || 0;
    isReplayingRef.current = true;
    player.seekTo(Math.max(0, time - 10), true);
    player.playVideo();
    setTimeout(() => { isReplayingRef.current = false; }, 1500);
  };

  const contextualReplay = (targetLineIndex: number, targetTime?: number) => {
    if (!player || !song) return;

    // Seek to a target time (if provided) or line start, with lead-in and play.
    // Uses isReplayingRef to temporarily suppress auto-pause so the video
    // has time to actually seek and start playing before pause detection kicks in.
    let seekTime;
    if (targetTime !== undefined) {
      seekTime = Math.max(0, targetTime);
    } else {
      seekTime = Math.max(0, song.lyrics[targetLineIndex]?.time ?? 0);
    }

    console.log(`🔄 Contextual Replay: seeking to ${targetTime !== undefined ? targetTime + 's' : 'line ' + targetLineIndex} at ${seekTime}s`);

    // Activate replay guard — suppress auto-pause for 1.5s to let seek complete
    isReplayingRef.current = true;
    player.seekTo(seekTime, true);
    player.playVideo();

    setTimeout(() => {
      isReplayingRef.current = false;
    }, 1500);
  };

  const restartSong = () => {
    if (!player) return;
    player.seekTo(0, true);
    setCurrentBlankIndex(0);
    setUserInput({});
    setWrongAttempts({});
    setRevealedBlanks(new Set());
    setScore(0);
    setComboMultiplier(1);
    setComboBarProgress(100);
    setTimeout(() => player.playVideo(), 300);
  };

  // Character-by-character input validation
  const handleCharacterInput = (blankIndex: number, char: string) => {
    const blank = blanks[blankIndex];
    if (!blank) return;

    const correctAnswer = blank.correctAnswer.toLowerCase();
    const currentUserInput = (userInput[blankIndex] || "").toLowerCase();
    const nextExpected = correctAnswer[currentUserInput.length];

    if (char.toLowerCase() === nextExpected) {
      // Correct character
      const newInput = currentUserInput + char.toLowerCase();
      setUserInput({ ...userInput, [blankIndex]: newInput });

      // Check if word is complete
      if (newInput === correctAnswer) {
        // Word completed!
        setCorrectCount((prev) => prev + 1);
        incrementWordsCorrect(1);
        // Diminishing XP: Higher combo = Less XP (Risk vs Reward)
        const xpAmount = Math.max(2, 10 - Math.floor(comboMultiplier / 2));
        addXP(xpAmount);

        const timeSpent = questionStartTime ? Date.now() - questionStartTime : 0;
        const settings = DIFFICULTY_SETTINGS[selectedDifficulty!];
        const isFast = timeSpent < settings.comboThreshold;

        if (isFast) {
          // Unlimited Combo Scaling
          const newMultiplier = comboMultiplier + 1;
          setComboMultiplier(newMultiplier);

          // Diminishing Combo Growth: Harder to maintain high combos
          const growthAmount = comboMultiplier >= 5 ? 20 / (1 + (comboMultiplier - 4) * 0.5) : 20;
          increaseComboBar(growthAmount);
        } else {
          // Diminishing Growth for normal speed too
          const growthAmount = comboMultiplier >= 5 ? 10 / (1 + (comboMultiplier - 4) * 0.5) : 10;
          increaseComboBar(growthAmount);
        }

        const speedBonus = calculateSpeedBonus(timeSpent);
        const basePoints = 100;

        // Apply active score multiplier if exists
        let finalMultiplier = comboMultiplier;
        if (activePowerUps.scoreMultiplier && activePowerUps.scoreMultiplier.remainingWords > 0) {
          finalMultiplier *= activePowerUps.scoreMultiplier.multiplier;
          console.log(`Applying Score Multiplier: ${activePowerUps.scoreMultiplier.multiplier}x (Remaining: ${activePowerUps.scoreMultiplier.remainingWords})`);
          // Decrement remaining words
          setActivePowerUps(prev => ({
            ...prev,
            scoreMultiplier: {
              ...prev.scoreMultiplier!,
              remainingWords: prev.scoreMultiplier!.remainingWords - 1
            }
          }));
        }

        const points = Math.floor(basePoints * finalMultiplier * speedBonus);
        setScore((prev) => prev + points);

        // Record filled word in history
        const currentBlank = blanks[blankIndex];
        setFilledWordsHistory(prev => [...prev, {
          blankIndex,
          lineIndex: currentBlank.lineIndex,
          time: currentBlank.time
        }]);



        // Clear timer and move to next blank
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
        setTimerProgress(100);

        // Move to next blank — use local blankIndex to avoid state race conditions
        const nextBlankIndex = blankIndex + 1;
        const currentBlankStruct = blanks[blankIndex];
        const nextBlankStruct = nextBlankIndex < blanks.length ? blanks[nextBlankIndex] : null;

        // Check if next blank is in the same line
        const isSameLine = nextBlankStruct && nextBlankStruct.lineIndex === currentBlankStruct.lineIndex;

        // Advance the blank index immediately so UI updates
        setCurrentBlankIndex(nextBlankIndex);

        // Focus the next input
        setTimeout(() => {
          if (nextBlankIndex < blanks.length) {
            const nextInput = document.getElementById(`blank-${nextBlankIndex}`) as HTMLInputElement;
            if (nextInput) {
              nextInput.focus();
              nextInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        }, 50);

        if (nextBlankStruct) {
          // Requirement: Seek back 5 seconds from the *current* answer's time for context
          const leadInTime = Math.max(0, currentBlankStruct.time - 5);
          contextualReplay(currentBlankStruct.lineIndex, leadInTime);
        } else {
          // Last word of the song: Replay the last 5s so the user hears the ending context
          const leadInTime = Math.max(0, currentBlankStruct.time - 5);
          contextualReplay(currentBlankStruct.lineIndex, leadInTime);
        }
      }
    } else {
      // Wrong character - reject it, track per-word, reduce timer
      // Only count as a new "wrong word" if this blank hasn't been counted yet
      if (!wrongWordsSet.has(blankIndex)) {
        setWrongCount((prev) => prev + 1);
        setWrongWordsSet(prev => new Set([...prev, blankIndex]));
      }
      const attempts = (wrongAttempts[blankIndex] || 0) + 1;
      setWrongAttempts({ ...wrongAttempts, [blankIndex]: attempts });

      // Consume Double Score charge on wrong answer
      if (activePowerUps.scoreMultiplier && activePowerUps.scoreMultiplier.remainingWords > 0) {
        setActivePowerUps(prev => ({
          ...prev,
          scoreMultiplier: {
            ...prev.scoreMultiplier!,
            remainingWords: prev.scoreMultiplier!.remainingWords - 1
          }
        }));
      }

      // Strict Penalty: Reset Combo to 1 and Bar to 0
      setComboMultiplier(1);
      setComboBarProgress(0);

      // Show hint after 5 wrong attempts (don't auto-fill or auto-move)
      // Only for non-hard modes as requested
      if (attempts >= 5 && (selectedDifficulty === 'beginner' || selectedDifficulty === 'intermediate')) {
        setRevealedBlanks(new Set([...revealedBlanks, blankIndex]));
      }
    }
  };



  const handleOptionSelect = (option: string) => {
    if (currentBlankIndex >= blanks.length) return;

    const blank = blanks[currentBlankIndex];
    if (!blank) return;

    const isCorrect = option.toLowerCase() === blank.correctAnswer.toLowerCase();

    // Strict Mode for Listen: One shot only
    if (selectedMode === 'listen') {
      if (isCorrect) {
        // Correct: Add score, combo, etc. logic same as handleInput
        const timeSpent = questionStartTime ? Date.now() - questionStartTime : 0;
        const speedBonus = calculateSpeedBonus(timeSpent);
        const basePoints = 100;
        const isFast = timeSpent < DIFFICULTY_SETTINGS[selectedDifficulty!].comboThreshold;

        // Unified combo: unlimited scaling like Fill mode
        if (isFast) {
          const newMultiplier = comboMultiplier + 1;
          setComboMultiplier(newMultiplier);
          const growthAmount = comboMultiplier >= 5 ? 20 / (1 + (comboMultiplier - 4) * 0.5) : 20;
          increaseComboBar(growthAmount);
        } else {
          const growthAmount = comboMultiplier >= 5 ? 10 / (1 + (comboMultiplier - 4) * 0.5) : 10;
          increaseComboBar(growthAmount);
        }

        let finalMultiplier = comboMultiplier;

        // Check if power-up active
        if (activePowerUps.scoreMultiplier && activePowerUps.scoreMultiplier.remainingWords > 0) {
          finalMultiplier *= activePowerUps.scoreMultiplier.multiplier;
          setActivePowerUps(prev => ({
            ...prev,
            scoreMultiplier: {
              ...prev.scoreMultiplier!,
              remainingWords: prev.scoreMultiplier!.remainingWords - 1
            }
          }));
        }

        const points = Math.floor(basePoints * finalMultiplier * speedBonus);
        setScore(prev => prev + points);
        setCorrectCount(prev => prev + 1);
        incrementWordsCorrect(1); // Bug #9 fix: track words correct for quests

        // Mark as correct in UI
        setUserInput(prev => ({ ...prev, [currentBlankIndex]: blank.correctAnswer }));
        setWrongAttempts(prev => ({ ...prev, [currentBlankIndex]: 0 }));
      } else {
        // WRONG: User failed.
        // Requirement: Fill with CORRECT answer but mark as RED.
        setUserInput(prev => ({ ...prev, [currentBlankIndex]: blank.correctAnswer })); // Fill correct
        setWrongAttempts(prev => ({ ...prev, [currentBlankIndex]: 1 })); // Mark as failed

        setComboMultiplier(1);
        setWrongCount(prev => prev + 1);
      }

      // Record History
      setFilledWordsHistory(prev => [...prev, {
        blankIndex: currentBlankIndex,
        lineIndex: blank.lineIndex,
        time: blank.time
      }]);

      // Move to next blank regardless of outcome
      const nextIndex = currentBlankIndex + 1;
      setCurrentBlankIndex(nextIndex);

      // Stop timer for this blank
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setTimerProgress(100);

      // Auto-continue video and contextual replay
      setTimeout(() => {
        // Requirement: Seek back 5 seconds from the current answer's time for context
        const leadInTime = Math.max(0, blank.time - 5);
        contextualReplay(blank.lineIndex, leadInTime);
        
        if (nextIndex >= blanks.length) {
          player?.playVideo();
        }
      }, 500);

    }
  };

  const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>, blankIndex: number) => {
    // Only handle Backspace here if needed, or other control keys
    // Character input is now handled by onChange for better responsiveness
    /* 
    if (e.key === "Backspace") {
      // Backspace is handled by onChange logic naturally or we can intercept here if we need specific logic
      // But standard input behavior is fine usually
    }
    */
  };

  if (!song) return null;

  const renderLyricWithBlanks = (line: Lyric, lineIndex: number) => {
    const words = line.text.split(/\s+/);

    return (
      <div className="flex flex-wrap items-center gap-2">
        {words.map((word, wordIndex) => {
          const blankIndex = blanks.findIndex(
            (b) => b.lineIndex === lineIndex && b.wordIndex === wordIndex
          );

          if (blankIndex !== -1) {
            const blank = blanks[blankIndex];
            const correctAnswer = blank.correctAnswer;
            const currentUserInput = userInput[blankIndex] || "";
            const isRevealed = revealedBlanks.has(blankIndex);
            const isCompleted = currentUserInput.toLowerCase() === correctAnswer.toLowerCase();
            const isCurrent = blankIndex === currentBlankIndex;
            const attempts = wrongAttempts[blankIndex] || 0;
            const isStarWord = starWordIndices.has(blankIndex);
            const starClaimed = claimedStarWords.has(blankIndex);
            const hasPowerUpReward = blank.powerUpReward && attempts === 0 && !isCompleted;

            // Power-up icon mapping
            const getPowerUpIcon = (type: string) => {
              switch (type) {
                case 'comboRestore': return '🔄';
                case 'timeFreeze': return '⏸️';
                case 'score2x': return '2️⃣';
                case 'score3x': return '3️⃣';
                default: return '🎁';
              }
            };

            return (
              <div key={wordIndex} className="relative inline-flex items-center">
                {/* Quizlet-style Power-Up Reward Badge */}
                {hasPowerUpReward && (
                  <div className="absolute -top-3 -right-2 z-10">
                    <div className="relative">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg animate-bounce">
                        <span className="text-sm">{getPowerUpIcon(blank.powerUpReward!)}</span>
                      </div>
                      <div className="absolute inset-0 rounded-full bg-yellow-400/50 animate-ping"></div>
                    </div>
                  </div>
                )}
                <Input
                  id={`blank-${blankIndex}`}
                  value={currentUserInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Handle character input via change event
                    if (val.length > currentUserInput.length) {
                      // Character added
                      const char = val.slice(-1);
                      if (!isCompleted) {
                        handleCharacterInput(blankIndex, char);
                      }
                    } else if (val.length < currentUserInput.length) {
                      // Character removed (Backspace handled naturally by value sync, but we want strict control)
                      // If we want to allow backspace:
                      setUserInput({ ...userInput, [blankIndex]: val });
                    }
                  }}
                  onKeyDown={(e) => !isCompleted && handleInputKeyPress(e, blankIndex)}
                  onClick={() => setCurrentBlankIndex(blankIndex)}
                  className={`h-8 text-center font-medium transition-all ${isCompleted
                    ? (attempts > 0 && selectedMode === 'listen')
                      ? "bg-red-500/10 border-red-500 text-red-500 w-auto min-w-[80px]" // Correct but failed (Listen mode)
                      : "bg-emerald-500/20 border-emerald-500 text-emerald-400 w-auto min-w-[80px]" // True success
                    : isRevealed
                      ? "bg-amber-500/10 border-amber-500 border-2 w-auto min-w-[80px] placeholder:text-amber-400/25"
                      : isCurrent
                        ? "bg-primary/10 border-primary border-2 w-auto min-w-[80px]"
                        : attempts > 0
                          ? "bg-red-500/10 border-red-500/50 w-auto min-w-[80px]"
                          : "bg-secondary border-border w-auto min-w-[80px]"
                    }`}
                  style={{ width: `${Math.max(correctAnswer.length * 16, 80)}px` }}
                  placeholder={isRevealed ? correctAnswer : (isCurrent ? "..." : "___")}
                  disabled={isCompleted}
                  autoFocus={isCurrent}
                // Removed readOnly to allow typing while video plays
                />


                {attempts > 0 && !isCompleted && !isRevealed && selectedMode !== 'listen' && (
                  <span className="ml-1 text-xs text-red-400">
                    {attempts}/5
                  </span>
                )}
              </div>
            );
          } else {
            return (
              <span key={wordIndex} className="text-foreground">
                {word}
              </span>
            );
          }
        })}
      </div>
    );
  };



  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading song...</p>
        </div>
      </div>
    );
  }

  if (!song) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-foreground mb-4">Song not found</h2>
          <Link href="/browse">
            <Button>← Back to Browse</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Game finished
  if (currentBlankIndex >= blanks.length && blanks.length > 0) {
    const correctAnswers = Object.values(userInput).filter((input, idx) =>
      input.toLowerCase() === blanks[idx]?.correctAnswer.toLowerCase()
    ).length;
    const accuracy = Math.max(0, Math.round(((blanks.length - wrongCount) / blanks.length) * 100));
    const percentage = accuracy;

    // Check for new record
    const currentHighScore = stats.songScores[song._id] || 0;
    const isNewRecord = score > currentHighScore;

    return (
      <CompletionScreen
        score={score}
        accuracy={accuracy}
        maxCombo={comboMultiplier} // Ideally should track max combo separately, but current is fine for now if it doesn't reset at end
        correctCount={correctAnswers}
        wrongCount={wrongCount}
        totalBlanks={blanks.length}
        songTitle={song.title}
        artist={song.artist}
        isNewRecord={isNewRecord}
        onReplay={() => window.location.reload()}
        onBack={() => router.push("/browse")}
      />
    );
  }


  // Main game view
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background" suppressHydrationWarning>
      {!selectedMode ? (
        <ModeSelectionScreen onSelect={(mode) => setSelectedMode(mode)} />
      ) : (selectedMode === "fill" || selectedMode === "listen" || selectedMode === "shadow") && !selectedDifficulty ? (
        <DifficultySelector
          onSelect={(difficulty) => setSelectedDifficulty(difficulty)}
          onBack={() => setSelectedMode(null)}
        />
      ) : selectedMode === "shadow" ? (
        <ShadowSingingMode song={song} difficulty={selectedDifficulty as any} player={player} />
      ) : selectedMode === "analysis" ? (
        <MusicAnalysisMode song={song} player={player} />
      ) : (
        <>
          {/* Game Header */}
          <div className="flex-shrink-0">
            <GameHeader
              score={score}
              gapsTotal={blanks.length}
              gapsFilled={currentBlankIndex}
              comboMultiplier={comboMultiplier}
              comboBarProgress={comboBarProgress}
              timerProgress={timerProgress}
              correctCount={correctCount}
              wrongCount={wrongCount}
            />
          </div>

          {/* Main Content — fills remaining space below header */}
          <div className="flex-1 overflow-hidden">
            <div className="h-full container mx-auto px-4 py-2">
              <div className="h-full grid lg:grid-cols-[40%_60%] gap-4">

                {/* Left: Video + Controls */}
                <div className="flex flex-col gap-3 min-h-0">
                  <Card className="overflow-hidden border-2 border-border cursor-pointer flex-shrink-0" onClick={togglePlayPause}>
                    <div className="aspect-video bg-black relative pointer-events-none">
                      {/* The player div is now managed centrally. We'll show it here only for Fill/Listen modes. */}
                      <div id="player-placeholder" className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-500 text-xs">
                         Video will appear here
                      </div>
                    </div>
                    <div className="px-4 py-2 bg-secondary/50">
                      <h2 className="text-base font-bold text-foreground truncate">{song.title}</h2>
                      <p className="text-xs text-muted-foreground">{song.artist}</p>
                    </div>
                  </Card>

                  {/* Video Controls */}
                  <Card className="p-3 border-2 border-border flex-shrink-0">
                    <div className="grid grid-cols-2 gap-2">
                      <Button onClick={togglePlayPause} variant="outline" className="w-full h-9 text-sm">
                        {isPlaying ? (
                          <><Pause className="h-4 w-4 mr-1.5" />Pause</>
                        ) : (
                          <><Play className="h-4 w-4 mr-1.5" />Play</>
                        )}
                      </Button>
                      <Button onClick={replaySentence} variant="outline" className="w-full h-9 text-sm">
                        <RotateCcw className="h-4 w-4 mr-1.5" />
                        {selectedMode === 'listen' ? "Restart" : "Replay -10s"}
                      </Button>
                    </div>
                  </Card>
                </div>

                {/* Right: Lyrics — fills remaining height */}
                <div className="flex flex-col min-h-0">
                  <Card className={`flex-1 overflow-y-auto hide-scrollbar border-2 border-border p-4 ${selectedMode === 'listen' ? 'pb-40' : ''}`}>
                    <div className="space-y-2">
                      {song.lyrics.map((line, index) => {
                        const isCurrentLine = currentTime >= line.time &&
                          (index === song.lyrics.length - 1 || currentTime < song.lyrics[index + 1].time);

                        return (
                          <div
                            key={index}
                            className={`text-base leading-relaxed p-3 rounded-lg transition-all duration-300 ${isCurrentLine
                              ? "bg-primary/20 border-l-4 border-primary scale-105"
                              : "bg-transparent opacity-70"
                              }`}
                          >
                            {renderLyricWithBlanks(line, index)}
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </div>

          {/* Invisible Player Container when not in standard view (handled above, but we need the player in DOM regardless for analysis/shadow if they don't render it) */}
          <div className="hidden">
             <div id="youtube-player-hidden" className="w-0 h-0"></div>
          </div>
        </>
      )}

      {/* Choice Board (Fixed Bottom) for Listen Mode */}
      {selectedMode === 'listen' && !isSongCompleted && selectedDifficulty && (
        <div className="flex-shrink-0 border-t-2 border-primary/20 bg-background/95 backdrop-blur-md p-3 z-40">
          <div className="container mx-auto max-w-4xl">
            {currentBlankIndex < blanks.length ? (
              <div className="grid grid-cols-2 gap-3">
                {blanks[currentBlankIndex]?.options?.map((option, idx) => (
                  <Button
                    key={idx}
                    onClick={() => handleOptionSelect(option)}
                    variant="outline"
                    className="h-14 text-base font-bold border-2 hover:bg-primary hover:text-primary-foreground transform active:scale-95 transition-all"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground p-3 text-sm">
                Wait for next blank...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Persistent YouTube Player Container */}
      {(selectedMode === "analysis" || (selectedMode && selectedDifficulty)) && (
        <div 
          className="fixed transition-all duration-300 border-2 border-white/20 shadow-2xl overflow-hidden rounded-xl"
          style={playerStyle}
        >
          <div id="youtube-player" className="w-full h-full"></div>
        </div>
      )}
    </div>
  );
}
