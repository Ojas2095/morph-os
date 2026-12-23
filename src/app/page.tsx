"use client";

import React, { useState, useCallback, useEffect } from "react";
import Desktop from "@/components/Desktop";
import Dock from "@/components/Dock";
import CommandBar from "@/components/CommandBar";
import WindowManager from "@/components/WindowManager";
import BootSequence from "@/components/BootSequence";
import TopBar from "@/components/TopBar";
import Launchpad from "@/components/Launchpad";
import ContextMenu from "@/components/ContextMenu";
import KernelLog from "@/components/KernelLog";
import DropZoneOverlay from "@/components/DropZoneOverlay";
import type { MorphWindow, AppType, OSTheme } from "@/lib/types";
import { useFileSystem } from "@/lib/useFileSystem";
import { useAudioHaptics } from "@/lib/useAudioHaptics";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default function Home() {
  const [windows, setWindows] = useState<MorphWindow[]>([]);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [generating, setGenerating] = useState<{ active: boolean; multimodal: boolean }>({ active: false, multimodal: false });
  const [booting, setBooting] = useState(true);

  const [osTheme, setOsTheme] = useState<OSTheme>({
    colorA: "#4f46e5",
    colorB: "#ec4899",
    colorC: "#06b6d4",
  });

  const { savedApps, saveApp, removeApp } = useFileSystem();
  const { playSound } = useAudioHaptics();

  const focusedWin = windows.reduce((prev, current) => {
    return (prev.zIndex > current.zIndex) ? prev : current;
  }, { zIndex: -1, title: null as string | null });
  const focusedAppTitle = windows.length > 0 ? focusedWin.title : null;

  useEffect(() => {
    const openHandler = () => {
      if (!booting) {
        playSound("click");
        setCommandBarOpen(true);
        setLaunchpadOpen(false);
      }
    };
    window.addEventListener("morph:openCommand", openHandler);

    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        openHandler();
      }
    };
    window.addEventListener("keydown", keyHandler);

    return () => {
      window.removeEventListener("morph:openCommand", openHandler);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [booting, playSound]);

  const bringToFront = useCallback((id: string) => {
    setWindows((prev) => {
      if (prev.length === 0) return prev;
      const maxZ = Math.max(...prev.map((w) => w.zIndex));
      return prev.map((w) => (w.id === id ? { ...w, zIndex: maxZ + 1 } : w));
    });
  }, []);

  const closeWindow = useCallback((id: string) => {
    playSound("click");
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, [playSound]);

  const toggleMinimize = useCallback((id: string) => {
    playSound("click");
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  }, [playSound]);

  const handleSnap = useCallback((id: string, snapType: MorphWindow["isSnapped"]) => {
    playSound("click");
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isSnapped: snapType } : w))
    );
  }, [playSound]);

  const handleSaveApp = useCallback((win: MorphWindow) => {
    playSound("click");
    saveApp({ id: win.id, title: win.title, code: win.code });
  }, [saveApp, playSound]);

  const launchApp = useCallback((title: string, code: string, type: AppType, w: number, h: number, id?: string) => {
    playSound("click");
    const maxZ = windows.length > 0 ? Math.max(...windows.map((win) => win.zIndex)) : 0;
    const offset = (windows.length % 6) * 30;
    setWindows((prev) => [
      ...prev,
      { id: id ?? `win-${Date.now()}`, title, code, type, loading: false, minimized: false, x: 100 + offset, y: 80 + offset, width: w, height: h, zIndex: maxZ + 1 }
    ]);
  }, [windows, playSound]);

  const handleLaunchNative = useCallback((type: "native-settings" | "native-explorer" | "native-editor") => {
      if (type === "native-settings") launchApp("System Settings", "", "native-settings", 500, 600);
      if (type === "native-explorer") launchApp("Morph Explorer", "", "native-explorer", 700, 450);
      if (type === "native-editor")   launchApp("Morph IDE", "", "native-editor", 800, 500);
  }, [launchApp]);

  // "Run Changes" in the editor. An editor opened from an app is `editor-<app id>` and
  // updates that app; the standalone IDE (or one whose app was closed) opens a new window.
  const handleRunCode = useCallback((editorId: string, newCode: string) => {
      const targetId = editorId.startsWith("editor-") ? editorId.slice("editor-".length) : null;
      if (targetId && windows.some(w => w.id === targetId)) {
          setWindows(prev => prev.map(w => w.id === targetId ? { ...w, code: newCode, minimized: false } : w));
          return;
      }
      launchApp("Untitled App", newCode, "generative", 480, 380);
  }, [windows, launchApp]);

  const handleOpenSourceCode = useCallback((win: MorphWindow) => {
      const editorId = `editor-${win.id}`;
      // Check if already open
      const existing = windows.find(w => w.id === editorId);
      if (existing) {
          bringToFront(editorId);
          return;
      }
      launchApp(`IDE: ${win.title}`, win.code, "native-editor", 800, 500, editorId);
  }, [windows, bringToFront, launchApp]);

  // Overloaded to accept optional imageBase64 for Morph Vision
  const handleGenerate = useCallback(
    async (prompt: string, imageBase64?: string) => {
      playSound("generate");
      setGenerating({ active: true, multimodal: !!imageBase64 });
      setCommandBarOpen(false);

      const placeholderId = `win-${Date.now()}`;
      const maxZ = windows.length > 0 ? Math.max(...windows.map((w) => w.zIndex)) : 0;
      const offset = (windows.length % 6) * 30;

      const placeholderWindow: MorphWindow = {
        id: placeholderId, title: "✨ Compiling...", code: "", type: "generative", loading: true, minimized: false, x: 120 + offset, y: 80 + offset, width: imageBase64 ? 600 : 480, height: imageBase64 ? 400 : 380, zIndex: maxZ + 1,
      };

      setWindows((prev) => [...prev, placeholderWindow]);

      try {
        const apiKey = localStorage.getItem("morphos:api_key") || undefined;
        const res = await fetch("/api/generate", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, imageBase64, apiKey }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `The server returned ${res.status}.`);

        if (data.theme) {
            setOsTheme({
                colorA: data.theme.colorA || osTheme.colorA,
                colorB: data.theme.colorB || osTheme.colorB,
                colorC: data.theme.colorC || osTheme.colorC,
            });
        }

        setWindows((prev) =>
          prev.map((w) =>
            w.id === placeholderId
              ? { ...w, title: data.title || prompt.slice(0, 30), code: data.code, loading: false } : w
          )
        );

        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance("App deployed.");
          utterance.pitch = 0.9;
          utterance.rate = 1.1;
          window.speechSynthesis.speak(utterance);
        }

      } catch (error) {
        const reason = escapeHtml(error instanceof Error ? error.message : "Unknown error");
        setWindows((prev) =>
          prev.map((w) =>
            w.id === placeholderId
              ? { ...w, title: "⚠ Kernel Error", code: `<div style="padding:24px;color:#f87171;font-family:monospace"><h3>Generation Failed</h3><p style="margin-top:12px">${reason}</p></div>`, loading: false } : w
          )
        );
      } finally {
        setGenerating({ active: false, multimodal: false });
      }
    },
    [windows, osTheme, playSound]
  );

  return (
    <div className="wallpaper relative h-screen w-screen overflow-hidden bg-[#0a0a1a]">
      {booting && <BootSequence onComplete={() => setBooting(false)} />}
      
      {/* ── MORPH VISION INTERCEPTOR ── */}
      {!booting && (
         <DropZoneOverlay onImageDrop={(base64) => handleGenerate("Analyze this image and build a functional React UI clone of it.", base64)} />
      )}

      {!booting && <TopBar focusedAppTitle={focusedAppTitle} onOpenLaunchpad={() => { playSound("click"); setLaunchpadOpen(true); }} />}

      <Desktop 
        theme={osTheme}
        onDoubleClick={() => { if (!booting) { playSound("click"); setCommandBarOpen(true); } }} 
      />

      <KernelLog generating={generating.active} multimodal={generating.multimodal} />

      <ContextMenu 
         onOpenSettings={() => handleLaunchNative("native-settings")}
         onOpenExplorer={() => handleLaunchNative("native-explorer")}
         onOpenTerminal={() => { playSound("click"); setCommandBarOpen(true); }}
      />

      <WindowManager
        windows={windows}
        savedApps={savedApps}
        onLaunchSavedApp={(app) => launchApp(app.title, app.code, "generative", 480, 380)}
        onOpenSourceCode={handleOpenSourceCode}
        onRunCode={handleRunCode}
        onClose={closeWindow}
        onMinimize={toggleMinimize}
        onFocus={(id) => { playSound("click"); bringToFront(id); }}
        onSnap={handleSnap}
        onSaveApp={handleSaveApp}
        onDeleteApp={(title) => { playSound("click"); removeApp(title); }}
      />

      <CommandBar
        open={commandBarOpen}
        generating={generating.active}
        onClose={() => setCommandBarOpen(false)}
        onSubmit={(prompt) => handleGenerate(prompt)}
      />

      <Launchpad 
        open={launchpadOpen}
        savedApps={savedApps}
        onClose={() => setLaunchpadOpen(false)}
        onLaunchNative={handleLaunchNative}
        onLaunchSavedApp={(app) => launchApp(app.title, app.code, "generative", 480, 380)}
      />

      {!booting && (
        <Dock
          windows={windows}
          savedApps={savedApps}
          onToggleWindow={toggleMinimize}
          onFocusWindow={(id) => { playSound("click"); bringToFront(id); }}
          onLaunchSavedApp={(app) => launchApp(app.title, app.code, "generative", 480, 380)}
          onOpenCommand={() => { playSound("click"); setCommandBarOpen(true); }}
        />
      )}
    </div>
  );
}
