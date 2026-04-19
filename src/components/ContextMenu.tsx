"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, FolderPlus, Monitor, Terminal, LayoutGrid } from "lucide-react";

interface ContextMenuProps {
  onOpenSettings: () => void;
  onOpenExplorer: () => void;
  onOpenTerminal: () => void;
}

export default function ContextMenu({ onOpenSettings, onOpenExplorer, onOpenTerminal }: ContextMenuProps) {
  const [menu, setMenu] = useState<{ x: number; y: number; show: boolean }>({ x: 0, y: 0, show: false });

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Only show on desktop background, not indise windows
      if (!(e.target as HTMLElement).closest(".wallpaper")) return;
      e.preventDefault();
      setMenu({ x: e.clientX, y: e.clientY, show: true });
    };

    const handleClick = () => setMenu((m) => ({ ...m, show: false }));

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <AnimatePresence>
      {menu.show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          style={{ top: menu.y, left: menu.x }}
          className="fixed z-[9999] w-56 rounded-xl border border-white/10 bg-[#161623]/90 p-1.5 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-0.5">
            <button
              onClick={onOpenExplorer}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/80 transition-colors hover:bg-indigo-500/20 hover:text-white"
            >
              <LayoutGrid size={15} />
              <span>Morph Explorer</span>
            </button>
            <button
              onClick={onOpenTerminal}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/80 transition-colors hover:bg-indigo-500/20 hover:text-white"
            >
              <Terminal size={15} />
              <span>New Terminal</span>
            </button>
            
            <div className="my-1 h-px w-full bg-white/10" />
            
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/80 transition-colors hover:bg-white/10">
              <FolderPlus size={15} />
              <span>New Folder</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/80 transition-colors hover:bg-white/10">
              <Monitor size={15} />
              <span>Change Background</span>
            </button>
            
            <div className="my-1 h-px w-full bg-white/10" />
            
            <button
              onClick={onOpenSettings}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-white/80 transition-colors hover:bg-indigo-500/20 hover:text-white"
            >
              <Settings size={15} />
              <span>System Settings</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
