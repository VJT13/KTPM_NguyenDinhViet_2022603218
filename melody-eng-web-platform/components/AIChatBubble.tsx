"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  X,
  Copy,
  Check,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { aiMentorApi, ToolCall } from "@/lib/api";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/contexts/UserContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Trash2 } from "lucide-react";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

export function AIChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Xin chào! Mình là Melody Mentor 🎵\nHãy hỏi mình bất cứ điều gì về ngữ pháp, từ vựng tiếng Anh hoặc ý nghĩa lời bài hát nhé!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { stats, getRank } = useUser();
  const { t } = useLanguage();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsTyping(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessages((prev) => [
          ...prev,
          {
            id: prev.length + 1,
            role: "assistant",
            content: "⚠️ Bạn cần đăng nhập trước để chat với mình nhé!",
          },
        ]);
        setIsTyping(false);
        return;
      }

      const userContext = {
        level: stats.level,
        experience: stats.currentXP,
        starPoints: stats.totalStars,
        rankName: t(getRank(stats.level).name),
        currentPath: pathname,
      };

      const data = await aiMentorApi.chat(currentInput, undefined, userContext, token);
      
      setMessages((prev) => [
        ...prev,
        { id: prev.length + 1, role: "assistant", content: data.response },
      ]);

      // Handle Tool Calls (AI ra lệnh)
      if (data.toolCalls && data.toolCalls.length > 0) {
        data.toolCalls.forEach((call: ToolCall) => {
          if (call.name === "navigateTo") {
            const { path } = call.args;
            if (path) {
              setTimeout(() => {
                router.push(path);
              }, 1500); // Chờ 1.5s để user kịp đọc lý do AI chuyển trang
            }
          } else if (call.name === "searchSongs") {
            const { query } = call.args;
            if (query) {
              router.push(`/browse?search=${encodeURIComponent(query)}`);
            }
          }
        });
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          role: "assistant",
          content: `❌ ${error.message || "Đã có lỗi xảy ra. Hãy thử lại nhé!"}`,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const resetChat = async () => {
    if (!window.confirm("Bạn có chắc muốn xóa lịch sử trò chuyện này?")) return;
    
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/ai-mentor/reset`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
      });

      setMessages([
        {
          id: 1,
          role: "assistant",
          content: "Lịch sử đã được xóa sạch! Mình đã sẵn sàng cho những câu hỏi mới của bạn. 🎵",
        },
      ]);
    } catch (error) {
      console.error("Failed to reset chat:", error);
    }
  };

  const copyMessage = (id: number, content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 ${
          isOpen
            ? "bg-rose-500 hover:bg-rose-600 rotate-0"
            : "bg-gradient-to-br from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400"
        }`}
        style={{
          boxShadow: isOpen
            ? "0 4px 20px rgba(244,63,94,0.4)"
            : "0 4px 20px rgba(16,185,129,0.4)",
        }}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <MessageCircle className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Pulse ring animation when closed */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-emerald-500/30 animate-ping pointer-events-none" />
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-in slide-in-from-bottom-4 fade-in duration-300"
          style={{
            background: "linear-gradient(145deg, hsl(222 47% 11%), hsl(224 47% 14%))",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(16,185,129,0.1)",
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-emerald-600/20 to-cyan-600/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Melody Mentor
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                </h3>
                <p className="text-[11px] text-emerald-400/80">Gia sư Tiếng Anh AI • Trực tuyến</p>
              </div>
              <button 
                onClick={resetChat}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-rose-400 transition-colors"
                title="Xóa lịch sử"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Messages */}
          <div className="h-[350px] overflow-y-auto p-3 space-y-3 scrollbar-thin">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${
                  message.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === "assistant"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-cyan-500/20 text-cyan-400"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Bot className="h-3.5 w-3.5" />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                </div>
                <div
                  className={`max-w-[75%] rounded-xl px-3 py-2 text-[13px] leading-relaxed ${
                    message.role === "assistant"
                      ? "bg-white/5 text-white/90 border border-white/5"
                      : "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.role === "assistant" && message.id > 1 && (
                    <button
                      onClick={() => copyMessage(message.id, message.content)}
                      className="mt-1.5 flex items-center gap-1 text-[10px] text-white/40 hover:text-white/70 transition-colors"
                    >
                      {copied === message.id ? (
                        <><Check className="h-3 w-3" /> Copied</>
                      ) : (
                        <><Copy className="h-3 w-3" /> Copy</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Bot className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl px-3 py-2">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.15s]" />
                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/10 bg-white/[0.02]">
            <div className="flex gap-2">
              <Input
                placeholder="Hỏi về tiếng Anh..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm h-10 rounded-xl focus-visible:ring-emerald-500/50"
              />
              <Button
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                size="sm"
                className="h-10 w-10 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 p-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
