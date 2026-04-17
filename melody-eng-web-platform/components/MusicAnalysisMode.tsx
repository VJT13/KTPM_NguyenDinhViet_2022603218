"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    BookOpen,
    Volume2,
    VolumeX,
    Plus,
    Check,
    Sparkles,
    Languages,
    X,
    Play,
    Pause,
    SkipBack,
    SkipForward,
    MessageSquareText,
    ArrowLeft,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";
import { Song, Lyric, grammarApi, type GrammarNote } from "@/lib/api";

/* ─── Types ──────────────────────────────────────────── */

interface WordDefinition {
    word: string;
    phonetic?: string;
    phonetics?: { text?: string; audio?: string }[];
    meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
    viMeaning?: string;
}



interface PanelContent {
    type: "word" | "grammar" | "sentence" | "empty";
    data?: WordDefinition | GrammarNote | { text: string; lineIndex: number; viTranslation?: string };
}

interface MusicAnalysisModeProps { song: Song; player: any; }

/* ─── MyMemory Translation API (free, cached) ────────── */

const _cache = new Map<string, string>();
async function translate(text: string, sourceLang: string = "en"): Promise<string> {
    const k = text.toLowerCase().trim();
    if (!k) return "";
    const cacheKey = `${sourceLang}_${k}`;
    if (_cache.has(cacheKey)) return _cache.get(cacheKey)!;
    try {
        const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(k)}&langpair=${sourceLang}|vi`);
        if (r.ok) {
            const d = await r.json();
            const t = d?.responseData?.translatedText || "";
            _cache.set(cacheKey, t);
            return t;
        }
    } catch { /* */ }
    return "";
}

/* ─── Helpers ─────────────────────────────────────────── */

const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;

/* ─── Hide-scrollbar CSS (injected once) ──────────────── */

const SCROLLBAR_CSS = `
.hide-scrollbar::-webkit-scrollbar { display: none; }
.hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`;

/* ═══════════════════════════════════════════════════════ */
/*  Component                                            */
/* ═══════════════════════════════════════════════════════ */

export function MusicAnalysisMode({ song, player }: MusicAnalysisModeProps) {
    const { t } = useLanguage();
    const { stats, addVocab } = useUser();
    const router = useRouter();

    const [currentLineIndex, setCurrentLineIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [panel, setPanel] = useState<PanelContent>({ type: "empty" });
    const [loadingDef, setLoadingDef] = useState(false);
    const [loadingVi, setLoadingVi] = useState(false);
    const [addedWords, setAddedWords] = useState<Set<string>>(new Set());
    const [grammarNotes, setGrammarNotes] = useState<GrammarNote[]>([]);
    const [showMobilePanel, setShowMobilePanel] = useState(false);

    // Player seekbar
    const [curTime, setCurTime] = useState(0);
    const [dur, setDur] = useState(0);
    const [vol, setVol] = useState(100);
    const [muted, setMuted] = useState(false);

    const lyricsRef = useRef<HTMLDivElement>(null);
    const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
    const pronRef = useRef<HTMLAudioElement | null>(null);
    const seekRef = useRef<HTMLDivElement>(null);

    /* ─── Sync with player ─────────────────────────────── */

    useEffect(() => {
        if (!player || !song) return;
        const iv = setInterval(() => {
            try {
                const t = player.getCurrentTime?.(); const d = player.getDuration?.();
                const st = player.getPlayerState?.();
                if (t !== undefined) setCurTime(t);
                if (d && d > 0) setDur(d);
                setIsPlaying(st === 1);
                let idx = 0;
                for (let i = song.lyrics.length - 1; i >= 0; i--) { if (t >= song.lyrics[i].time) { idx = i; break; } }
                if (idx !== currentLineIndex) setCurrentLineIndex(idx);
            } catch { }
        }, 250);
        return () => clearInterval(iv);
    }, [player, song, currentLineIndex]);

    /* ─── Auto-scroll lyrics to center ─────────────────── */

    useEffect(() => {
        const c = lyricsRef.current; const el = lineRefs.current[currentLineIndex];
        if (!c || !el) return;
        c.scrollTo({ top: el.offsetTop - c.offsetTop - c.clientHeight / 2 + el.offsetHeight / 2, behavior: "smooth" });
    }, [currentLineIndex]);

    /* ─── Fetch grammar notes ──────────────────────────── */

    useEffect(() => {
        (async () => {
            try {
                const notes = await grammarApi.getBySongId(song._id);
                setGrammarNotes(notes);
            } catch { setGrammarNotes([]); }
        })();
    }, [song._id]);

    /* ─── Already-added words ──────────────────────────── */

    useEffect(() => {
        if (stats?.vocabCollection)
            setAddedWords(new Set(stats.vocabCollection.filter((v: any) => v.songId === song._id).map((v: any) => v.word.toLowerCase())));
    }, [stats?.vocabCollection, song._id]);

    /* ─── Seekbar ──────────────────────────────────────── */

    const onSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!player || !seekRef.current || dur <= 0) return;
        const pct = Math.max(0, Math.min(1, (e.clientX - seekRef.current.getBoundingClientRect().left) / seekRef.current.clientWidth));
        player.seekTo(pct * dur, true); setCurTime(pct * dur);
    }, [player, dur]);

    const onVol = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const v = +e.target.value; setVol(v); setMuted(v === 0); player?.setVolume?.(v);
    }, [player]);

    const toggleMute = useCallback(() => {
        if (muted) { player?.unMute?.(); player?.setVolume?.(vol || 50); setMuted(false); if (!vol) setVol(50); }
        else { player?.mute?.(); setMuted(true); }
    }, [player, muted, vol]);

    /* ─── Word click ───────────────────────────────────── */

    const onWordClick = useCallback(async (word: string, li: number, _wi: number) => {
        const w = word.replace(/[^\p{L}\p{N}'-]/gu, "").toLowerCase();
        if (!w || w.length < 1) return;
        setLoadingDef(true); setLoadingVi(true);
        setPanel({ type: "word", data: { word: w } as WordDefinition });
        setShowMobilePanel(true);

        const [defR, viR] = await Promise.allSettled([
            (song.language === 'en' || !song.language)
                ? fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`).then(r => r.ok ? r.json() : null)
                : Promise.resolve(null),
            translate(w, song.language || 'en'),
        ]);
        const def = defR.status === "fulfilled" && defR.value ? defR.value[0] as WordDefinition : null;
        const vi = viR.status === "fulfilled" ? viR.value : "";
        if (def) { def.viMeaning = vi; setPanel({ type: "word", data: def }); }
        else setPanel({ type: "word", data: { word: w, viMeaning: vi, meanings: [{ partOfSpeech: "—", definitions: [{ definition: t("analysis.noDefinition") }] }] } as WordDefinition });
        setLoadingDef(false); setLoadingVi(false);
    }, [t]);

    const onGrammarClick = useCallback((n: GrammarNote) => { setPanel({ type: "grammar", data: n }); setShowMobilePanel(true); }, []);

    const onSentenceClick = useCallback(async (li: number) => {
        const text = song.lyrics[li]?.text || "";
        setLoadingVi(true);
        setPanel({ type: "sentence", data: { text, lineIndex: li } });
        setShowMobilePanel(true);
        const vi = await translate(text, song.language || 'en');
        setPanel({ type: "sentence", data: { text, lineIndex: li, viTranslation: vi } });
        setLoadingVi(false);
    }, [song]);

    const onAddVocab = useCallback(() => {
        if (panel.type !== "word" || !panel.data) return;
        const d = panel.data as WordDefinition;
        addVocab({ word: d.word, meaning: d.meanings?.[0]?.definitions?.[0]?.definition || "", ipa: d.phonetic || d.phonetics?.[0]?.text || "", songId: song._id, songTitle: `${song.title} - ${song.artist}`, language: song.language || 'en', addedAt: new Date().toISOString() });
        setAddedWords(p => new Set(p).add(d.word.toLowerCase()));
    }, [panel, song, addVocab]);

    const playPron = useCallback((u: string) => { if (pronRef.current) pronRef.current.pause(); pronRef.current = new Audio(u); pronRef.current.play().catch(() => { }); }, []);
    const toggle = useCallback(() => { if (!player) return; player.getPlayerState?.() === 1 ? (player.pauseVideo(), setIsPlaying(false)) : (player.playVideo(), setIsPlaying(true)); }, [player]);
    const seekLine = useCallback((i: number) => { if (!player || !song.lyrics[i]) return; player.seekTo(song.lyrics[i].time, true); player.playVideo(); setIsPlaying(true); setCurrentLineIndex(i); }, [player, song]);
    const skip = useCallback((d: number) => { if (player) player.seekTo(Math.max(0, (player.getCurrentTime?.() || 0) + d), true); }, [player]);
    const gNote = (li: number, wi: number) => grammarNotes.find(n => n.lineIndex === li && wi >= n.startWord && wi <= n.endWord) || null;

    /* ─── Render lyric line ────────────────────────────── */

    const renderLine = (line: Lyric, li: number) => {
        const words = line.text.split(/\s+/);
        const cur = li === currentLineIndex;
        const past = li < currentLineIndex;
        return (
            <div key={li} ref={el => { lineRefs.current[li] = el; }}
                className={`group relative py-2.5 px-3 rounded-lg transition-all duration-500 cursor-pointer
                    ${cur ? "bg-primary/12 border border-primary/30" : past ? "opacity-30 hover:opacity-60" : "opacity-45 hover:opacity-75"}`}
                onClick={() => seekLine(li)}>
                <button className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-card/80 border border-border hover:bg-primary/10 z-10"
                    onClick={e => { e.stopPropagation(); onSentenceClick(li); }} title={t("analysis.sentenceAnalysis")}>
                    <MessageSquareText className="h-3 w-3 text-muted-foreground" />
                </button>
                <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 pr-7">
                    {words.map((w, wi) => {
                        const gn = gNote(li, wi); const cw = w.replace(/[^a-zA-Z'-]/g, "").toLowerCase(); const added = addedWords.has(cw);
                        return (
                            <span key={`${li}-${wi}`}
                                className={`relative inline-block px-0.5 rounded cursor-pointer transition-all duration-200
                                    ${cur ? "text-[1.1rem] font-semibold text-foreground" : "text-[0.95rem] text-muted-foreground"}
                                    ${gn ? "bg-amber-500/20 border-b-2 border-amber-500 hover:bg-amber-500/30" : "hover:bg-primary/15 hover:text-primary"}
                                    ${added ? "text-emerald-400" : ""}`}
                                onClick={e => { e.stopPropagation(); gn ? onGrammarClick(gn) : onWordClick(w, li, wi); }}>
                                {w}
                                {added && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />}
                            </span>
                        );
                    })}
                </div>
                <span className="absolute left-0.5 top-0 text-[8px] text-muted-foreground/20 font-mono opacity-0 group-hover:opacity-100 transition-opacity">{fmt(line.time)}</span>
            </div>
        );
    };

    /* ─── Render Knowledge Panel content ───────────────── */

    const renderKP = () => {
        if (panel.type === "empty") return (
            <div className="flex flex-col items-center justify-center h-full text-center gap-2 opacity-50">
                <BookOpen className="h-5 w-5 text-primary/40" />
                <p className="text-muted-foreground text-[11px]">{t("analysis.noSelection")}</p>
            </div>
        );

        if (panel.type === "word") {
            const d = panel.data as WordDefinition;
            const au = d.phonetics?.find(p => p.audio)?.audio;
            const saved = addedWords.has(d.word?.toLowerCase());
            return (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
                    <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                            <h3 className="text-base font-bold text-foreground capitalize truncate">{d.word}</h3>
                            {(d.phonetic || d.phonetics?.[0]?.text) && <p className="text-[11px] text-primary font-mono">{d.phonetic || d.phonetics?.[0]?.text}</p>}
                        </div>
                        {au && <Button size="sm" variant="outline" className="rounded-full w-7 h-7 p-0 flex-shrink-0 border-primary/30" onClick={() => playPron(au)}><Volume2 className="h-3 w-3 text-primary" /></Button>}
                    </div>
                    {/* Vietnamese */}
                    <div className="px-2.5 py-1.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                        <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">{t("analysis.viMeaning")}</span>
                        {loadingVi ? <div className="flex items-center gap-1 py-0.5"><Loader2 className="h-3 w-3 text-blue-400 animate-spin" /><span className="text-[11px] text-muted-foreground">{t("analysis.loading")}</span></div>
                            : <p className="text-sm text-foreground font-medium mt-0.5">{d.viMeaning || "—"}</p>}
                    </div>
                    {loadingDef && <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]"><Loader2 className="h-3 w-3 animate-spin" />{t("analysis.loading")}</div>}
                    {!loadingDef && d.meanings?.map((m, i) => (
                        <div key={i} className="space-y-0.5">
                            <Badge variant="secondary" className="text-[9px] px-1 py-0 h-4">{m.partOfSpeech}</Badge>
                            {m.definitions.slice(0, 2).map((dd, j) => (
                                <div key={j} className="pl-2 border-l-2 border-border">
                                    <p className="text-[11px] text-foreground leading-snug">{dd.definition}</p>
                                    {dd.example && <p className="text-[10px] text-muted-foreground italic">&quot;{dd.example}&quot;</p>}
                                </div>
                            ))}
                        </div>
                    ))}
                    {!loadingDef && <Button className={`w-full gap-1 text-[11px] h-7 ${saved ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-primary hover:bg-primary/90"}`} size="sm" onClick={onAddVocab} disabled={saved}>
                        {saved ? <><Check className="h-3 w-3" />{t("analysis.added")}</> : <><Plus className="h-3 w-3" />{t("analysis.addToCollection")}</>}
                    </Button>}
                </motion.div>
            );
        }

        if (panel.type === "grammar") {
            const n = panel.data as GrammarNote;
            return (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
                    <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px]"><Sparkles className="h-2.5 w-2.5 mr-0.5" />{t("analysis.grammar")}</Badge>
                    <h3 className="text-sm font-bold text-foreground">{n.grammarPattern}</h3>
                    <p className="text-[11px] text-primary font-mono">&quot;{n.highlightText}&quot;</p>
                    <div className="px-2.5 py-1.5 rounded-md bg-card border border-border">
                        <span className="text-[9px] font-bold text-foreground uppercase tracking-widest">{t("analysis.explanation")}</span>
                        <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">{n.explanation}</p>
                    </div>
                    {n.exampleSentence && <div className="px-2.5 py-1.5 rounded-md bg-primary/5 border border-primary/20">
                        <span className="text-[9px] font-bold text-foreground">Example</span>
                        <p className="text-[11px] text-muted-foreground italic mt-0.5">&quot;{n.exampleSentence}&quot;</p>
                    </div>}
                </motion.div>
            );
        }

        if (panel.type === "sentence") {
            const sd = panel.data as { text: string; lineIndex: number; viTranslation?: string };
            return (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
                    <Badge className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[9px]"><Languages className="h-2.5 w-2.5 mr-0.5" />{t("analysis.sentenceAnalysis")}</Badge>
                    <p className="text-[11px] font-bold text-foreground leading-relaxed">&quot;{sd.text}&quot;</p>
                    <div className="px-2.5 py-1.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                        <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">{t("analysis.viMeaning")}</span>
                        {loadingVi ? <div className="flex items-center gap-1 py-0.5"><Loader2 className="h-3 w-3 text-blue-400 animate-spin" /><span className="text-[11px] text-muted-foreground">{t("analysis.loading")}</span></div>
                            : <p className="text-sm text-foreground italic mt-0.5">{sd.viTranslation || "—"}</p>}
                    </div>
                    <div className="px-2.5 py-1.5 rounded-md bg-primary/5 border border-primary/20">
                        <span className="text-[9px] font-bold text-foreground">{t("analysis.wordBreakdown")}</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                            {sd.text.split(/\s+/).map((w, i) => (
                                <button key={i} className="px-1 py-0.5 text-[10px] rounded bg-background border border-border hover:border-primary/40 hover:bg-primary/10 transition-all"
                                    onClick={() => onWordClick(w, sd.lineIndex, i)}>{w}</button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            );
        }
        return null;
    };

    /* ═══════════════════════════════════════════════════════ */
    /*  RENDER — 2-col: Video Left (65%) | Sidebar Right     */
    /* ═══════════════════════════════════════════════════════ */

    const pct = dur > 0 ? (curTime / dur) * 100 : 0;

    return (
        <>
            {/* Inject hide-scrollbar CSS */}
            <style dangerouslySetInnerHTML={{ __html: SCROLLBAR_CSS }} />

            <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">

                {/* ═══ HEADER ═══ */}
                <header className="flex-shrink-0 h-11 bg-background/95 backdrop-blur-xl border-b border-border px-3 flex items-center justify-between z-50">
                    <div className="flex items-center gap-2 min-w-0">
                        <Button size="sm" variant="ghost" className="gap-1 text-muted-foreground hover:text-foreground h-7 px-1.5 text-xs" onClick={() => router.push("/browse")}>
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Home</span>
                        </Button>
                        <div className="h-4 w-px bg-border" />
                        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                            <BookOpen className="h-3 w-3 text-white" />
                        </div>
                        <p className="font-semibold text-foreground text-xs truncate">{song.title} — {song.artist}</p>
                    </div>
                    <Badge variant="secondary" className="gap-1 text-[10px]">
                        <BookOpen className="h-2.5 w-2.5" />{addedWords.size} {t("analysis.saved")}
                    </Badge>
                </header>

                {/* ═══ MAIN GRID ═══ */}
                <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-[65fr_35fr]">

                    {/* ──── LEFT: Video + Controls ──── */}
                    <div className="flex flex-col overflow-hidden bg-black">
                        {/* Video (fills width, aspect 16:9, object-fit cover) */}
                        <div className="flex-1 relative min-h-0">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-full h-full" style={{ aspectRatio: "16/9", maxHeight: "100%", maxWidth: "100%" }}>
                                    <div id="player-anchor" className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-700 text-[10px] font-mono">
                                        VIDEO_HOSTED_BY_PARENT
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Seekbar — flush to video */}
                        <div className="flex-shrink-0 bg-zinc-900">
                            <div ref={seekRef} className="relative h-[5px] bg-zinc-700 cursor-pointer group" onClick={onSeek}>
                                <div className="absolute inset-y-0 left-0 bg-zinc-600" style={{ width: `${Math.min(pct + 8, 100)}%` }} />
                                <div className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-150" style={{ width: `${pct}%` }} />
                                <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity border-2 border-zinc-900" style={{ left: `calc(${pct}% - 6px)` }} />
                            </div>

                            {/* Controls */}
                            <div className="flex items-center justify-between px-3 py-1">
                                <span className="text-[10px] text-zinc-400 font-mono tabular-nums w-16">{fmt(curTime)}</span>
                                <div className="flex items-center gap-0.5">
                                    <button className="p-1 text-zinc-400 hover:text-white transition-colors" onClick={() => skip(-10)}><SkipBack className="h-3.5 w-3.5" /></button>
                                    <button className="p-1.5 rounded-full bg-white text-black hover:bg-zinc-200 transition-colors mx-1" onClick={toggle}>
                                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                                    </button>
                                    <button className="p-1 text-zinc-400 hover:text-white transition-colors" onClick={() => skip(10)}><SkipForward className="h-3.5 w-3.5" /></button>
                                </div>
                                <div className="flex items-center gap-1 w-20 justify-end">
                                    <button className="p-0.5" onClick={toggleMute}>
                                        {muted || vol === 0 ? <VolumeX className="h-3 w-3 text-zinc-500" /> : <Volume2 className="h-3 w-3 text-zinc-400" />}
                                    </button>
                                    <input type="range" min="0" max="100" value={muted ? 0 : vol} onChange={onVol}
                                        className="w-12 h-[3px] accent-white cursor-pointer" />
                                    <span className="text-[10px] text-zinc-400 font-mono tabular-nums">{fmt(dur)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ──── RIGHT: Lyrics (60%) + Knowledge Panel (40%) ──── */}
                    <div className="hidden lg:flex flex-col overflow-hidden border-l border-border bg-background">

                        {/* Lyrics (60% height) */}
                        <div className="flex-[6] overflow-hidden flex flex-col min-h-0 border-b border-border">
                            <div className="flex-shrink-0 px-3 py-1.5 border-b border-border/50 flex items-center justify-between">
                                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Lyrics</span>
                                <span className="text-[9px] text-muted-foreground/40">{t("analysis.clickWord")}</span>
                            </div>
                            <div ref={lyricsRef} className="flex-1 overflow-y-auto space-y-0.5 px-2 hide-scrollbar min-h-0">
                                <div style={{ height: "35%" }} />
                                {song.lyrics.map((line, i) => renderLine(line, i))}
                                <div style={{ height: "40%" }} />
                            </div>
                        </div>

                        {/* Knowledge Panel (40% height) */}
                        <div className="flex-[4] overflow-hidden flex flex-col min-h-0">
                            <div className="flex-shrink-0 px-3 py-1.5 border-b border-border/50">
                                <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                                    <Sparkles className="h-3 w-3 text-primary" />{t("analysis.knowledgePanel")}
                                </h3>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2.5 hide-scrollbar min-h-0">
                                {renderKP()}
                            </div>
                            {grammarNotes.length > 0 && (
                                <div className="flex-shrink-0 border-t border-border/50 p-2">
                                    <div className="space-y-0.5 max-h-20 overflow-y-auto hide-scrollbar">
                                        {grammarNotes.slice(0, 4).map(n => (
                                            <button key={n._id} className="w-full text-left px-2 py-0.5 rounded bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/30 text-[10px]"
                                                onClick={() => onGrammarClick(n)}>
                                                <span className="text-amber-400 font-medium">{n.grammarPattern}</span>
                                                <span className="text-muted-foreground ml-1 text-[8px]">L{n.lineIndex + 1}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ─── Mobile: Bottom Panel ─── */}
                <AnimatePresence>
                    {showMobilePanel && panel.type !== "empty" && (
                        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border rounded-t-2xl shadow-2xl max-h-[55vh] overflow-y-auto hide-scrollbar">
                            <div className="sticky top-0 bg-card/95 backdrop-blur-sm px-3 py-2 border-b border-border flex items-center justify-between">
                                <h3 className="font-bold text-foreground text-xs flex items-center gap-1"><Sparkles className="h-3 w-3 text-primary" />{t("analysis.knowledgePanel")}</h3>
                                <Button size="sm" variant="ghost" className="rounded-full w-6 h-6 p-0" onClick={() => setShowMobilePanel(false)}><X className="h-3.5 w-3.5" /></Button>
                            </div>
                            <div className="p-3">{renderKP()}</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </>
    );
}
