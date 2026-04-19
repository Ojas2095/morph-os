"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, Settings, Code, Terminal, Box, Search } from "lucide-react";
import type { SavedApp } from "@/lib/types";

interface LaunchpadProps {
  open: boolean;
  savedApps: SavedApp[];
  onClose: () => void;
  onLaunchNative: (type: "native-settings" | "native-explorer" | "native-editor") => void;
  onLaunchSavedApp: (app: SavedApp) => void;
}

export default function Launchpad({ open, savedApps, onClose, onLaunchNative, onLaunchSavedApp }: LaunchpadProps) {
  const [search, setSearch] = useState("");

  const NATIVE_APPS = [
    { title: "Settings", icon: <Settings size={40} />, action: () => onLaunchNative("native-settings") },
    { title: "Explorer", icon: <LayoutGrid size={40} />, action: () => onLaunchNative("native-explorer") },
    { title: "IDE", icon: <Code size={40} />, action: () => onLaunchNative("native-editor") },
    { title: "Terminal", icon: <Terminal size={40} />, action: () => window.dispatchEvent(new CustomEvent("morph:openCommand")) },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed inset-0 z-[1500] bg-black/60 backdrop-blur-2xl flex flex-col items-center pt-20"
          onClick={onClose}
        >
          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full max-w-xl px-6 relative mb-16"
            onClick={(e) => e.stopPropagation()}
          >
            <Search className="absolute left-10 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input 
              type="text" 
              autoFocus
              placeholder="Search apps..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-2xl py-3 pl-12 pr-6 text-xl text-white placeholder-white/30 outline-none focus:bg-white/15 focus:border-white/30 transition-all font-light text-center"
            />
          </motion.div>

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-x-8 gap-y-12 max-w-6xl px-12">
            
            {/* Native OS Apps */}
            {NATIVE_APPS.filter(a => a.title.toLowerCase().includes(search.toLowerCase())).map((app, i) => (
              <motion.button
                key={app.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + (i * 0.05) }}
                onClick={(e) => { e.stopPropagation(); app.action(); onClose(); }}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/80 to-purple-500/80 rounded-3xl flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform duration-300">
                  <div className="text-white relative z-10 drop-shadow-md">
                    {app.icon}
                  </div>
                </div>
                <span className="text-white/80 font-medium tracking-wide text-sm">{app.title}</span>
              </motion.button>
            ))}

            {/* User Saved Apps */}
            {savedApps.filter(a => a.title.toLowerCase().includes(search.toLowerCase())).map((app, i) => (
              <motion.button
                key={app.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (i * 0.05) }}
                onClick={(e) => { e.stopPropagation(); onLaunchSavedApp(app); onClose(); }}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-20 h-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center shadow-xl group-hover:scale-105 group-hover:bg-white/20 transition-all duration-300">
                  <Box size={40} className="text-white/80 drop-shadow-md" />
                </div>
                <span className="text-white/80 font-medium tracking-wide text-[13px] text-center px-1 truncate w-24">{app.title}</span>
              </motion.button>
            ))}
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
