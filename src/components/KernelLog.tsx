"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface KernelLogProps {
  generating: boolean;
  multimodal?: boolean;
}

const KERNEL_MESSAGES = [
  "[SYS] DISPATCHING_KERNEL_V6.0_STABLE...",
  "[NET] STABLIZING_GEMINI_2.0_RPC_LAYER...",
  "[AI] ANALYZING_NEURAL_WEIGHTS...",
  "[AST] COMPILING_ABSTRACT_SYNTAX_TREE...",
  "[AI] SYNTHESIZING_TAILWIND_DOM_ARCH...",
  "[SYS] INJECTING_REACT_HANDLERS...",
  "[AI] DERIVING_ATMOSPHERIC_THEME...",
  "[CSS] OPTIMIZING_GLASS_ENTROPY...",
  "[DONE] SYSTEM_READY_FOR_DEPLOYMENT."
];

const MULTIMODAL_MESSAGES = [
  "[VISION] MULTIMODAL_PAYLOAD_DETECTED.",
  "[SYS] DECRYPTING_PIXEL_ENTROPY_BUFFER...",
  "[VISION] PARSING_LAYOUT_PRIMITIVES...",
  "[AI] GEN_2.0_IMAGE_REASONING_ACTIVE...",
  "[AI] CLONING_PALETTE_DOMINANCE_HEX...",
  "[AST] MAPPING_PIXELS_TO_COMPONENT_NODES...",
  "[CSS] GENERATING_GLASS_INTERFACES...",
  "[SYS] SANDBOXING_EXECUTABLE_IFRAME...",
  "[DONE] MULTIMODAL_ASSET_DEPLOYED."
];

export default function KernelLog({ generating, multimodal = false }: KernelLogProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (generating) {
      setActive(true);
      setLogs([]);
      let i = 0;
      const targetMessages = multimodal ? MULTIMODAL_MESSAGES : KERNEL_MESSAGES;
      
      const interval = setInterval(() => {
        if (i < targetMessages.length) {
          setLogs((prev) => [...prev, targetMessages[i]]);
          i++;
        }
      }, 350); // fast hacker typing

      return () => clearInterval(interval);
    } else {
      // linger for a second then disappear
      const t = setTimeout(() => {
        setActive(false);
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [generating, multimodal]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-24 right-6 w-[340px] bg-black/70 backdrop-blur-md border border-indigo-500/30 rounded-lg p-3 z-[2000] font-mono text-[10px] text-indigo-400 overflow-hidden shadow-[0_0_20px_rgba(79,70,229,0.2)] pointer-events-none"
        >
          <div className="flex items-center justify-between border-b border-indigo-500/30 pb-1 mb-2">
            <span className={`tracking-widest font-bold ${multimodal ? 'text-cyan-400' : 'text-white/60'}`}>
               {multimodal ? 'MORPH.VISION.LOG' : 'KERNEL.LOG'}
            </span>
            <div className="flex gap-1">
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${multimodal ? 'bg-cyan-500' : 'bg-indigo-500'}`} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {logs.map((log, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="text-white/30 mr-2">{'>'}</span>{log}
              </motion.div>
            ))}
            {generating && logs.length < (multimodal ? MULTIMODAL_MESSAGES.length : KERNEL_MESSAGES.length) && (
              <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                <span className="text-indigo-300">_</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
