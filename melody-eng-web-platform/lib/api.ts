const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Types
export interface Song {
    _id: string;
    title: string;
    artist: string;
    youtubeId: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    genres: string[];
    genre?: string; // Legacy support
    category?: string;
    thumbnail?: string;
    duration: number;
    lyrics: Lyric[];
    language?: 'en' | 'ko' | 'ja' | 'zh';
    isFree?: boolean;
    unlockPrice?: number;
    isFreeOfWeek?: boolean;
    freeUntil?: string;
    createdAt?: string;
}

export interface Lyric {
    time: number;
    text: string;
}

export interface User {
    _id: string;
    username: string;
    email: string;
    roles?: string[];
    token?: string;
}

export interface AuthCredentials {
    email: string;
    password: string;
}

export interface RegisterData extends AuthCredentials {
    username: string;
}

// Songs API
export const songsApi = {
    async getAll(genre?: string): Promise<Song[]> {
        const url = genre ? `${API_URL}/api/songs?genre=${genre}` : `${API_URL}/api/songs`;
        console.log(`Fetching songs from: ${url}`);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch songs: ${response.status}`);
        return response.json();
    },

    async getById(id: string): Promise<Song> {
        const response = await fetch(`${API_URL}/api/songs/${id}`);
        if (!response.ok) throw new Error('Failed to fetch song');
        return response.json();
    },

    async create(song: Omit<Song, '_id'>, token: string): Promise<Song> {
        console.log(`Creating song at: ${API_URL}/api/songs`);
        const response = await fetch(`${API_URL}/api/songs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(song),
        });
        if (!response.ok) {
            const err = await response.text();
            console.error(`Create failed: ${response.status} ${err}`);
            throw new Error(`Failed to create song: ${response.status}`);
        }
        return response.json();
    },

    async update(id: string, song: Partial<Song>, token: string): Promise<Song> {
        console.log(`Updating song: ${API_URL}/api/songs/${id}`);
        const response = await fetch(`${API_URL}/api/songs/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(song),
        });
        if (!response.ok) {
            if (response.status === 404) {
                if (response.status === 404) {
                    const contentType = response.headers.get("content-type");
                    if (contentType && contentType.includes("text/html")) {
                        throw new Error("API Endpoint Not Found (Backend missing PUT route?)");
                    }
                }
            }
            const err = await response.text();
            console.error(`Update failed: ${response.status} ${err}`);
            throw new Error(`Failed to update song: ${response.status}`);
        }
        return response.json();
    },

    async delete(id: string, token: string): Promise<void> {
        console.log(`Deleting song: ${API_URL}/api/songs/${id}`);
        const response = await fetch(`${API_URL}/api/songs/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (response.status === 404) {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("text/html")) {
                throw new Error("API Endpoint Not Found (Backend missing DELETE route?)");
            }
            console.warn(`Song ${id} not found (already deleted?)`);
            return; // Treat JSON 404 as success
        }
        if (!response.ok) {
            const err = await response.text();
            console.error(`Delete failed: ${response.status} ${err}`);
            throw new Error('Failed to delete song');
        }
    },
};

export interface SongRequest {
    id: string;
    title: string;
    artist: string;
    userId: string | { _id: string; username: string; email: string };
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    youtubeUrl?: string;
    message?: string;
    createdAt: string;
}

