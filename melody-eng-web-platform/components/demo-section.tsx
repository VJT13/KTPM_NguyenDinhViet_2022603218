"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  CheckCircle,
  XCircle,
  Lightbulb,
} from "lucide-react";

const lyrics = [
  { text: "When I was young, I never needed ______", answer: "anyone", filled: false },
  { text: "And making love was just for ______", answer: "fun", filled: false },
  { text: "Those days are ______, now I find", answer: "gone", filled: false },
  { text: "That if I close my ______ it's easier to find", answer: "eyes", filled: false },
];

export function DemoSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(lyrics.map(() => null));
  const [showHint, setShowHint] = useState(false);

  const handleAnswer = (lineIndex: number, answer: string) => {
    const newAnswers = [...answers];
    newAnswers[lineIndex] = answer;
    setAnswers(newAnswers);
  };

  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
            Trải Nghiệm Ngay
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Thử chế độ Điền Từ — Điền vào chỗ trống trong khi nghe nhạc
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          {/* Player Card */}
          <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm overflow-hidden">
            {/* Song Info */}
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center">
                  <span className="text-2xl">🎵</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">All By Myself</h3>
                  <p className="text-muted-foreground text-sm">Celine Dion</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    Cấp 1
                  </span>
                  <span className="px-3 py-1 rounded-full bg-accent/10 text-accent-foreground text-xs font-medium">
                    +50 ⭐
                  </span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground">1:24</span>
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full w-1/3 bg-primary rounded-full" />
                </div>
                <span className="text-xs text-muted-foreground">4:32</span>
              </div>
            </div>

            {/* Controls */}
            <div className="px-6 py-4 border-b border-border flex items-center justify-center gap-4">
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                className="w-12 h-12 rounded-full"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <SkipForward className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Lyrics Exercise */}
            <div className="p-6 space-y-4">
              {lyrics.map((line, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl transition-all duration-300 ${
                    currentLine === index
                      ? "bg-primary/10 border border-primary/30"
                      : "bg-secondary/50"
                  }`}
                  onClick={() => setCurrentLine(index)}
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-foreground">
                      {line.text.split("______")[0]}
                    </span>
                    {answers[index] ? (
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-medium ${
                          answers[index] === line.answer
                            ? "bg-primary/20 text-primary"
                            : "bg-destructive/20 text-destructive"
                        }`}
                      >
                        {answers[index]}
                        {answers[index] === line.answer ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                      </span>
                    ) : (
                      <input
                        type="text"
                        placeholder="Nhập ở đây..."
                        className="px-3 py-1 rounded-lg bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary w-32"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAnswer(index, (e.target as HTMLInputElement).value);
                          }
                        }}
                      />
                    )}
                    <span className="text-foreground">
                      {line.text.split("______")[1]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Hint Section */}
            <div className="px-6 pb-6">
              <Button
                variant="outline"
                className="w-full gap-2 bg-transparent"
                onClick={() => setShowHint(!showHint)}
              >
                <Lightbulb className="w-4 h-4" />
                {showHint ? "Ẩn gợi ý" : "Hiện gợi ý"} (-10 ⭐)
              </Button>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 p-4 rounded-xl bg-accent/10 text-sm"
                >
                  <p className="text-accent-foreground">
                    <strong>Gợi ý:</strong> Hãy lắng nghe kỹ các nguyên âm. Những từ còn 
                    thiếu là các từ tiếng Anh thông dụng liên quan đến cảm xúc và nhận thức.
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
