"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Speech } from "lucide-react";

interface CommandBarProps {
  open: boolean;
  generating: boolean;
  onClose: () => void;
  onSubmit: (prompt: string) => void;
}

const SUGGESTIONS = [
  "A neon Pomodoro timer with ambient sounds",
  "Kanban board to track my hackathon tasks",
  "A mini Spotify-style music player UI",
  "Habit tracker with weekly heatmap",
  "Live cryptocurrency price ticker",
];

export default function CommandBar({
  open,
  generating,
  onClose,
  onSubmit,
}: CommandBarProps) {
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setInput("");
      setListening(false);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (!open) window.dispatchEvent(new CustomEvent("morph:openCommand"));
      }
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || generating) return;
    
    // Voice acknowledgment (Text-to-Speech)
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance("Compiling module");
      utterance.pitch = 0.8;
      utterance.rate = 1.2;
      window.speechSynthesis.speak(utterance);
    }

    onSubmit(input.trim());
    setInput("");
  };

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);
    
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result) => result.transcript)
        .join("");
      setInput(transcript);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    
    recognition.start();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[900] bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="fixed left-1/2 top-[18%] z-[950] w-[580px] -translate-x-1/2"
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
          >
            <div className={`absolute -inset-1 rounded-2xl bg-gradient-to-r blur-xl transition-colors duration-1000 ${listening ? 'from-cyan-500/40 via-teal-500/40 to-indigo-500/40 opacity-100 animate-pulse' : 'from-indigo-500/20 via-purple-500/20 to-cyan-500/20'}`} />

            <div className="glass relative rounded-2xl overflow-hidden shadow-2xl">
              <div className="shimmer-border h-[2px] w-full" />

              <form onSubmit={handleSubmit} className="relative">
                <div className="flex items-center gap-3 px-5 py-4">
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${listening ? 'bg-cyan-500/30 text-cyan-300 animate-pulse' : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 hover:text-white'}`}
                    title="Use Voice (ElevenLabs Simulation)"
                  >
                    {listening ? <Speech size={16} /> : <Mic size={16} />}
                  </button>

                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={listening ? "Listening to your request..." : "Describe the app you want to create..."}
                    disabled={generating}
                    className="flex-1 bg-transparent text-[15px] text-white placeholder-white/30 outline-none disabled:opacity-50 font-['Inter']"
                  />

                  <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-white/30">
                    ↵ Enter
                  </kbd>
                </div>
              </form>

              <div className="mx-5 h-px bg-white/5" />

              <div className="px-5 py-3">
                <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-white/20">
                  Suggestions
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setInput(s);
                        inputRef.current?.focus();
                      }}
                      className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-1.5 text-[12px] text-white/40 transition-all hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-300"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
