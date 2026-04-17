import {
    Zap,
    Target,
    Star,
    Sparkles,
    Leaf,
    Gem,
    Trophy,
    Crown,
    Swords,
    Skull
} from "lucide-react";

export interface SubTask {
    title: string;
    completed: boolean;
}

export interface Milestone {
    id: number;
    name: string;
    description: string;
    type: "lesson" | "challenge" | "boss";
    stars: number;
    xp: number;
    minLevel: number;
    subTasks: SubTask[];
    link: string;
}

export interface RankData {
    id: string;
    name: string;
    minLevel: number;
    color: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    icon: any;
    logoColor: string;
    milestones: Milestone[];
}

export const ranks: RankData[] = [
    {
        id: "bronze",
        name: "rank.bronze",
        minLevel: 1,
        color: "from-orange-700 to-orange-500",
        bgColor: "bg-orange-500/10",
        borderColor: "border-orange-500/30",
        textColor: "text-orange-400",
        logoColor: "#c2410c",
        icon: Zap,
        milestones: [
            {
                id: 1,
                name: "milestone.foundations",
                description: "milestone.foundationsDesc",
                type: "lesson",
                stars: 500,
                xp: 200,
                minLevel: 1,
                link: "/browse",
                subTasks: [
                    { title: "subtask.completeEasy", completed: true },
                    { title: "subtask.accuracy80", completed: false },
                ]
            },
            {
                id: 2,
                name: "milestone.vibeCheck",
                description: "milestone.vibeCheckDesc",
                type: "lesson",
                stars: 500,
                xp: 250,
                minLevel: 2,
                link: "/browse?genre=Pop",
                subTasks: [
                    { title: "subtask.listen3Artists", completed: false },
                    { title: "subtask.fill50Blanks", completed: false },
                ]
            },
            {
                id: 3,
                name: "milestone.basicVocab",
                description: "milestone.basicVocabDesc",
                type: "boss",
                stars: 2000,
                xp: 1000,
                minLevel: 3,
                link: "/browse",
                subTasks: [
                    { title: "subtask.completeHello", completed: false },
                    { title: "subtask.fill30NoError", completed: false },
                ]
            },
        ],
    },
    {
        id: "silver",
        name: "rank.silver",
        minLevel: 5,
        color: "from-slate-400 to-slate-200",
        bgColor: "bg-slate-400/10",
        borderColor: "border-slate-400/30",
        textColor: "text-slate-300",
        logoColor: "#94a3b8",
        icon: Target,
        milestones: [
            {
                id: 5,
                name: "milestone.lyricExplorer",
                description: "milestone.lyricExplorerDesc",
                type: "lesson",
                stars: 750,
                xp: 400,
                minLevel: 5,
                link: "/browse",
                subTasks: [
                    { title: "subtask.complete2Medium", completed: false },
                    { title: "subtask.score1000", completed: false },
                ]
            },
            {
                id: 6,
                name: "milestone.rhythmMaster",
                description: "milestone.rhythmMasterDesc",
                type: "challenge",
                stars: 1000,
                xp: 500,
                minLevel: 7,
                link: "/browse?genre=Hip Hop",
                subTasks: [
                    { title: "subtask.combo10x", completed: false },
                    { title: "subtask.noMistakeVerse", completed: false },
                ]
            },
            {
                id: 7,
                name: "milestone.grammarNav",
                description: "milestone.grammarNavDesc",
                type: "boss",
                stars: 3000,
                xp: 1500,
                minLevel: 8,
                link: "/browse",
                subTasks: [
                    { title: "subtask.findWillGoing", completed: false },
                    { title: "subtask.identify5Irregular", completed: false },
                ]
            },
        ],
    },
    {
        id: "gold",
        name: "rank.gold",
        minLevel: 10,
        color: "from-yellow-600 to-yellow-400",
        bgColor: "bg-yellow-500/10",
        borderColor: "border-yellow-500/30",
        textColor: "text-yellow-400",
        logoColor: "#ca8a04",
        icon: Star,
        milestones: [
            {
                id: 9,
                name: "milestone.vocalVirtuoso",
                description: "milestone.vocalVirtuosoDesc",
                type: "lesson",
                stars: 1200,
                xp: 600,
                minLevel: 10,
                link: "/browse",
                subTasks: [
                    { title: "subtask.complete5Listen", completed: false },
                    { title: "subtask.earn3StarsMedium", completed: false },
                ]
            },
            {
                id: 10,
                name: "milestone.idiomHunter",
                description: "milestone.idiomHunterDesc",
                type: "lesson",
                stars: 1300,
                xp: 650,
                minLevel: 12,
                link: "/browse",
                subTasks: [
                    { title: "subtask.explain3Idioms", completed: false },
                    { title: "subtask.completeHeartIdioms", completed: false },
                ]
            },
            {
                id: 11,
                name: "milestone.chorusSpecialist",
                description: "milestone.chorusSpecialistDesc",
                type: "boss",
                stars: 5000,
                xp: 2500,
                minLevel: 14,
                link: "/browse",
                subTasks: [
                    { title: "subtask.accuracy100Choruses", completed: false },
                    { title: "subtask.noReplay", completed: false },
                ]
            },
        ],
    },
    {
        id: "platinum",
        name: "rank.platinum",
        minLevel: 15,
        color: "from-cyan-400 to-blue-400",
        bgColor: "bg-cyan-500/10",
        borderColor: "border-cyan-500/30",
        textColor: "text-cyan-400",
        logoColor: "#22d3ee",
        icon: Sparkles,
        milestones: [
            {
                id: 13,
                name: "milestone.slangIdioms",
                description: "milestone.slangIdiomsDesc",
                type: "lesson",
                stars: 1800,
                xp: 900,
                minLevel: 15,
                link: "/browse",
                subTasks: [
                    { title: "subtask.slang5", completed: false },
                    { title: "subtask.accuracy95Fast", completed: false },
                ]
            },
            {
                id: 14,
                name: "milestone.articulationAce",
                description: "milestone.articulationAceDesc",
                type: "lesson",
                stars: 2000,
                xp: 1000,
                minLevel: 17,
                link: "/browse",
                subTasks: [
                    { title: "subtask.shadow3Sessions", completed: false },
                    { title: "subtask.pronounceThr", completed: false },
                ]
            },
            {
                id: 15,
                name: "milestone.storyteller",
                description: "milestone.storytellerDesc",
                type: "boss",
                stars: 7500,
                xp: 3500,
                minLevel: 19,
                link: "/browse",
                subTasks: [
                    { title: "subtask.summarizeStory", completed: false },
                    { title: "subtask.climaxTaylor", completed: false },
                ]
            },
        ],
    },
    {
        id: "emerald",
        name: "rank.emerald",
        minLevel: 20,
        color: "from-emerald-600 to-teal-400",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/30",
        textColor: "text-emerald-400",
        logoColor: "#059669",
        icon: Leaf,
        milestones: [
            {
                id: 20,
                name: "milestone.culturalNuances",
                description: "milestone.culturalNuancesDesc",
                type: "lesson",
                stars: 2500,
                xp: 1250,
                minLevel: 20,
                link: "/browse?genre=Rock",
                subTasks: [
                    { title: "subtask.translateChorus", completed: false },
                    { title: "subtask.completeNoHint", completed: false },
                ]
            },
            {
                id: 21,
                name: "milestone.metaphorMaster",
                description: "milestone.metaphorMasterDesc",
                type: "lesson",
                stars: 2800,
                xp: 1400,
                minLevel: 24,
                link: "/browse",
                subTasks: [
                    { title: "subtask.metaphor3Coldplay", completed: false },
                    { title: "subtask.explainSymbolism", completed: false },
                ]
            },
            {
                id: 22,
                name: "milestone.speedDemon",
                description: "milestone.speedDemonDesc",
                type: "boss",
                stars: 10000,
                xp: 5000,
                minLevel: 28,
                link: "/browse?genre=Hip Hop",
                subTasks: [
                    { title: "subtask.completeRapGod", completed: false },
                    { title: "subtask.combo50x", completed: false },
                ]
            },
        ],
    },
    {
        id: "diamond",
        name: "rank.diamond",
        minLevel: 30,
        color: "from-blue-600 to-indigo-400",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/30",
        textColor: "text-blue-400",
        logoColor: "#2563eb",
        icon: Gem,
        milestones: [
            {
                id: 30,
                name: "milestone.poeticFlow",
                description: "milestone.poeticFlowDesc",
                type: "challenge",
                stars: 4000,
                xp: 2000,
                minLevel: 30,
                link: "/browse",
                subTasks: [
                    { title: "subtask.top10Leaderboard", completed: false },
                    { title: "subtask.complete10Hard", completed: false },
                ]
            },
            {
                id: 31,
                name: "milestone.linguisticAnalyst",
                description: "milestone.linguisticAnalystDesc",
                type: "lesson",
                stars: 4500,
                xp: 2250,
                minLevel: 35,
                link: "/browse",
                subTasks: [
                    { title: "subtask.research10Archaic", completed: false },
                    { title: "subtask.completeFullComprehension", completed: false },
                ]
            },
            {
                id: 32,
                name: "milestone.perfectionist",
                description: "milestone.perfectionistDesc",
                type: "boss",
                stars: 15000,
                xp: 7500,
                minLevel: 40,
                link: "/browse",
                subTasks: [
                    { title: "subtask.complete5Hard100", completed: false },
                    { title: "subtask.maxComboEntireSong", completed: false },
                ]
            },
        ],
    },
    {
        id: "master",
        name: "rank.master",
        minLevel: 45,
        color: "from-purple-600 to-pink-500",
        bgColor: "bg-purple-500/10",
        borderColor: "border-purple-500/30",
        textColor: "text-purple-400",
        logoColor: "#9333ea",
        icon: Trophy,
        milestones: [
            {
                id: 45,
                name: "milestone.elite",
                description: "milestone.eliteDesc",
                type: "boss",
                stars: 20000,
                xp: 10000,
                minLevel: 45,
                link: "/browse",
                subTasks: [
                    { title: "subtask.reachLevel50", completed: false },
                    { title: "subtask.total100kStars", completed: false },
                ]
            },
            {
                id: 46,
                name: "milestone.genreGuru",
                description: "milestone.genreGuruDesc",
                type: "lesson",
                stars: 8000,
                xp: 4000,
                minLevel: 55,
                link: "/browse",
                subTasks: [
                    { title: "subtask.completeEveryGenre", completed: false },
                    { title: "subtask.earn5StarsExpert", completed: false },
                ]
            },
        ],
    },
    {
        id: "grandmaster",
        name: "rank.grandmaster",
        minLevel: 65,
        color: "from-rose-600 to-red-500",
        bgColor: "bg-rose-500/10",
        borderColor: "border-rose-500/30",
        textColor: "text-rose-400",
        logoColor: "#e11d48",
        icon: Crown,
        milestones: [
            {
                id: 65,
                name: "milestone.legend",
                description: "milestone.legendDesc",
                type: "boss",
                stars: 50000,
                xp: 25000,
                minLevel: 65,
                link: "/leaderboard",
                subTasks: [
                    { title: "subtask.rank1Global", completed: false },
                    { title: "subtask.translatePerformAlbum", completed: false },
                ]
            },
        ],
    },
];

export const allMilestones = ranks.flatMap(r => r.milestones);
