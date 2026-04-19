"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Stage 0: Black screen, then logo appears
    const t1 = setTimeout(() => setStage(1), 500);
    // Stage 1: Logo glows and text appears
    const t2 = setTimeout(() => setStage(2), 2000);
    // Stage 2: Fade out overlay
    const t3 = setTimeout(() => {
      setStage(3);
      setTimeout(onComplete, 500); // Give it time to fade out before unmounting
    }, 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {stage < 3 && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#05050f]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.8 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            {/* MorphOS Logo Shape */}
            <div className="relative mb-8">
              <motion.div
                className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl"
                animate={{ scale: stage >= 2 ? [1, 1.5, 1] : 1 }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-indigo-500/30">
                <motion.div
                  className="h-10 w-10 rotate-45 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500"
                  animate={{ rotate: stage >= 2 ? [45, 225] : 45 }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                />
              </div>
            </div>

            <motion.h1
              className="text-4xl font-light tracking-[0.4em] text-white/80 glow-text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : 10 }}
              transition={{ delay: 0.5, duration: 1 }}
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              MORPH<span className="font-semibold text-indigo-400">OS</span>
            </motion.h1>

            {/* Boot Status text */}
            <motion.div
              className="mt-12 h-1 w-48 overflow-hidden rounded-full bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= 2 ? 1 : 0 }}
            >
              <motion.div
                className="h-full bg-indigo-500"
                initial={{ width: "0%" }}
                animate={{ width: stage >= 2 ? "100%" : "0%" }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
              />
            </motion.div>
            
            <motion.p
              className="mt-4 text-[10px] uppercase tracking-[0.2em] text-white/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= 2 ? 1 : 0 }}
            >
              Initializing Neural Kernel...
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
