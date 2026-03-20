"use client";
import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "ai";
  content: string;
  ts: Date;
}

const SUGGESTIONS = [
  "Explain SQL injection in simple terms",
  "How do I fix hardcoded credentials?",
  "What is CVSS scoring?",
  "Show me OWASP Top 10",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", content: "Hi! I'm your CodeSentinel AI assistant. I can explain vulnerabilities, suggest fixes, or analyze your scan results. What would you like to know?", ts: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text?: string) {
    const msg = text ?? input;
    if (!msg.trim() || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: msg, ts: new Date() }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, history: messages.slice(-6).map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })) }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "ai", content: data.response ?? "I couldn't process that. Please try again.", ts: new Date() }]);
    } catch {
      setMessages((m) => [...m, { role: "ai", content: "Sorry, something went wrong. Please check your ANTHROPIC_API_KEY.", ts: new Date() }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 w-[340px] h-[480px] bg-bg-1 border border-border-2 rounded-2xl flex flex-col shadow-2xl z-50 animate-fade-in">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-border">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Bot size={15} className="text-bg-0" />
            </div>
            <div>
              <p className="text-sm font-bold">AI Assistant</p>
              <p className="text-[10px] text-green-400">● Online · General Security V2</p>
            </div>
            <button className="ml-auto btn-ghost p-1.5" onClick={() => setOpen(false)}><X size={14} /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed",
                  m.role === "user" ? "bg-accent/15 text-txt" : "bg-bg-2 text-txt")}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-bg-2 px-3.5 py-2.5 rounded-xl text-sm text-txt-2">
                  <span className="animate-pulse">Thinking…</span>
                </div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}
                    className="text-[11px] bg-bg-2 border border-border px-2.5 py-1 rounded-full text-txt-2 hover:text-accent hover:border-accent/40 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Context bar */}
          <div className="px-4 py-2 border-t border-border text-[10px] text-txt-3">
            Context: current space · findings · scan history
          </div>

          {/* Input */}
          <div className="px-3 pb-3">
            <div className="flex gap-2 items-center">
              <input
                className="input-base flex-1 text-sm py-2"
                placeholder="Ask about vulnerabilities…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <button className="btn-primary py-2 px-3" onClick={() => send()}>
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trigger button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "fixed bottom-6 right-6 w-12 h-12 rounded-full flex items-center justify-center z-50 shadow-lg transition-all",
          open ? "bg-bg-2 border border-border-2" : "bg-gradient-to-br from-accent to-accent-2 shadow-[0_4px_20px_rgba(0,212,220,0.4)] hover:scale-105"
        )}
      >
        {open ? <X size={18} className="text-txt-2" /> : <Bot size={20} className="text-bg-0" />}
      </button>
    </>
  );
}
