"use client";

import { useCallback, useRef, useEffect } from "react";

export function useAudioHaptics() {
  const audioCtx = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize lazily to avoid auto-play blocking
    const initAudio = () => {
      if (!audioCtx.current) {
        audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };
    window.addEventListener('click', initAudio, { once: true });
    return () => window.removeEventListener('click', initAudio);
  }, []);

  const playSound = useCallback((type: "click" | "boot" | "generate") => {
    if (!audioCtx.current) return;
    
    // Resume context if suspended
    if (audioCtx.current.state === 'suspended') {
        audioCtx.current.resume();
    }

    const t = audioCtx.current.currentTime;
    const osc = audioCtx.current.createOscillator();
    const gain = audioCtx.current.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.current.destination);

    if (type === "click") {
      // Small glassy click
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      
      osc.start(t);
      osc.stop(t + 0.1);
    } 
    
    else if (type === "boot") {
      // Deep bass hum
      osc.type = "triangle";
      osc.frequency.setValueAtTime(40, t);
      osc.frequency.linearRampToValueAtTime(60, t + 2);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.3, t + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 3);
      
      osc.start(t);
      osc.stop(t + 3);
    }

    else if (type === "generate") {
      // Tech-y ascending blip
      osc.type = "square";
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(800, t + 0.2);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }, []);

  return { playSound };
}