// Requests API (Real Backend)
export const requestsApi = {
    getAll: async (token: string): Promise<SongRequest[]> => {
        const response = await fetch(`${API_URL}/api/requests`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to fetch requests');
        const data = await response.json();
        // Map _id to id for frontend compatibility
        return data.map((r: any) => ({ ...r, id: r._id }));
    },

    create: async (request: Omit<SongRequest, 'id' | 'status' | 'createdAt'>, token: string): Promise<SongRequest> => {
        const response = await fetch(`${API_URL}/api/requests`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(request),
        });
        if (!response.ok) throw new Error('Failed to create request');
        return response.json();
    },

    updateStatus: async (id: string, status: SongRequest['status'], token: string): Promise<void> => {
        const response = await fetch(`${API_URL}/api/requests/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ status }),
        });
        if (!response.ok) throw new Error('Failed to update request status');
    },
};

// Auth API
export const authApi = {
    async login(credentials: AuthCredentials): Promise<User> {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
        }
        return response.json();
    },

    async googleLogin(token: string): Promise<User> {
        const response = await fetch(`${API_URL}/api/auth/google`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Google Login failed');
        }
        return response.json();
    },

    async register(data: RegisterData): Promise<User> {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Registration failed');
        }
        return response.json();
    },

    async getProfile(token: string): Promise<User> {
        const response = await fetch(`${API_URL}/api/users/me`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to fetch profile');
        return response.json();
    },
};

// User API
export const userApi = {
    async getStats(token: string) {
        const response = await fetch(`${API_URL}/api/users/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to fetch stats');
        return response.json();
    },

    async updateProgress(songId: string, progress: any, token: string) {
        const response = await fetch(`${API_URL}/api/users/progress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ songId, ...progress }),
        });
        if (!response.ok) throw new Error('Failed to update progress');
        return response.json();
    },

    async syncStats(stats: { starPoints?: number; experience?: number; level?: number }, token: string) {
        const response = await fetch(`${API_URL}/api/users/sync`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(stats),
        });
        if (!response.ok) throw new Error('Failed to sync stats');
        return response.json();
    },
};

// Admin Stats Types
export interface AdminStats {
    totalSongs: number;
    totalUsers: number;
    totalRequests: number;
    totalLyrics: number;
    genreDistribution: { name: string; count: number }[];
    difficultyDistribution: { name: string; count: number }[];
    contentGrowth: { date: string; count: number }[];
    lyricsQuality: {
        avgWords: number;
        avgLines: number;
        syncedPercent: number;
        totalWords: number;
        totalLines: number;
    };
    requestStatus: { status: string; count: number }[];
    userGrowth: { date: string; count: number }[];
    languageDistribution: { language: string; count: number }[];
    languageOverview: { language: string; name: string; songs: number; users: number }[];
}

// Admin API
export const adminApi = {
    async getStats(token: string): Promise<AdminStats> {
        const response = await fetch(`${API_URL}/api/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to fetch admin stats');
        return response.json();
    },

    async randomizeWeeklySongs(token: string) {
        const response = await fetch(`${API_URL}/api/songs/randomize-weekly`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to randomize weekly songs');
        return response.json();
    },
};

// Song Pack Types
export interface SongPack {
    _id: string;
    name: string;
    description: string;
    price: number;
    originalPrice?: number;
    songs: (Song | { _id: string; title: string; artist: string; thumbnail?: string } | string)[];
    icon: string;
    color: string;
    category: 'songs' | 'bundles';
    includedPacks: (SongPack | { _id: string; name: string; price: number; songs: any[] } | string)[];
    popular: boolean;
    songCount: number;
}

export interface MyAccessResponse {
    unlockedSongIds: string[];
    purchasedPacks: string[];
}

// Song Pack API
export const songPackApi = {
    async getAll(): Promise<SongPack[]> {
        const response = await fetch(`${API_URL}/api/song-packs`);
        if (!response.ok) throw new Error('Failed to fetch song packs');
        return response.json();
    },

    async getMyAccess(token: string): Promise<MyAccessResponse> {
        const response = await fetch(`${API_URL}/api/song-packs/my-access`, {
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to fetch access');
        return response.json();
    },

    async purchasePack(id: string, token: string) {
        const response = await fetch(`${API_URL}/api/song-packs/purchase/${id}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Purchase failed');
        }
        return response.json();
    },

    async purchaseSong(id: string, token: string) {
        const response = await fetch(`${API_URL}/api/song-packs/purchase-song/${id}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Purchase failed');
        }
        return response.json();
    },

    // Admin
    async createPack(data: Partial<SongPack>, token: string) {
        const response = await fetch(`${API_URL}/api/song-packs/admin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to create pack');
        return response.json();
    },

    async updatePack(id: string, data: Partial<SongPack>, token: string) {
        const response = await fetch(`${API_URL}/api/song-packs/admin/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to update pack');
        return response.json();
    },

    async deletePack(id: string, token: string) {
        const response = await fetch(`${API_URL}/api/song-packs/admin/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to delete pack');
        return response.json();
    },
};

// Grammar Note Types
export interface GrammarNote {
    _id: string;
    songId: string;
    lineIndex: number;
    startWord: number;
    endWord: number;
    highlightText: string;
    grammarPattern: string;
    explanation: string;
    exampleSentence?: string;
    language?: string;
}

// Grammar Note API
export const grammarApi = {
    async getBySongId(songId: string): Promise<GrammarNote[]> {
        const response = await fetch(`${API_URL}/api/grammar-notes/${songId}`);
        if (!response.ok) throw new Error('Failed to fetch grammar notes');
        return response.json();
    },

    async create(data: Omit<GrammarNote, '_id'>, token: string): Promise<GrammarNote> {
        const response = await fetch(`${API_URL}/api/grammar-notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Failed to create grammar note');
        }
        return response.json();
    },

    async delete(id: string, token: string): Promise<void> {
        const response = await fetch(`${API_URL}/api/grammar-notes/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Failed to delete grammar note');
        }
    },
};

// Leaderboard Types
export interface LeaderboardEntry {
    rank: number;
    name: string;
    stars: number;
    xp: number;
    level: number;
    userId: string;
}

// Leaderboard API
export const leaderboardApi = {
    async getTop(limit: number = 20): Promise<LeaderboardEntry[]> {
        const response = await fetch(`${API_URL}/api/leaderboard?limit=${limit}`);
        if (!response.ok) throw new Error('Failed to fetch leaderboard');
        return response.json();
    },
};

export interface ToolCall {
    name: string;
    args: any;
}

// AI Mentor API
export const aiMentorApi = {
    async chat(
        message: string,
        songContext?: { title: string; artist: string; lyrics?: string },
        userContext?: { level: number; experience: number; starPoints: number; rankName: string; currentPath: string },
        token?: string
    ): Promise<{ response: string; toolCalls?: ToolCall[] }> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${API_URL}/api/ai-mentor/chat`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ message, songContext, userContext }),
        });
        if (!response.ok) {
            const err = await response.json().catch(() => ({ message: 'AI service error' }));
            throw new Error(err.message || 'Failed to get AI response');
        }
        return response.json();
    },
};

