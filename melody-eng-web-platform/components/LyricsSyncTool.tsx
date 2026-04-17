"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, SkipBack, Clock, Download, Copy, Check } from "lucide-react";

interface LyricLine {
    time: number;
    text: string;
}

export function LyricsSyncTool({ youtubeId, onApply }: { youtubeId: string, onApply?: (lrc: string) => void }) {
    const [plainLyrics, setPlainLyrics] = useState("");
    const [lyricLines, setLyricLines] = useState<string[]>([]);
    const [syncedLyrics, setSyncedLyrics] = useState<LyricLine[]>([]);
    const [currentLineIndex, setCurrentLineIndex] = useState(0);
    const [player, setPlayer] = useState<any>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [isCopied, setIsCopied] = useState(false);
    const playerRef = useRef<HTMLDivElement>(null);

    // Load YouTube IFrame API
    const loadPlayer = () => {
        if (player) return;

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

        (window as any).onYouTubeIframeAPIReady = () => {
            const ytPlayer = new (window as any).YT.Player('sync-youtube-player', {
                height: '100%',
                width: '100%',
                videoId: youtubeId,
                playerVars: {
                    autoplay: 0,
                    controls: 1,
                    modestbranding: 1,
                },
                events: {
                    onReady: (event: any) => {
                        setPlayer(event.target);
                    },
                    onStateChange: (event: any) => {
                        setIsPlaying(event.data === (window as any).YT.PlayerState.PLAYING);
                    },
                },
            });
        };
    };

    // Update current time
    useState(() => {
        const interval = setInterval(() => {
            if (player && player.getCurrentTime) {
                setCurrentTime(player.getCurrentTime());
            }
        }, 100);
        return () => clearInterval(interval);
    });

    const startSyncing = () => {
        const lines = plainLyrics.trim().split('\n').filter(line => line.trim());
        setLyricLines(lines);
        setSyncedLyrics([]);
        setCurrentLineIndex(0);
        loadPlayer();
    };

    const markCurrentLine = () => {
        if (currentLineIndex >= lyricLines.length) return;

        const newLine: LyricLine = {
            time: currentTime,
            text: lyricLines[currentLineIndex],
        };

        setSyncedLyrics([...syncedLyrics, newLine]);
        setCurrentLineIndex(currentLineIndex + 1);

        // Auto-pause after last line
        if (currentLineIndex + 1 >= lyricLines.length) {
            player?.pauseVideo();
        }
    };

    const resetSync = () => {
        setSyncedLyrics([]);
        setCurrentLineIndex(0);
        player?.seekTo(0, true);
    };

    const goBackOneLine = () => {
        if (syncedLyrics.length > 0) {
            const newSynced = syncedLyrics.slice(0, -1);
            setSyncedLyrics(newSynced);
            setCurrentLineIndex(currentLineIndex - 1);
        }
    };

    const generateLRC = () => {
        return syncedLyrics.map(line => {
            const minutes = Math.floor(line.time / 60);
            const seconds = Math.floor(line.time % 60);
            const centiseconds = Math.floor((line.time % 1) * 100);
            return `[${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}]${line.text}`;
        }).join('\n');
    };

    const copyLRC = () => {
        const lrc = generateLRC();
        navigator.clipboard.writeText(lrc);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const downloadLRC = () => {
        const lrc = generateLRC();
        const blob = new Blob([lrc], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lyrics.lrc';
        a.click();
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, '0')}`;
    };

    return (
        <div className="space-y-6">
            {/* Step 1: Input Plain Lyrics */}
            {lyricLines.length === 0 ? (
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle>Step 1: Enter Plain Lyrics</CardTitle>
                        <CardDescription>
                            Paste lyrics line by line (one lyric per line)
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Textarea
                            placeholder="The club isn't the best place to find a lover&#10;So the bar is where I go&#10;Me and my friends at the table doing shots"
                            value={plainLyrics}
                            onChange={(e) => setPlainLyrics(e.target.value)}
                            className="h-48 font-mono text-sm bg-secondary border-border"
                        />
                        <Button
                            onClick={startSyncing}
                            disabled={!plainLyrics.trim() || !youtubeId}
                            className="w-full"
                        >
                            Start Syncing
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Left: Video Player & Controls */}
                    <div className="space-y-4">
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle>Step 2: Sync with Video</CardTitle>
                                <CardDescription>
                                    Play the video and press SPACE or click button when each line starts
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* YouTube Player */}
                                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                                    <div id="sync-youtube-player" ref={playerRef}></div>
                                </div>

                                {/* Current Time */}
                                <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-secondary">
                                    <Clock className="h-5 w-5 text-primary" />
                                    <span className="text-2xl font-bold font-mono">
                                        {formatTime(currentTime)}
                                    </span>
                                </div>

                                {/* Current Line */}
                                <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary">
                                    <p className="text-xs text-muted-foreground mb-1">
                                        Line {currentLineIndex + 1} of {lyricLines.length}
                                    </p>
                                    <p className="text-lg font-medium text-foreground">
                                        {currentLineIndex < lyricLines.length
                                            ? lyricLines[currentLineIndex]
                                            : "✅ All lines synced!"
                                        }
                                    </p>
                                </div>

                                {/* Controls */}
                                <div className="grid grid-cols-3 gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={goBackOneLine}
                                        disabled={syncedLyrics.length === 0}
                                    >
                                        <SkipBack className="h-4 w-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={markCurrentLine}
                                        disabled={currentLineIndex >= lyricLines.length}
                                        className="bg-primary"
                                    >
                                        <Clock className="h-4 w-4 mr-2" />
                                        Mark Line
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={resetSync}
                                    >
                                        Reset
                                    </Button>
                                </div>

                                {/* Progress */}
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Progress</span>
                                        <span>{syncedLyrics.length} / {lyricLines.length}</span>
                                    </div>
                                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary transition-all duration-300"
                                            style={{ width: `${(syncedLyrics.length / lyricLines.length) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Synced Lyrics Preview */}
                    <div className="space-y-4">
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle>Synced Lyrics Preview</CardTitle>
                                <CardDescription>
                                    LRC format - ready to paste into admin form
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {syncedLyrics.length > 0 ? (
                                    <>
                                        <div className="max-h-96 overflow-y-auto space-y-2 p-3 bg-secondary rounded-lg">
                                            {syncedLyrics.map((line, index) => (
                                                <div key={index} className="flex gap-2 text-sm font-mono">
                                                    <Badge variant="outline" className="bg-primary/20 text-primary shrink-0">
                                                        {formatTime(line.time)}
                                                    </Badge>
                                                    <span className="text-foreground">{line.text}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* LRC Output */}
                                        <Textarea
                                            value={generateLRC()}
                                            readOnly
                                            className="h-32 font-mono text-xs bg-secondary border-border"
                                        />

                                        {/* Export Buttons */}
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                variant="outline"
                                                onClick={copyLRC}
                                                disabled={syncedLyrics.length === 0}
                                            >
                                                {isCopied ? (
                                                    <>
                                                        <Check className="h-4 w-4 mr-2" />
                                                        Copied!
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-4 w-4 mr-2" />
                                                        Copy LRC
                                                    </>
                                                )}
                                            </Button>
                                            <Button
                                                onClick={downloadLRC}
                                                disabled={syncedLyrics.length === 0}
                                            >
                                                <Download className="h-4 w-4 mr-2" />
                                                Download
                                            </Button>
                                        </div>

                                        {onApply && (
                                            <Button
                                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                                                onClick={() => onApply(generateLRC())}
                                                disabled={syncedLyrics.length === 0}
                                            >
                                                <Check className="h-4 w-4 mr-2" />
                                                Apply to Song Form
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <Clock className="h-12 w-12 text-muted-foreground mb-3" />
                                        <p className="text-muted-foreground">
                                            Start marking lines to see synced lyrics here
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
