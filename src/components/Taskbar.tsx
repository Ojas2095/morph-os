"use client";

import React from "react";
import { motion } from "framer-motion";
import type { MorphWindow } from "@/lib/types";

interface TaskbarProps {
  windows: MorphWindow[];
  onToggleWindow: (id: string) => void;
  onFocusWindow: (id: string) => void;
  onOpenCommand: () => void;
}

export default function Taskbar({
  windows,
  onToggleWindow,
  onFocusWindow,
  onOpenCommand,
}: TaskbarProps) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const dateStr = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[800] flex items-center px-3 py-1.5">
      <div className="glass mx-auto flex w-full max-w-4xl items-center gap-1 rounded-xl px-3 py-1.5 shadow-lg">
        {/* MorphOS logo / Spark button */}
        <button
          onClick={onOpenCommand}
          className="group mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 shadow-md transition-all hover:scale-105 hover:shadow-indigo-500/30 active:scale-95"
          title="Open Command Bar (Ctrl+K)"
        >
          <svg
            className="h-4 w-4 text-white transition-transform group-hover:rotate-12"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"
            />
          </svg>
        </button>

        {/* Divider */}
        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* Window pills */}
        <div className="flex flex-1 items-center gap-1 overflow-x-auto">
          {windows.length === 0 && (
            <p className="px-2 text-[11px] text-white/20 italic">
              No apps running — summon one with ✨
            </p>
          )}
          {windows.map((w) => (
            <motion.button
              key={w.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => {
                if (w.minimized) onToggleWindow(w.id);
                onFocusWindow(w.id);
              }}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all ${
                w.minimized
                  ? "bg-white/[0.03] text-white/30 hover:bg-white/[0.06]"
                  : "bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25"
              }`}
              title={w.title}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  w.loading
                    ? "animate-pulse bg-amber-400"
                    : w.minimized
                    ? "bg-white/20"
                    : "bg-indigo-400"
                }`}
              />
              <span className="max-w-[120px] truncate">{w.title}</span>
            </motion.button>
          ))}
        </div>

        {/* Divider */}
        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* System tray */}
        <div className="flex shrink-0 items-center gap-3 text-[11px] text-white/40">
          <span>{timeStr}</span>
          <span className="text-white/15">·</span>
          <span>{dateStr}</span>
        </div>
      </div>
    </div>
  );
}
