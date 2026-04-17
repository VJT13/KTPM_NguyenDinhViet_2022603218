"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Gamification Power-Up Inventory Removed for MVP

export interface Quest {
    id: number;
    title: string;          // key for translation
    description: string;    // key for translation
    type: 'daily' | 'weekly' | 'achievement' | 'special';
    iconType: 'music' | 'target' | 'users' | 'clock' | 'flame' | 'trophy' | 'star' | 'zap' | 'headphones' | 'sparkles' | 'gift' | 'calendar' | 'crown' | 'book';
    reward: number;
    xpReward: number;       // XP earned on claim for leveling up
    progress: number;
    target: number;
    status: 'locked' | 'in_progress' | 'claimable' | 'claimed';
    route?: string;         // URL path for "Go" button navigation
}

export interface UserStats {
    level: number;
    currentXP: number;
    maxXP: number;
    wordsCorrect: number;
    songsCompleted: number;
    streakDays: number;
    totalStars: number;
    quests: Quest[];
    lastDailyReset: string;
    lastWeeklyReset: string;
    checkInHistory: string[]; // ISO date strings of days checked in
    songScores: Record<string, number>;
    songCompletion: Record<string, number>; // Highest completion percentage (0-100)
    completedMilestones: number[]; // Array of milestone IDs
    vocabCollection: VocabItem[];  // Personal vocabulary collection
}

export interface VocabItem {
    word: string;
    meaning: string;
    ipa: string;
    songId: string;
    songTitle: string;
    addedAt: string;
    language?: 'en' | 'ko' | 'ja' | 'zh';  // Target language
    // SRS Data
    nextReview?: string;    // ISO date
    interval?: number;      // days
    easeFactor?: number;    // default 2.5
    reviewCount?: number;   // tally of reviews
    notes?: string;         // user notes
}

interface UserContextType {
    stats: UserStats;
    addXP: (amount: number) => void;
    incrementWordsCorrect: (count: number) => void;
    completeSong: (songId: string, score: number, accuracy: number) => void;
    addStars: (amount: number) => void;
    spendStars: (amount: number) => boolean;
    claimQuest: (id: number) => void;
    claimDailyCheckIn: () => void;
    claimMilestone: (id: number, stars: number, xp: number) => void;
    getRank: (level: number) => { name: string, color: string, icon: any };
    addVocab: (item: VocabItem) => void;
    removeVocab: (word: string, songId: string) => void;
    updateVocabReview: (word: string, songId: string, performance: 'again' | 'hard' | 'good' | 'easy') => void;
    updateVocabNote: (word: string, songId: string, note: string) => void;
    isInitialized: boolean;
    // Song Pack / Unlock
    unlockedSongIds: Set<string>;
    purchasedPackIds: Set<string>;
    isSongUnlocked: (songId: string, isFree?: boolean, isFreeOfWeek?: boolean) => boolean;
    refreshAccess: () => Promise<void>;
    purchasePack: (packId: string) => Promise<boolean>;
    purchaseSong: (songId: string) => Promise<boolean>;
}

