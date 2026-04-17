"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  BookOpen,
  Music,
  Lightbulb,
  Volume2,
  Copy,
  Check,
  Swords,
  Trophy,
  Clock,
  Star,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/header";
import { aiMentorApi } from "@/lib/api";
import Link from "next/link";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

const suggestedQuestions = [
  "'Shape of you' trong bài của Ed Sheeran nghĩa là gì?",
  "Giải thích ngữ pháp trong câu 'I've been loving you'",
  "'Gonna' và 'going to' khác nhau như thế nào?",
  "Tại sao ca sĩ hay dùng từ 'ain't'?",
  "Thì Hiện tại Hoàn thành là gì? Cho ví dụ đi.",
  "Giải thích từ 'vibe' trong tiếng Anh hiện đại.",
];

const battleQuestions = [
  {
    question: "Fill in the blank: 'I'm in love with the ___ of you'",
    options: ["shape", "form", "look", "style"],
    correct: 0,
  },
  {
    question: "What tense is used in 'I've been waiting'?",
    options: ["Simple past", "Present perfect continuous", "Past perfect", "Future"],
    correct: 1,
  },
  {
    question: "Which word is a slang in 'gonna'?",
    options: ["Going", "To", "Going to", "Want"],
    correct: 2,
  },
];

export default function AIMentorPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [battleMode, setBattleMode] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [battleScore, setBattleScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check login status
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  // Initialize first message on client only
  useEffect(() => {
    setMessages([
      {
        id: 1,
        role: "assistant",
        content:
        "Xin chào! Mình là **Melody Mentor** — Gia sư Tiếng Anh AI của bạn 🎵\n\nHãy hỏi mình về:\n• **Ngữ pháp** — các thì, cấu trúc câu\n• **Từ vựng** — nghĩa của từ, từ đồng nghĩa\n• **Lời bài hát** — giải thích bất kỳ câu hát nào\n• **Tiếng lóng & Thành ngữ** — cách nói hiện đại\n• **Phát âm** — cách đọc từ đúng\n\nBấm vào câu hỏi gợi ý bên phải để bắt đầu nhé!",
        timestamp: new Date(),
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (battleMode && !showResult && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
    if (timeLeft === 0 && !showResult) {
      handleBattleAnswer(-1);
    }
  }, [battleMode, timeLeft, showResult]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsTyping(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        // Not logged in — show login prompt
        const loginMsg: Message = {
          id: messages.length + 2,
          role: "assistant",
          content: "⚠️ Bạn cần **đăng nhập** trước để chat với mình. Hãy đăng nhập rồi quay lại nhé!",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, loginMsg]);
        setIsTyping(false);
        return;
      }

      // Call real AI API
      const data = await aiMentorApi.chat(currentInput, undefined, token);

      const aiResponse: Message = {
        id: messages.length + 2,
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error: any) {
      const errorMsg: Message = {
        id: messages.length + 2,
        role: "assistant",
        content: `❌ Xin lỗi, đã có lỗi xảy ra: ${error.message || 'Vui lòng thử lại sau.'}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const copyMessage = (id: number, content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleBattleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    if (answerIndex === battleQuestions[currentQuestion].correct) {
      setBattleScore((prev) => prev + 100 + timeLeft * 5);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < battleQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimeLeft(15);
    } else {
      setBattleMode(false);
      setCurrentQuestion(0);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimeLeft(15);
    }
  };

  const startBattle = () => {
    setBattleMode(true);
    setBattleScore(0);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setTimeLeft(15);
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-background">
      <Header />

      <main suppressHydrationWarning className="pt-24 pb-8 container mx-auto px-4">
        <Tabs defaultValue="chat" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Gia Sư AI</h1>
              <p className="text-muted-foreground">Trợ lý học Tiếng Anh cá nhân của bạn</p>
            </div>
            <TabsList className="bg-secondary">
              <TabsTrigger value="chat" className="gap-2">
                <Bot className="h-4 w-4" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="battle" className="gap-2">
                <Swords className="h-4 w-4" />
                Battle AI
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="chat" className="mt-6">
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Chat Area */}
              <div className="lg:col-span-3">
                <Card className="bg-card border-border h-[calc(100vh-280px)] flex flex-col">
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""
                          }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${message.role === "assistant"
                            ? "bg-primary/10 text-primary"
                            : "bg-accent/10 text-accent"
                            }`}
                        >
                          {message.role === "assistant" ? (
                            <Bot className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === "assistant"
                            ? "bg-secondary text-foreground"
                            : "bg-primary text-primary-foreground"
                            }`}
                        >
                          <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                          {message.role === "assistant" && (
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => copyMessage(message.id, message.content)}
                              >
                                {copied === message.id ? (
                                  <Check className="h-3 w-3 mr-1" />
                                ) : (
                                  <Copy className="h-3 w-3 mr-1" />
                                )}
                                Copy
                              </Button>
                              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                                <Volume2 className="h-3 w-3 mr-1" />
                                Nghe
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-secondary rounded-2xl px-4 py-3">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
                            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-4 border-t border-border">
                    {!isLoggedIn && (
                      <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <LogIn className="h-4 w-4 text-amber-500" />
                        <span className="text-xs text-amber-400">
                          Vui lòng{" "}
                          <Link href="/login" className="underline font-semibold">đăng nhập</Link>
                          {" "}để chat với Gia Sư AI.
                        </span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Hỏi bất cứ điều gì về Tiếng Anh..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                        className="bg-secondary border-border"
                      />
                      <Button onClick={sendMessage} disabled={!input.trim() || isTyping}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <Card className="bg-card border-border p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-accent" />
                    Câu hỏi gợi ý
                  </h3>
                  <div className="space-y-2">
                    {suggestedQuestions.map((question, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        className="w-full justify-start text-left h-auto py-2 px-3 text-sm text-muted-foreground hover:text-foreground"
                        onClick={() => setInput(question)}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </Card>

                <Card className="bg-card border-border p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Chủ đề
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                      <BookOpen className="h-3 w-3 mr-1" />
                      Ngữ pháp
                    </Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                      <Music className="h-3 w-3 mr-1" />
                      Lời bài hát
                    </Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                      Tiếng lóng
                    </Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                      Thành ngữ
                    </Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                      Phát âm
                    </Badge>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="battle" className="mt-6">
            <div className="max-w-2xl mx-auto">
              {!battleMode ? (
                <Card className="bg-card border-border p-8 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <Swords className="h-10 w-10 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">AI Battle Mode</h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Test your English knowledge against AI! Answer questions as fast as you can to earn more points.
                  </p>
                  <div className="flex items-center justify-center gap-6 mb-8">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-foreground">3</p>
                      <p className="text-sm text-muted-foreground">Questions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-foreground">15s</p>
                      <p className="text-sm text-muted-foreground">Per Question</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-accent">100+</p>
                      <p className="text-sm text-muted-foreground">Points Each</p>
                    </div>
                  </div>
                  <Button size="lg" onClick={startBattle} className="gap-2">
                    <Swords className="h-5 w-5" />
                    Start Battle
                  </Button>
                </Card>
              ) : (
                <Card className="bg-card border-border p-6">
                  {/* Battle Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        Q{currentQuestion + 1}/{battleQuestions.length}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4 text-accent" />
                        <span className="font-semibold text-foreground">{battleScore}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span
                        className={`font-mono font-bold ${timeLeft <= 5 ? "text-rose-500" : "text-foreground"
                          }`}
                      >
                        {timeLeft}s
                      </span>
                    </div>
                  </div>

                  <Progress value={(timeLeft / 15) * 100} className="h-2 mb-6" />

                  {/* Question */}
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-foreground text-center mb-8">
                      {battleQuestions[currentQuestion].question}
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                      {battleQuestions[currentQuestion].options.map((option, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          className={`h-14 text-base bg-transparent ${showResult
                            ? index === battleQuestions[currentQuestion].correct
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                              : selectedAnswer === index
                                ? "border-rose-500 bg-rose-500/10 text-rose-400"
                                : ""
                            : selectedAnswer === index
                              ? "border-primary bg-primary/10"
                              : ""
                            }`}
                          onClick={() => !showResult && handleBattleAnswer(index)}
                          disabled={showResult}
                        >
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Result */}
                  {showResult && (
                    <div className="text-center">
                      <div
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${selectedAnswer === battleQuestions[currentQuestion].correct
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-rose-500/10 text-rose-400"
                          }`}
                      >
                        {selectedAnswer === battleQuestions[currentQuestion].correct ? (
                          <>
                            <Check className="h-5 w-5" />
                            Correct! +{100 + timeLeft * 5} points
                          </>
                        ) : (
                          <>
                            <Trophy className="h-5 w-5" />
                            Wrong! The answer was: {battleQuestions[currentQuestion].options[battleQuestions[currentQuestion].correct]}
                          </>
                        )}
                      </div>
                      <Button onClick={nextQuestion}>
                        {currentQuestion < battleQuestions.length - 1 ? "Next Question" : "See Results"}
                      </Button>
                    </div>
                  )}
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
