"use client";

import { useState, useEffect } from "react";
import type { SavedApp } from "./types";

export function useFileSystem() {
  const [savedApps, setSavedApps] = useState<SavedApp[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const data = localStorage.getItem("morphos:apps");
      if (data) {
        setSavedApps(JSON.parse(data));
      }
    } catch {
      // Ignored
    }
    setIsLoaded(true);
  }, []);

  const saveApp = (app: SavedApp) => {
    setSavedApps((prev) => {
      // Check if already exists
      if (prev.some((p) => p.title === app.title)) return prev;
      const next = [...prev, app];
      localStorage.setItem("morphos:apps", JSON.stringify(next));
      return next;
    });
  };

  const removeApp = (title: string) => {
    setSavedApps((prev) => {
      const next = prev.filter((p) => p.title !== title);
      localStorage.setItem("morphos:apps", JSON.stringify(next));
      return next;
    });
  };

  return { savedApps, isLoaded, saveApp, removeApp };
}
