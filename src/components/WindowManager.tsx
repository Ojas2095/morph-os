"use client";

import React from "react";
import { AnimatePresence } from "framer-motion";
import MorphWindowComponent from "./MorphWindow";
import type { MorphWindow, SavedApp } from "@/lib/types";

interface WindowManagerProps {
  windows: MorphWindow[];
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onFocus: (id: string) => void;
  onSnap: (id: string, snapType: MorphWindow["isSnapped"]) => void;
  onSaveApp?: (window: MorphWindow) => void;
  onDeleteApp?: (title: string) => void;
  savedApps?: SavedApp[];
  onLaunchSavedApp?: (app: SavedApp) => void;
  onOpenSourceCode?: (window: MorphWindow) => void;
  onUpdateCode?: (id: string, newCode: string) => void;
}

export default function WindowManager({
  windows,
  onClose,
  onMinimize,
  onFocus,
  onSnap,
  onSaveApp,
  onDeleteApp,
  savedApps = [],
  onLaunchSavedApp,
  onOpenSourceCode,
  onUpdateCode,
}: WindowManagerProps) {
  return (
    <AnimatePresence>
      {windows
        .filter((w) => !w.minimized)
        .map((w) => (
          <MorphWindowComponent
            key={w.id}
            window={w}
            onClose={() => onClose(w.id)}
            onMinimize={() => onMinimize(w.id)}
            onFocus={() => onFocus(w.id)}
            onSnap={onSnap}
            onSave={onSaveApp ? () => onSaveApp(w) : undefined}
            isSaved={savedApps.some(s => s.title === w.title)}
            savedApps={savedApps}
            onLaunchSavedApp={onLaunchSavedApp}
            onDeleteApp={onDeleteApp}
            onOpenSourceCode={onOpenSourceCode ? () => onOpenSourceCode(w) : undefined}
            onUpdateCode={onUpdateCode ? (code) => onUpdateCode(w.id, code) : undefined}
          />
        ))}
    </AnimatePresence>
  );
}
