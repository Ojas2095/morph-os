"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { BookmarkPlus, Code } from "lucide-react";
import type { MorphWindow } from "@/lib/types";
import LiveRenderer from "./LiveRenderer";
import SettingsApp from "./native/SettingsApp";
import ExplorerApp from "./native/ExplorerApp";
import CodeEditorApp from "./native/CodeEditorApp";
import type { SavedApp } from "@/lib/types";

interface MorphWindowProps {
  window: MorphWindow;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  onSnap: (id: string, snapType: MorphWindow["isSnapped"]) => void;
  onSave?: () => void;
  isSaved?: boolean;
  savedApps?: SavedApp[];
  onLaunchSavedApp?: (app: SavedApp) => void;
  onDeleteApp?: (title: string) => void;
  onOpenSourceCode?: () => void;
  onRunCode?: (code: string) => void;
}

export default function MorphWindowComponent({
  window: win,
  onClose,
  onMinimize,
  onFocus,
  onSnap,
  onSave,
  isSaved,
  savedApps = [],
  onLaunchSavedApp = () => {},
  onDeleteApp,
  onOpenSourceCode,
  onRunCode,
}: MorphWindowProps) {
  const [pos, setPos] = useState({ x: win.x, y: win.y });
  const [size, setSize] = useState({ w: win.width, h: win.height });
  const dragging = useRef(false);
  const resizing = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const getSnapState = () => {
    if (win.isSnapped === "fullscreen") return { x: 0, y: 28 /* TopBar height */, w: window.innerWidth, h: window.innerHeight - 28 };
    if (win.isSnapped === "left") return { x: 0, y: 28, w: window.innerWidth / 2, h: window.innerHeight - 28 };
    if (win.isSnapped === "right") return { x: window.innerWidth / 2, y: 28, w: window.innerWidth / 2, h: window.innerHeight - 28 };
    return { x: pos.x, y: pos.y, w: Math.max(320, size.w), h: Math.max(220, size.h) };
  };

  const currentStyles = getSnapState();

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
      dragging.current = true;
      document.body.classList.add("window-moving");
      if (win.isSnapped) onSnap(win.id, null);

      offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
      onFocus();

      const handleMove = (ev: MouseEvent) => {
        if (!dragging.current) return;
        setPos({
          x: ev.clientX - offset.current.x,
          y: Math.max(28, ev.clientY - offset.current.y), // don't drag above topbar
        });
      };

      const handleUp = (ev: MouseEvent) => {
        dragging.current = false;
        document.body.classList.remove("window-moving");
        if (ev.clientY <= 30) onSnap(win.id, "fullscreen");
        else if (ev.clientX <= 10) onSnap(win.id, "left");
        else if (ev.clientX >= window.innerWidth - 10) onSnap(win.id, "right");

        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleUp);
      };

      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleUp);
    },
    [pos, onFocus, win.id, win.isSnapped, onSnap]
  );

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      resizing.current = true;
      document.body.classList.add("window-moving");
      if (win.isSnapped) onSnap(win.id, null);

      const startX = e.clientX;
      const startY = e.clientY;
      const startW = size.w;
      const startH = size.h;

      const handleMove = (ev: MouseEvent) => {
        if (!resizing.current) return;
        setSize({
          w: Math.max(320, startW + (ev.clientX - startX)),
          h: Math.max(220, startH + (ev.clientY - startY)),
        });
      };
      
      const handleUp = () => {
        resizing.current = false;
        document.body.classList.remove("window-moving");
        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleUp);
      };
      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleUp);
    },
    [size, onSnap, win.id, win.isSnapped]
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 30 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0,
        left: currentStyles.x,
        top: currentStyles.y,
        width: currentStyles.w,
        height: currentStyles.h
      }}
      exit={{ opacity: 0, scale: 0.85, y: 30 }}
      transition={{ type: "spring", damping: win.isSnapped ? 25 : 22, stiffness: 280 }}
      className={`glass absolute overflow-hidden ${win.isSnapped ? 'rounded-none border-0' : 'rounded-xl shadow-2xl'}`}
      style={{
        zIndex: win.zIndex,
      }}
      onMouseDown={onFocus}
    >
      {/* ── Title Bar ── */}
      <div
        className="window-handle flex items-center justify-between border-b border-white/5 bg-white/[0.04] px-3 py-2 backdrop-blur-md"
        onMouseDown={handleDragStart}
        onDoubleClick={() => onSnap(win.id, win.isSnapped === "fullscreen" ? null : "fullscreen")}
      >
        <div className="flex items-center gap-2">
          {/* Traffic lights */}
          <div className="flex items-center gap-1.5" data-no-drag>
            <button onClick={onClose} className="group flex h-3 w-3 items-center justify-center rounded-full bg-[#ff5f56] transition-colors hover:bg-red-400" title="Close" />
            <button onClick={onMinimize} className="h-3 w-3 rounded-full bg-[#ffbd2e] transition-colors hover:bg-amber-400" title="Minimize" />
            <button onClick={() => onSnap(win.id, win.isSnapped === "fullscreen" ? null : "fullscreen")} className="h-3 w-3 rounded-full bg-[#27c93f] transition-colors hover:bg-green-400" title="Fullscreen" />
          </div>

          {/* Title */}
          <span className="ml-2 max-w-[200px] truncate text-[12px] font-medium text-white/60 select-none">
            {win.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {win.loading && (
            <div className="flex items-center gap-2 text-[10px] text-indigo-300/60">
              <motion.div className="h-1.5 w-1.5 rounded-full bg-indigo-400" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
              Compiling...
            </div>
          )}
          {!win.loading && win.type === "generative" && !win.code.includes("No code generated") && onSave && (
            <>
              {onOpenSourceCode && (
                <button 
                  data-no-drag
                  onClick={onOpenSourceCode}
                  className="flex items-center gap-1 text-[10px] text-white/40 hover:text-indigo-300 transition-colors"
                  title="View Source Code"
                >
                  <Code size={14} /> View Source
                </button>
              )}
              <div className="w-px h-3 bg-white/20 mx-1" />
              <button 
                data-no-drag
                onClick={onSave}
                className={`flex items-center gap-1 text-[10px] transition-colors ${isSaved ? 'text-green-400 font-semibold' : 'text-white/40 hover:text-white/80'}`}
                title="Save App to Dock"
              >
                <BookmarkPlus size={14} />
                {isSaved ? "Saved" : "Save"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Content Area ── */}
      <div className="relative h-[calc(100%-36px)] overflow-auto bg-[#0c0c1d]/60">
        {win.loading ? (
           <div className="flex h-full w-full flex-col items-center justify-center gap-4">
             <div className="relative">
               <motion.div className="h-16 w-16 rounded-2xl border border-indigo-500/30" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} />
               <motion.div className="absolute inset-2 rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
             </div>
             <p className="text-[12px] text-white/30 tracking-widest uppercase">
               Gemini Neural Kernel is crafting your app...
             </p>
           </div>
        ) : (
           <>
              {win.type === "generative" && <LiveRenderer code={win.code} />}
              {win.type === "native-settings" && <SettingsApp />}
              {win.type === "native-explorer" && <ExplorerApp savedApps={savedApps} onLaunch={onLaunchSavedApp} onDelete={onDeleteApp} />}
              {win.type === "native-editor" && <CodeEditorApp initialCode={win.code} onRun={onRunCode} />}
           </>
        )}
      </div>

      {/* ── Resize Handle ── */}
      {!win.isSnapped && (
        <div data-no-drag onMouseDown={handleResizeStart} className="absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize z-[999]">
          <svg className="h-3 w-3 text-white/20 absolute bottom-0.5 right-0.5" viewBox="0 0 10 10" fill="currentColor">
            <circle cx="8" cy="8" r="1.2" />
            <circle cx="4" cy="8" r="1.2" />
            <circle cx="8" cy="4" r="1.2" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}
