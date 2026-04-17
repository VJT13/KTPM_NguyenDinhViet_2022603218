"use client";

import { Button } from "@/components/ui/button";
import { Music, Play, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { MusicNotes } from "./music-notes";
import { AnimatedBackground } from "./ui/animated-background";
import { SoundWave } from "./sound-wave";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 pt-20 pb-10">
      <AnimatedBackground />

      {/* Music Notes Animation */}
      <MusicNotes />

      <div className="relative z-10 max-w-6xl mx-auto text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-md mb-8 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold tracking-[0.15em] uppercase text-emerald-300/90">
            Học ngôn ngữ qua âm nhạc
          </span>
        </motion.div>

        {/* Headline — pr-2 prevents italic clipping on the right edge */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
          className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-7 leading-[1.1]"
        >
          <span className="text-white">Làm chủ ngôn ngữ</span>
          <br />
          <span className="text-gradient-emerald-blue animate-glow italic inline-block pr-3">
            Qua từng nhịp điệu
          </span>
        </motion.h1>

        {/* Sound Wave with Now Playing Song */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mb-8"
        >
          {/* Waveform */}
          <div className="max-w-2xl mx-auto">
            <SoundWave />
          </div>
          {/* Now Playing Song Info */}
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs md:text-sm text-white/50 tracking-wide">
              Đang phát:
            </span>
            <span className="text-xs md:text-sm text-white/70 font-medium">
              Shape of You — Ed Sheeran
            </span>

          </div>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          Học từ vựng, luyện phát âm và nắm ngữ pháp — tất cả qua những bài hát bạn yêu thích,
          được hỗ trợ bởi AI tiên tiến.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <Link href="/browse">
            <Button size="lg" className="h-14 px-10 gap-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white border-0 shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all hover:scale-105 active:scale-95 group">
              <Play className="w-5 h-5 fill-current" />
              <span className="font-bold">Bắt đầu học miễn phí</span>
              <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
            </Button>
          </Link>
          <Link href="/browse">
            <Button size="lg" variant="outline" className="h-14 px-10 gap-2 bg-white/5 backdrop-blur-sm border-white/10 text-white hover:bg-white/10 transition-all font-bold">
              <Music className="w-5 h-5" />
              Khám phá bài hát
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.4 }}
          className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16 pt-12 border-t border-white/5"
        >
          {[
            { value: "10K+", label: "Bài hát" },
            { value: "500K+", label: "Người học" },
            { value: "95%", label: "Độ chính xác" },
            { value: "4.9", label: "Đánh giá" },
          ].map((stat, index) => (
            <div key={index} className="text-center group">
              <div className="text-3xl md:text-4xl font-black text-white mb-2 group-hover:text-emerald-400 transition-colors duration-300">
                {stat.value}
              </div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Decorative Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent pointer-events-none z-[2]" />
    </section>
  );
}
