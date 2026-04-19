"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Sparkles, TerminalSquare, Box } from "lucide-react";
import type { MorphWindow, SavedApp } from "@/lib/types";

interface DockProps {
  windows: MorphWindow[];
  savedApps: SavedApp[];
  onToggleWindow: (id: string) => void;
  onFocusWindow: (id: string) => void;
  onOpenCommand: () => void;
  onLaunchSavedApp: (app: SavedApp) => void;
}

function DockIcon({
  mouseX,
  icon,
  label,
  onClick,
  active,
}: {
  mouseX: any;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-150, 0, 150], [40, 70, 40]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 150, damping: 12 });

  return (
    <div className="relative group flex flex-col items-center">
      {/* Tooltip */}
      <div className="absolute -top-10 scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-200 ease-out origin-bottom">
        <div className="bg-[#1e1e2f]/90 backdrop-blur-md text-white text-[11px] px-3 py-1.5 rounded-lg whitespace-nowrap shadow-xl border border-white/10 tracking-wide font-medium">
          {label}
        </div>
      </div>
      
      <motion.button
        ref={ref}
        style={{ width, height: width }}
        onClick={onClick}
        className="relative flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-lg backdrop-blur-xl transition-colors hover:bg-white/10"
      >
        <div className="text-indigo-300">
          {icon}
        </div>
        {active && (
          <div className="absolute -bottom-2 w-1 h-1 bg-white/80 rounded-full" />
        )}
      </motion.button>
    </div>
  );
}

export default function Dock({
  windows,
  savedApps,
  onToggleWindow,
  onFocusWindow,
  onOpenCommand,
  onLaunchSavedApp,
}: DockProps) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div 
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[800]"
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      <div className="glass flex items-end gap-2 px-3 pb-2 pt-2 rounded-3xl border border-white/10 shadow-2xl">
        
        <DockIcon
          mouseX={mouseX}
          icon={<Sparkles size={24} className="text-white drop-shadow-md" />}
          label="MorphOS Spark (Ctrl+K)"
          onClick={onOpenCommand}
        />

        <div className="w-px h-8 bg-white/10 self-center mx-1" />

        {/* Saved Apps (from LocalStorage) */}
        {savedApps.map((app) => {
          // Is it currently open?
          const isOpen = windows.some((w) => w.title === app.title);
          return (
            <DockIcon
              key={app.id}
              mouseX={mouseX}
              icon={<Box size={20} />}
              label={app.title}
              active={isOpen}
              onClick={() => {
                if (isOpen) {
                  const win = windows.find((w) => w.title === app.title);
                  if (win) {
                    if (win.minimized) onToggleWindow(win.id);
                    onFocusWindow(win.id);
                  }
                } else {
                  onLaunchSavedApp(app);
                }
              }}
            />
          );
        })}

        {/* Running Windows (not saved) */}
        {windows
          .filter((w) => !savedApps.some((s) => s.title === w.title))
          .map((w) => (
            <DockIcon
              key={w.id}
              mouseX={mouseX}
              icon={<TerminalSquare size={20} className={w.loading ? "animate-pulse text-amber-300" : ""} />}
              label={w.loading ? "Generating..." : w.title}
              active={true}
              onClick={() => {
                if (w.minimized) onToggleWindow(w.id);
                onFocusWindow(w.id);
              }}
            />
        ))}
      </div>
    </div>
  );
}
