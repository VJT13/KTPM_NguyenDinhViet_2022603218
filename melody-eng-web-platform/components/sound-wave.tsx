"use client";

import { motion } from "framer-motion";

/**
 * Animated audio waveform bars — prominent visual band simulating music playing.
 */
export function SoundWave() {
  const bars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    delay: Math.random() * 1.2,
    duration: 0.4 + Math.random() * 0.6,
    minHeight: 6,
    maxHeight: 20 + Math.random() * 60,
  }));

  return (
    <div className="w-full flex items-end justify-center gap-[2px] md:gap-[3px] h-20 md:h-28 overflow-hidden pointer-events-none">
      {bars.map((bar) => (
        <motion.div
          key={bar.id}
          className="w-[3px] md:w-[4px] rounded-t-sm bg-gradient-to-t from-emerald-500 to-cyan-400"
          style={{ opacity: 0.7 }}
          initial={{ height: bar.minHeight }}
          animate={{
            height: [bar.minHeight, bar.maxHeight, bar.minHeight],
          }}
          transition={{
            duration: bar.duration,
            delay: bar.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/**
 * Compact inline waveform for use in feature cards or smaller UI sections.
 */
export function MiniSoundWave({ className = "" }: { className?: string }) {
  const bars = Array.from({ length: 5 }, (_, i) => ({
    id: i,
    delay: i * 0.15,
    duration: 0.5 + Math.random() * 0.4,
  }));

  return (
    <div className={`flex items-end gap-[2px] h-4 ${className}`}>
      {bars.map((bar) => (
        <motion.div
          key={bar.id}
          className="w-[2px] rounded-full bg-emerald-400"
          initial={{ height: 4 }}
          animate={{ height: [4, 16, 4] }}
          transition={{
            duration: bar.duration,
            delay: bar.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