const defaultQuests: Quest[] = [
    // ===== DAILY QUESTS (reset every day) =====
    { id: 1, type: 'daily', title: 'quest.dailySong', description: 'quest.dailySongDesc', iconType: 'music', reward: 50, xpReward: 25, progress: 0, target: 1, status: 'in_progress', route: '/browse' },
    { id: 2, type: 'daily', title: 'quest.dailyWords', description: 'quest.dailyWordsDesc', iconType: 'target', reward: 75, xpReward: 30, progress: 0, target: 10, status: 'in_progress', route: '/browse' },
    { id: 3, type: 'daily', title: 'quest.dailyCheckin', description: 'quest.dailyCheckinDesc', iconType: 'calendar', reward: 30, xpReward: 20, progress: 0, target: 1, status: 'in_progress', route: '/quests' },
    { id: 4, type: 'daily', title: 'quest.dailyHighScore', description: 'quest.dailyHighScoreDesc', iconType: 'trophy', reward: 100, xpReward: 50, progress: 0, target: 1, status: 'in_progress', route: '/browse' },
    { id: 5, type: 'daily', title: 'quest.dailyCombo', description: 'quest.dailyComboDesc', iconType: 'zap', reward: 60, xpReward: 30, progress: 0, target: 1, status: 'in_progress', route: '/browse' },

    // ===== WEEKLY QUESTS (reset every Monday) =====
    { id: 101, type: 'weekly', title: 'quest.weeklySongs', description: 'quest.weeklySongsDesc', iconType: 'music', reward: 300, xpReward: 100, progress: 2, target: 5, status: 'in_progress', route: '/browse' },
    { id: 102, type: 'weekly', title: 'quest.weeklyWords', description: 'quest.weeklyWordsDesc', iconType: 'book', reward: 400, xpReward: 150, progress: 12, target: 50, status: 'in_progress', route: '/browse' },
    { id: 103, type: 'weekly', title: 'quest.weeklyMilestone', description: 'quest.weeklyMilestoneDesc', iconType: 'crown', reward: 250, xpReward: 100, progress: 0, target: 1, status: 'in_progress', route: '/roadmap' },
    { id: 104, type: 'weekly', title: 'quest.weeklyShop', description: 'quest.weeklyShopDesc', iconType: 'sparkles', reward: 150, xpReward: 50, progress: 0, target: 1, status: 'in_progress', route: '/shop' },
    { id: 105, type: 'weekly', title: 'quest.weeklyStreak', description: 'quest.weeklyStreakDesc', iconType: 'flame', reward: 500, xpReward: 200, progress: 5, target: 7, status: 'in_progress', route: '/quests' },

    // ===== ACHIEVEMENT QUESTS (persistent) =====
    { id: 201, type: 'achievement', title: 'quest.firstSteps', description: 'quest.firstStepsDesc', iconType: 'music', reward: 50, xpReward: 25, progress: 1, target: 1, status: 'claimable', route: '/browse' },
    { id: 202, type: 'achievement', title: 'quest.songExplorer', description: 'quest.songExplorerDesc', iconType: 'music', reward: 100, xpReward: 50, progress: 5, target: 10, status: 'in_progress', route: '/browse' },
    { id: 203, type: 'achievement', title: 'quest.musicLover', description: 'quest.musicLoverDesc', iconType: 'music', reward: 300, xpReward: 150, progress: 12, target: 50, status: 'in_progress', route: '/browse' },
    { id: 204, type: 'achievement', title: 'quest.melodyMaster', description: 'quest.melodyMasterDesc', iconType: 'trophy', reward: 500, xpReward: 250, progress: 12, target: 100, status: 'in_progress', route: '/browse' },
    { id: 205, type: 'achievement', title: 'quest.perfectScore', description: 'quest.perfectScoreDesc', iconType: 'target', reward: 200, xpReward: 100, progress: 0, target: 1, status: 'in_progress', route: '/browse' },
    { id: 206, type: 'achievement', title: 'quest.perfectionist', description: 'quest.perfectionistDesc', iconType: 'star', reward: 500, xpReward: 250, progress: 2, target: 10, status: 'in_progress', route: '/browse' },
    { id: 207, type: 'achievement', title: 'quest.wordWizard', description: 'quest.wordWizardDesc', iconType: 'music', reward: 300, xpReward: 150, progress: 150, target: 500, status: 'in_progress', route: '/browse' },
    { id: 208, type: 'achievement', title: 'quest.voiceStar', description: 'quest.voiceStarDesc', iconType: 'star', reward: 300, xpReward: 150, progress: 0, target: 20, status: 'in_progress', route: '/browse' },
    { id: 209, type: 'achievement', title: 'quest.friendly', description: 'quest.friendlyDesc', iconType: 'users', reward: 50, xpReward: 25, progress: 1, target: 1, status: 'claimable' },
    { id: 210, type: 'achievement', title: 'quest.socialButterfly', description: 'quest.socialButterflyDesc', iconType: 'users', reward: 100, xpReward: 50, progress: 3, target: 10, status: 'in_progress' },
    { id: 211, type: 'achievement', title: 'quest.duoChampion', description: 'quest.duoChampionDesc', iconType: 'zap', reward: 300, xpReward: 150, progress: 1, target: 10, status: 'in_progress' },
    { id: 212, type: 'achievement', title: 'quest.communityStar', description: 'quest.communityStarDesc', iconType: 'users', reward: 200, xpReward: 100, progress: 5, target: 50, status: 'in_progress' },
    { id: 213, type: 'achievement', title: 'quest.gettingStarted', description: 'quest.gettingStartedDesc', iconType: 'flame', reward: 50, xpReward: 25, progress: 5, target: 3, status: 'claimable', route: '/quests' },
    { id: 214, type: 'achievement', title: 'quest.weekWarrior', description: 'quest.weekWarriorDesc', iconType: 'flame', reward: 100, xpReward: 50, progress: 5, target: 7, status: 'in_progress', route: '/quests' },
    { id: 215, type: 'achievement', title: 'quest.dedicatedLearner', description: 'quest.dedicatedLearnerDesc', iconType: 'flame', reward: 300, xpReward: 150, progress: 5, target: 30, status: 'in_progress', route: '/quests' },
    { id: 216, type: 'achievement', title: 'quest.unstoppable', description: 'quest.unstoppableDesc', iconType: 'flame', reward: 1000, xpReward: 500, progress: 5, target: 100, status: 'in_progress', route: '/quests' },
    { id: 217, type: 'achievement', title: 'quest.earlyBird', description: 'quest.earlyBirdDesc', iconType: 'clock', reward: 200, xpReward: 100, progress: 0, target: 7, status: 'in_progress', route: '/browse' },
    { id: 218, type: 'achievement', title: 'quest.concertMaster', description: 'quest.concertMasterDesc', iconType: 'trophy', reward: 2000, xpReward: 500, progress: 12, target: 50, status: 'in_progress', route: '/browse' },
    { id: 219, type: 'achievement', title: 'quest.top10', description: 'quest.top10Desc', iconType: 'trophy', reward: 1000, xpReward: 300, progress: 0, target: 1, status: 'in_progress' },
    { id: 220, type: 'achievement', title: 'quest.completionist', description: 'quest.completionistDesc', iconType: 'trophy', reward: 2000, xpReward: 500, progress: 0, target: 19, status: 'in_progress' },

    // ===== SPECIAL QUESTS (limited-time events) =====
    { id: 301, type: 'special', title: 'quest.valentines', description: 'quest.valentinesDesc', iconType: 'gift', reward: 500, xpReward: 150, progress: 0, target: 3, status: 'in_progress', route: '/browse' },
    { id: 302, type: 'special', title: 'quest.newyear', description: 'quest.newyearDesc', iconType: 'sparkles', reward: 500, xpReward: 150, progress: 0, target: 1, status: 'in_progress', route: '/browse' },
];

