/**
 * Simple Levenshtein distance implementation to calculate string similarity.
 * Returns a value between 0 (completely different) and 1 (identical).
 */
export function calculateSimilarity(s1: string, s2: string): number {
    let longer = s1;
    let shorter = s2;
    if (s1.length < s2.length) {
        longer = s2;
        shorter = s1;
    }
    const longerLength = longer.length;
    if (longerLength === 0) {
        return 1.0;
    }
    return (longerLength - editDistance(longer, shorter)) / parseFloat(longerLength.toString());
}

/**
 * Calculates a more "intelligent" similarity score for phrases,
 * focusing on word overlap and using fuzzy matching for each word.
 * Returns a value between 0 and 1.
 */
export function calculatePhraseSimilarity(target: string, spoken: string): number {
    if (!target || !spoken) return 0;
    
    const alignment = getWordAlignment(target, spoken);
    const correctWords = alignment.filter(a => a.isCorrect).length;
    const totalWords = alignment.length;
    
    if (totalWords === 0) return 0;
    
    // Base score is the ratio of correct words
    const wordScore = correctWords / totalWords;
    
    // Refine with character similarity to handle minor variations 
    // especially for single-word or very short phrases where wordScore is too binary
    const charScore = calculateSimilarity(cleanForPronunciation(target), cleanForPronunciation(spoken));
    
    // Weighted average: 80% word accuracy, 20% character accuracy
    return (wordScore * 0.8) + (charScore * 0.2);
}

function editDistance(s1: string, s2: string): number {
    s1 = s1.toLowerCase();
    s2 = s2.toLowerCase();

    const costs: number[] = [];
    for (let i = 0; i <= s1.length; i++) {
        let lastValue = i;
        for (let j = 0; j <= s2.length; j++) {
            if (i === 0) {
                costs[j] = j;
            } else {
                if (j > 0) {
                    let newValue = costs[j - 1];
                    if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    }
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
        }
        if (i > 0) {
            costs[s2.length] = lastValue;
        }
    }
    return costs[s2.length];
}

/**
 * Cleans a string for pronunciation comparison.
 * Removes all punctuation, extra spaces, and converts to lowercase.
 */
export function cleanForPronunciation(text: string): string {
    return text.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, '').replace(/\s+/g, ' ').trim();
}

/**
 * Compares a target sentence with a spoken transcript and returns word-by-word correctness.
 * Uses a fuzzy forward-search alignment to be forgiving of minor pronunciation or transcription errors.
 */
export function getWordAlignment(target: string, spoken: string): { word: string; isCorrect: boolean }[] {
    const tWords = target.split(/\s+/).filter(Boolean);
    const spokenClean = cleanForPronunciation(spoken);
    const sWordsClean = spokenClean.split(' ').filter(Boolean);
    
    // Common word pairs that should be considered "correct" due to similar pronunciation
    // or frequent transcription errors (Speech-to-Text quirks)
    const homophones: Record<string, string[]> = {
        "to": ["too", "two", "2"],
        "too": ["to", "two", "2"],
        "two": ["to", "too", "2"],
        "your": ["you're", "yore"],
        "you're": ["your", "yoer"],
        "it's": ["its"],
        "its": ["it's"],
        "their": ["there", "they're"],
        "there": ["their", "they're"],
        "they're": ["their", "there"],
        "bear": ["bare"],
        "bare": ["bear"],
        "be": ["bee"],
        "bee": ["be"],
        "hear": ["here"],
        "here": ["hear"],
        "won": ["one", "1"],
        "one": ["won", "1"],
        "for": ["four", "fore", "4"],
        "four": ["for", "fore", "4"],
        "site": ["sight", "cite"],
        "sight": ["site", "cite"],
        "know": ["no"],
        "no": ["know"],
        "right": ["write", "rite"],
        "write": ["right", "rite"],
        "sun": ["son"],
        "son": ["sun"],
    };

    let sIndex = 0;
    
    return tWords.map(w => {
        const cleanW = cleanForPronunciation(w);
        if (!cleanW) return { word: w, isCorrect: true };
        
        let found = false;
        let matchIndex = -1;
        
        // Search window: look ahead up to 3 words from last match
        const searchLimit = Math.min(sIndex + 4, sWordsClean.length);
        
        for (let i = sIndex; i < searchLimit; i++) {
            const currentSpoken = sWordsClean[i];
            
            // 1. Exact or basic plural match
            if (currentSpoken === cleanW || currentSpoken + 's' === cleanW || cleanW + 's' === currentSpoken) {
                found = true;
                matchIndex = i;
                break;
            }
            
            // 2. Homophone / Transcription match
            const alternates = homophones[cleanW];
            if (alternates && alternates.includes(currentSpoken)) {
                found = true;
                matchIndex = i;
                break;
            }

            // 3. Fuzzy match for word (forgiving minor transcription variations)
            // Use a high threshold (0.8) to avoid false positives on short words
            const wordSim = calculateSimilarity(cleanW, currentSpoken);
            if (wordSim >= 0.8 && cleanW.length > 2) {
                found = true;
                matchIndex = i;
                break;
            }
        }
        
        if (found) {
            sIndex = matchIndex + 1; // Update index to prevent double matching
            return { word: w, isCorrect: true };
        } else {
            return { word: w, isCorrect: false };
        }
    });
}

// Simple in-memory cache for phonetics to avoid spamming the API
const phoneticsCache: Record<string, string> = {};

/**
 * Fetches IPA phonetics for a given sentence.
 */
export async function fetchPhonetics(text: string, lang: string = 'en'): Promise<string> {
    if (lang !== 'en') return ''; // Free Dictionary API only reliably supports English IPA

    const words = cleanForPronunciation(text).split(' ');
    const phonetics: string[] = [];
    
    const promises = words.map(async (word) => {
        if (!word) return '';
        
        if (phoneticsCache[word]) {
            return phoneticsCache[word];
        }
        
        try {
            const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
            if (!res.ok) {
                phoneticsCache[word] = word; // remember failures to prevent retries
                return word; 
            }
            const data = await res.json();
            
            let ipa = '';
            if (data[0]?.phonetic) {
                ipa = data[0].phonetic;
            } else if (data[0]?.phonetics?.length) {
                const p = data[0].phonetics.find((p: any) => p.text);
                if (p) ipa = p.text;
            }
            
            const result = ipa || word;
            phoneticsCache[word] = result;
            return result;
        } catch (e) {
            phoneticsCache[word] = word;
            return word;
        }
    });
    
    const results = await Promise.all(promises);
    return results.join(' ');
}
