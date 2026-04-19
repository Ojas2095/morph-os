"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scan, Sparkles } from "lucide-react";

interface DropZoneOverlayProps {
  onImageDrop: (base64: string) => void;
}

export default function DropZoneOverlay({ onImageDrop }: DropZoneOverlayProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (!isDragging && e.dataTransfer?.types.includes("Files")) {
      setIsDragging(true);
    }
  }, [isDragging]);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (e.clientX === 0 && e.clientY === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result && typeof event.target.result === "string") {
            onImageDrop(event.target.result);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  }, [onImageDrop]);

  useEffect(() => {
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, [handleDragOver, handleDragLeave, handleDrop]);

  return (
    <AnimatePresence>
      {isDragging && (
        <motion.div
          initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
          animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
          exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/60 pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-6">
              <div className="absolute -inset-4 rounded-full bg-indigo-500/30 blur-xl animate-pulse" />
              <Scan className="w-24 h-24 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
              <motion.div 
                 className="absolute inset-0 border-y-2 border-indigo-400 opacity-50"
                 animate={{ y: [-12, 12] }}
                 transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse", ease: "linear" }}
              />
            </div>
            
            <h2 className="text-3xl font-bold tracking-widest text-white/90 drop-shadow-md mb-2 flex items-center gap-2">
               <Sparkles className="text-indigo-400" />
               MORPH VISION
            </h2>
            <p className="text-white/60 tracking-wider font-light uppercase text-sm">
               Drop image to generate structural OS native application
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
