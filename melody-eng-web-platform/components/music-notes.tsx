"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const NOTES = ["♪", "♫", "♬", "♩", "🎶", "🎼"];

interface Note {
    id: number;
    char: string;
    x: number;
    y: number;
    size: number;
    duration: number;
    delay: number;
    opacity: number;
}

export function MusicNotes() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const newNotes = Array.from({ length: 20 }).map((_, i) => ({
            id: i,
            char: NOTES[Math.floor(Math.random() * NOTES.length)],
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * (40 - 20) + 20,
            duration: Math.random() * (20 - 10) + 10,
            delay: Math.random() * 10,
            opacity: Math.random() * (0.6 - 0.3) + 0.3, // Brighter opacity
        }));
        setNotes(newNotes);
    }, []);

    if (!mounted) return null;

    return (
        <div suppressHydrationWarning className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
            {notes.map((note) => (
                <motion.div
                    key={note.id}
                    initial={{
                        opacity: 0,
                        y: 0,
                        rotate: 0
                    }}
                    animate={{
                        opacity: [0, note.opacity, note.opacity, 0],
                        y: -1000, // Move up by 1000px
                        rotate: Math.random() > 0.5 ? 360 : -360,
                    }}
                    transition={{
                        duration: note.duration,
                        delay: note.delay,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    style={{
                        position: "absolute",
                        left: `${note.x}%`,
                        bottom: "-10%",
                        fontSize: `${note.size}px`,
                        color: "var(--primary)", // Corrected back to var() since it contains oklch()
                        filter: "drop-shadow(0 0 8px oklch(0.75 0.18 165 / 0.5))", // Explicit glow
                    }}
                >
                    {note.char}
                </motion.div>
            ))}
        </div>
    );
}
