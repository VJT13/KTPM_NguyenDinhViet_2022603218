import { Song, Lyric } from "@/lib/api";

export interface BlankWord {
    lineIndex: number;
    wordIndex: number;
    correctAnswer: string;
    time: number;
    options?: string[];
}

export interface QuizData {
    blanks: BlankWord[];
}

export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";
export type GameMode = "listen" | "fill" | "shadow" | "analysis"; // Add other modes if needed

export const DIFFICULTY_SETTINGS = {
    beginner: { blankPercentage: 0.15, timePerBlank: 12000, comboThreshold: 5000 },
    intermediate: { blankPercentage: 0.25, timePerBlank: 8000, comboThreshold: 4000 },
    advanced: { blankPercentage: 0.45, timePerBlank: 5000, comboThreshold: 3000 },
    expert: { blankPercentage: 0.65, timePerBlank: 3000, comboThreshold: 2000 },
};

export const QuizService = {
    /**
     * Generates a quiz based on the song, difficulty, and game mode.
     * Simulates an async API call.
     */
    generateQuiz: async (song: Song, difficulty: Difficulty, mode: GameMode): Promise<QuizData> => {
        return new Promise((resolve) => {
            // Simulate API delay slightly for realism (optional, kept low for UX)
            setTimeout(() => {
                const settings = DIFFICULTY_SETTINGS[difficulty];
                const generatedBlanks: BlankWord[] = [];
                const allWords: string[] = []; // Collect all words for distractors

                const isAsian = song.language === 'ko' || song.language === 'ja' || song.language === 'zh';
                const minLen = isAsian ? 1 : 2; // CJK words are often 1-2 characters

                // First pass: Collect all words
                song.lyrics.forEach(line => {
                    line.text.split(/\s+/).forEach(word => {
                        // Keep all Unicode letters and numbers across any language
                        const clean = word.replace(/[^\p{L}\p{N}]/gu, '');
                        if (clean.length > minLen) allWords.push(clean);
                    });
                });

                song.lyrics.forEach((line, lineIndex) => {
                    // Skip the first line - no blanks in intro
                    if (lineIndex === 0) return;

                    const words = line.text.split(/\s+/);
                    words.forEach((word, wordIndex) => {
                        const cleanWord = word.replace(/[^\p{L}\p{N}]/gu, "");
                        // Skip short words or already blanked
                        if (cleanWord.length <= minLen) return;

                        // Chance to blank based on difficulty
                        if (Math.random() < settings.blankPercentage) {
                            // Generate Options: filter distractors by similar word length (±2 chars)
                            const distractors = new Set<string>();
                            const targetLen = cleanWord.length;
                            // Prefer words within ±2 chars of the correct answer length
                            const similarWords = allWords.filter(
                                w => w.toLowerCase() !== cleanWord.toLowerCase() &&
                                     Math.abs(w.length - targetLen) <= 2
                            );
                            const fallbackWords = allWords.filter(
                                w => w.toLowerCase() !== cleanWord.toLowerCase()
                            );
                            const pool = similarWords.length >= 3 ? similarWords : fallbackWords;

                            let attempts = 0;
                            while (distractors.size < 3 && attempts < 50) {
                                const randomWord = pool[Math.floor(Math.random() * pool.length)];
                                if (randomWord) {
                                    distractors.add(randomWord.toLowerCase());
                                }
                                attempts++;
                            }
                            const options = [cleanWord.toLowerCase(), ...Array.from(distractors)];
                            
                            generatedBlanks.push({
                                lineIndex,
                                wordIndex,
                                correctAnswer: cleanWord.toLowerCase(),
                                time: line.time + (wordIndex * 0.5), // Approximate time
                                options: options.sort(() => Math.random() - 0.5)
                            });
                        }
                    });
                });

                // NO SORT: Preserve iteration order (appearance in lyrics)
                // This prevents out-of-sync blanks and ensures natural flow.

                resolve({
                    blanks: generatedBlanks
                });

            }, 100); // 100ms simulated delay
        });
    }
};
