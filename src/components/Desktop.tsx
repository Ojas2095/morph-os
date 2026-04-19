"use client";

import React from "react";
import Scene3D from "./Scene3D";
import type { OSTheme } from "@/lib/types";

export default function Desktop({ onDoubleClick, theme }: { onDoubleClick?: () => void, theme: OSTheme }) {
  return (
    <div 
      className="absolute inset-0 z-0 h-full w-full select-none"
      onDoubleClick={onDoubleClick}
    >
      <Scene3D theme={theme} />
    </div>
  );
}
