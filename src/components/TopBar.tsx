"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Wifi, BatteryMedium, Search } from "lucide-react";

export default function TopBar({ focusedAppTitle, onOpenLaunchpad }: { focusedAppTitle: string | null, onOpenLaunchpad: () => void }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-7 bg-white/5 backdrop-blur-md border-b border-white/10 z-[1000] flex items-center justify-between px-4 text-[13px] text-white/80 font-medium select-none">
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-center justify-center gap-[2px] w-4 h-4 cursor-pointer" onClick={onOpenLaunchpad} title="Launchpad">
           <div className="flex gap-[2px]">
              <div className="w-[4px] h-[4px] bg-white rounded-sm"></div>
              <div className="w-[4px] h-[4px] bg-white rounded-sm"></div>
           </div>
           <div className="flex gap-[2px]">
              <div className="w-[4px] h-[4px] bg-white rounded-sm"></div>
              <div className="w-[4px] h-[4px] bg-white rounded-sm"></div>
           </div>
        </div>
        <span className="font-bold cursor-default hidden sm:block">MorphOS</span>
        {focusedAppTitle && (
            <span className="cursor-default text-white hidden md:block">{focusedAppTitle}</span>
        )}
        <span className="cursor-pointer hover:text-white transition-colors hidden sm:block">File</span>
        <span className="cursor-pointer hover:text-white transition-colors hidden sm:block">Edit</span>
        <span className="cursor-pointer hover:text-white transition-colors hidden sm:block">View</span>
        <span className="cursor-pointer hover:text-white transition-colors hidden sm:block">Help</span>
      </div>

      <div className="flex items-center gap-4">
        <Search size={14} className="cursor-pointer hover:text-white" onClick={() => window.dispatchEvent(new CustomEvent("morph:openCommand"))} />
        <Wifi size={14} />
        <BatteryMedium size={14} />
        <span className="cursor-default">{format(time, "eee MMM d  h:mm a")}</span>
      </div>
    </div>
  );
}