// Quest data version — bump this whenever defaultQuests changes
const QUEST_VERSION = 3;

const defaultStats: UserStats = {
    level: 1,
    currentXP: 450,
    maxXP: 1000,
    wordsCorrect: 124,
    songsCompleted: 12,
    streakDays: 5,
    totalStars: 12450, // Buffed as requested (+10000)
    quests: defaultQuests,
    lastDailyReset: "2024-01-01T00:00:00.000Z",
    lastWeeklyReset: "2024-01-01T00:00:00.000Z",
    checkInHistory: [],
    songScores: {},
    songCompletion: {},
    completedMilestones: [1], // Milestone 1 pre-completed for demo
    vocabCollection: [],
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [stats, setStats] = useState<UserStats>(defaultStats);
    const [isInitialized, setIsInitialized] = useState(false);
    const [unlockedSongIds, setUnlockedSongIds] = useState<Set<string>>(new Set());
    const [purchasedPackIds, setPurchasedPackIds] = useState<Set<string>>(new Set());

    // Fetch unlock data from backend
    const syncStats = async (updatedStats?: any) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const { userApi } = await import('@/lib/api');
            
            const statsToSync = updatedStats || stats;
            await userApi.syncStats({
                starPoints: statsToSync.totalStars,
                experience: statsToSync.currentXP,
                level: statsToSync.level
            }, token);
        } catch (err) {
            console.error('Failed to sync stats to backend:', err);
        }
    };

    const refreshAccess = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const { songPackApi, authApi } = await import('@/lib/api');
            
            // Sync stars and access in parallel
            const [accessData, profileData] = await Promise.all([
                songPackApi.getMyAccess(token),
                authApi.getProfile(token)
            ]);
            
            setUnlockedSongIds(new Set(accessData.unlockedSongIds));
            setPurchasedPackIds(new Set(accessData.purchasedPacks));
            
            // Sync stars to local stats
            if (profileData && 'starPoints' in profileData) {
                setStats(prev => ({ ...prev, totalStars: (profileData as any).starPoints }));
            }
        } catch (err) {
            console.error('Failed to refresh access:', err);
        }
    };

    const isSongUnlocked = (songId: string, isFree?: boolean, isFreeOfWeek?: boolean): boolean => {
        if (isFree || isFreeOfWeek) return true;
        
        // Find song in songs list to check isFreeOfWeek
        // Note: For full robustness, we should have song data passed in, 
        // but since the backend-controlled unlockedSongIds already includes it, 
        // this set check is the primary source of truth.
        return unlockedSongIds.has(songId);
    };

    const purchasePack = async (packId: string): Promise<boolean> => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;
            const { songPackApi } = await import('@/lib/api');
            const result = await songPackApi.purchasePack(packId, token);
            // Update local stars
            setStats(prev => ({ ...prev, totalStars: result.starPoints }));
            // Refresh access
            await refreshAccess();
            return true;
        } catch (err) {
            console.error('Purchase pack failed:', err);
            return false;
        }
    };

    const purchaseSong = async (songId: string): Promise<boolean> => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;
            const { songPackApi } = await import('@/lib/api');
            const result = await songPackApi.purchaseSong(songId, token);
            // Update local stars
            setStats(prev => ({ ...prev, totalStars: result.starPoints }));
            // Refresh access
            await refreshAccess();
            return true;
        } catch (err) {
            console.error('Purchase song failed:', err);
            return false;
        }
    };

    // Load from LocalStorage and handle resets on mount
    useEffect(() => {
        const saved = localStorage.getItem('userStats');
        let currentStats = saved ? JSON.parse(saved) : defaultStats;

        // Merge defaults to ensure no missing keys if schema changed
        currentStats = {
            ...defaultStats,
            ...currentStats,
        };

        // Quest version migration: if quest data is outdated, replace with new defaults
        // but preserve progress for existing quest IDs
        const savedQuestVersion = parseInt(localStorage.getItem('questVersion') || '0', 10);
        if (savedQuestVersion < QUEST_VERSION) {
            // Build a map of old progress by quest ID
            const oldProgressMap = new Map<number, { progress: number; status: string }>();
            if (currentStats.quests) {
                (currentStats.quests as Quest[]).forEach((q: Quest) => {
                    oldProgressMap.set(q.id, { progress: q.progress, status: q.status });
                });
            }

            // Use new defaults, but carry over progress for quests that existed before
            currentStats.quests = defaultQuests.map(q => {
                const old = oldProgressMap.get(q.id);
                if (old) {
                    return { ...q, progress: old.progress, status: old.status as Quest['status'] };
                }
                return { ...q };
            });

            localStorage.setItem('questVersion', String(QUEST_VERSION));
        } else {
            currentStats.quests = currentStats.quests || defaultStats.quests;
        }


        const now = new Date();
        const lastDaily = new Date(currentStats.lastDailyReset);
        const lastWeekly = new Date(currentStats.lastWeeklyReset);

        const isNewDay = now.getDate() !== lastDaily.getDate() || now.getMonth() !== lastDaily.getMonth() || now.getFullYear() !== lastDaily.getFullYear();
        const isNewWeek = (now.getTime() - lastWeekly.getTime()) > 604800000; // 7 days

        let newQuests = [...currentStats.quests];

        if (isNewDay) {
            newQuests = newQuests.map((q: Quest) =>
                q.type === 'daily' ? { ...q, status: 'in_progress', progress: 0 } : q
            );
        }

        if (isNewWeek) {
            newQuests = newQuests.map((q: Quest) =>
                q.type === 'weekly' ? { ...q, status: 'in_progress', progress: 0 } : q
            );
        }

        // --- NEW: Sync today's activity and history with quests ---
        const todayStr = now.toISOString().split('T')[0];
        
        newQuests = newQuests.map(q => {
            // Sync Daily Check-in (ID 3)
            if (q.id === 3 && currentStats.checkInHistory?.includes(todayStr)) {
                return { ...q, progress: 1 };
            }
            // Sync Achievement quests from global stats
            if (q.type === 'achievement') {
                if ([202, 203, 204, 218, 220].includes(q.id)) {
                    return { ...q, progress: Math.min(currentStats.songsCompleted || 0, q.target) };
                }
                if (q.id === 207) {
                    return { ...q, progress: Math.min(currentStats.wordsCorrect || 0, q.target) };
                }
            }
            return q;
        });

        const finalStats = {
            ...currentStats,
            quests: newQuests,
            lastDailyReset: isNewDay ? now.toISOString() : currentStats.lastDailyReset,
            lastWeeklyReset: isNewWeek ? now.toISOString() : currentStats.lastWeeklyReset
        };

        setStats(finalStats);
        setIsInitialized(true);
        refreshAccess();
    }, []);

    // Save to LocalStorage whenever stats change
    useEffect(() => {
        if (isInitialized) {
            localStorage.setItem('userStats', JSON.stringify(stats));
        }
    }, [stats, isInitialized]);

    const addXP = (amount: number) => {
        setStats((prev) => {
            let newXP = prev.currentXP + amount;
            let newLevel = prev.level;
            let newMaxXP = prev.maxXP;

            // Level up logic
            while (newXP >= newMaxXP) {
                newXP -= newMaxXP;
                newLevel++;
                newMaxXP = Math.floor(newMaxXP * 1.2);
            }

            return {
                ...prev,
                level: newLevel,
                currentXP: newXP,
                maxXP: newMaxXP,
            };
        });
    };

    const updateQuestByType = (type: 'SONG' | 'WORD' | 'CHECKIN', amount: number = 1) => {
        setStats(prev => {
            const newQuests = prev.quests.map(q => {
                // Determine if this quest matches the action
                let shouldUpdate = false;
                
                if (type === 'SONG') {
                    // Song quests: IDs 1, 101, 202, 203, 204, 218, 220
                    if ([1, 101, 202, 203, 204, 218, 220].includes(q.id)) shouldUpdate = true;
                } else if (type === 'WORD') {
                    // Word quests: IDs 2, 102, 207
                    if ([2, 102, 207].includes(q.id)) shouldUpdate = true;
                } else if (type === 'CHECKIN') {
                    // Check-in quests: ID 3
                    if (q.id === 3) shouldUpdate = true;
                }

                if (shouldUpdate && q.status !== 'claimed' && q.progress < q.target) {
                    return { ...q, progress: Math.min(q.progress + amount, q.target) };
                }
                return q;
            });

            return { ...prev, quests: newQuests };
        });
    };

    const incrementWordsCorrect = (count: number) => {
        setStats((prev) => ({
            ...prev,
            wordsCorrect: prev.wordsCorrect + count,
        }));
        updateQuestByType('WORD', count);
    };

    const completeSong = (songId: string, score: number, accuracy: number) => {
        setStats((prev) => {
            const currentHighScore = prev.songScores[songId] || 0;
            const newHighScore = Math.max(currentHighScore, score);

            const currentMaxCompletion = prev.songCompletion?.[songId] || 0;
            const newMaxCompletion = Math.max(currentMaxCompletion, accuracy);

            return {
                ...prev,
                songsCompleted: prev.songsCompleted + 1,
                songScores: {
                    ...prev.songScores,
                    [songId]: newHighScore,
                },
                songCompletion: {
                    ...prev.songCompletion,
                    [songId]: newMaxCompletion
                }
            };
        });
        updateQuestByType('SONG', 1);
    };

    const addStars = (amount: number) => {
        setStats((prev) => {
            const newStats = {
                ...prev,
                totalStars: prev.totalStars + amount,
            };
            syncStats(newStats);
            return newStats;
        });
    };

    const spendStars = (amount: number): boolean => {
        if (stats.totalStars < amount) return false;
        setStats((prev) => {
            const newStats = {
                ...prev,
                totalStars: prev.totalStars - amount,
            };
            syncStats(newStats);
            return newStats;
        });
        return true;
    };

    // Gamification Handlers Removed

    const claimQuest = (id: number) => {
        setStats((prev) => {
            const quest = prev.quests.find(q => q.id === id);
            if (!quest || quest.status === 'claimed' || quest.progress < quest.target) return prev;

            // Grant stars + XP + level up logic
            const xpGain = quest.xpReward || 0;
            let newXP = prev.currentXP + xpGain;
            let newLevel = prev.level;
            let newMaxXP = prev.maxXP;

            while (newXP >= newMaxXP) {
                newXP -= newMaxXP;
                newLevel++;
                newMaxXP = Math.floor(newMaxXP * 1.2);
            }

            const newStats = {
                ...prev,
                totalStars: prev.totalStars + quest.reward,
                currentXP: newXP,
                level: newLevel,
                maxXP: newMaxXP,
                quests: prev.quests.map(q =>
                    q.id === id ? { ...q, status: 'claimed' as const } : q
                ),
            };
            syncStats(newStats);
            return newStats;
        });
    };

    const claimDailyCheckIn = () => {
        const today = new Date().toISOString().split('T')[0];
        setStats((prev) => {
            if (prev.checkInHistory.includes(today)) return prev;

            const now = new Date();
            const dayOfWeek = now.getDay(); // 0 = Sunday, 6 = Saturday
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const reward = isWeekend ? 100 : 50;

            // Simple streak logic: if yesterday is in history, streak continues.
            // However, existing streakDays might be updated elsewhere. 
            // Let's rely on standard streak logic or just append to history here.
            // For now, we just handle the reward and history.

            const newStats = {
                ...prev,
                totalStars: prev.totalStars + reward,
                checkInHistory: [...prev.checkInHistory, today],
                streakDays: prev.checkInHistory.some(d => {
                    const date = new Date(d);
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    return date.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0];
                }) ? prev.streakDays + 1 : 1
            };
            syncStats(newStats);
            return newStats;
        });
        updateQuestByType('CHECKIN', 1);
    };

    const claimMilestone = (id: number, stars: number, xp: number) => {
        setStats((prev) => {
            if (prev.completedMilestones.includes(id)) return prev;

            let newXP = prev.currentXP + xp;
            let newLevel = prev.level;
            let newMaxXP = prev.maxXP;

            // Level up logic
            while (newXP >= newMaxXP) {
                newXP -= newMaxXP;
                newLevel++;
                newMaxXP = Math.floor(newMaxXP * 1.2);
            }

            const newStats = {
                ...prev,
                totalStars: prev.totalStars + stars,
                currentXP: newXP,
                level: newLevel,
                maxXP: newMaxXP,
                completedMilestones: [...prev.completedMilestones, id],
            };
            syncStats(newStats);
            return newStats;
        });
    };

    const getRank = (level: number) => {
        if (level < 5) return { name: 'rank.bronze', color: 'from-orange-700 to-orange-500', icon: 'zap' };
        if (level < 10) return { name: 'rank.silver', color: 'from-slate-400 to-slate-200', icon: 'target' };
        if (level < 15) return { name: 'rank.gold', color: 'from-yellow-600 to-yellow-400', icon: 'star' };
        if (level < 20) return { name: 'rank.platinum', color: 'from-cyan-400 to-blue-400', icon: 'zap' };
        if (level < 30) return { name: 'rank.emerald', color: 'from-emerald-500 to-teal-400', icon: 'leaf' };
        if (level < 45) return { name: 'rank.diamond', color: 'from-blue-600 to-indigo-400', icon: 'sparkles' };
        if (level < 65) return { name: 'rank.master', color: 'from-purple-600 to-pink-500', icon: 'trophy' };
        return { name: 'rank.grandmaster', color: 'from-rose-600 to-red-500', icon: 'award' };
    };

    const addVocab = (item: VocabItem) => {
        setStats((prev) => {
            // Dedup: don't add if same word+songId exists
            const exists = prev.vocabCollection.some(
                (v) => v.word.toLowerCase() === item.word.toLowerCase() && v.songId === item.songId
            );
            if (exists) return prev;

            // Initialize SRS fields
            const newItem = {
                ...item,
                nextReview: item.nextReview || new Date().toISOString(),
                interval: item.interval || 0,
                easeFactor: item.easeFactor || 2.5,
                reviewCount: item.reviewCount || 0,
            };

            return {
                ...prev,
                vocabCollection: [newItem, ...prev.vocabCollection],
            };
        });
    };

    const removeVocab = (word: string, songId: string) => {
        setStats((prev) => ({
            ...prev,
            vocabCollection: prev.vocabCollection.filter(
                (v) => !(v.word.toLowerCase() === word.toLowerCase() && v.songId === songId)
            ),
        }));
    };

    const updateVocabReview = (word: string, songId: string, performance: 'again' | 'hard' | 'good' | 'easy') => {
        setStats((prev) => {
            const index = prev.vocabCollection.findIndex(
                (v) => v.word.toLowerCase() === word.toLowerCase() && v.songId === songId
            );
            if (index === -1) return prev;

            const newVocab = [...prev.vocabCollection];
            const item = { ...newVocab[index] };

            // Default values if first time
            let interval = item.interval || 0;
            let easeFactor = item.easeFactor || 2.5;
            let reviewCount = item.reviewCount || 0;

            if (performance === 'again') {
                interval = 0; // Review again very soon (1 day or less)
                reviewCount = 0; // Reset streak
            } else {
                reviewCount += 1;
                
                // Simplified SM-2 logic
                if (performance === 'hard') {
                    easeFactor = Math.max(1.3, easeFactor - 0.2);
                    interval = Math.max(1, Math.floor(interval * 1.2));
                } else if (performance === 'good') {
                    // Stay at same ease factor
                    if (reviewCount === 1) interval = 1;
                    else if (reviewCount === 2) interval = 6;
                    else interval = Math.floor(interval * easeFactor);
                } else if (performance === 'easy') {
                    easeFactor = easeFactor + 0.15;
                    if (reviewCount === 1) interval = 4;
                    else interval = Math.max(interval + 1, Math.floor(interval * easeFactor * 1.3));
                }
            }

            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + interval);

            item.interval = interval;
            item.easeFactor = easeFactor;
            item.reviewCount = reviewCount;
            item.nextReview = nextDate.toISOString();

            newVocab[index] = item;
            return { ...prev, vocabCollection: newVocab };
        });
    };

    const updateVocabNote = (word: string, songId: string, note: string) => {
        setStats((prev) => {
            const index = prev.vocabCollection.findIndex(
                (v) => v.word.toLowerCase() === word.toLowerCase() && v.songId === songId
            );
            if (index === -1) return prev;

            const newVocab = [...prev.vocabCollection];
            newVocab[index] = { ...newVocab[index], notes: note };
            return { ...prev, vocabCollection: newVocab };
        });
    };

    return (
        <UserContext.Provider value={{
            stats,
            addXP,
            incrementWordsCorrect,
            completeSong,
            addStars,
            spendStars,
            claimQuest,
            claimDailyCheckIn,
            claimMilestone,
            getRank,
            addVocab,
            removeVocab,
            updateVocabReview,
            updateVocabNote,
            isInitialized,
            unlockedSongIds,
            purchasedPackIds,
            isSongUnlocked,
            refreshAccess,
            purchasePack,
            purchaseSong,
        }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
}
