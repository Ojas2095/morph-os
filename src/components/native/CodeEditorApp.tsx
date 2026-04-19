import React, { useState } from "react";
import { Play } from "lucide-react";

export default function CodeEditorApp({ initialCode = "", onSync }: { initialCode?: string, onSync?: (code: string) => void }) {
  const [code, setCode] = useState(initialCode);

  const lineCount = code.split("\n").length;

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm shadow-inner group">
      <div className="bg-[#2d2d2d] flex items-center justify-between px-4 py-2 border-b border-black/50 text-xs">
        <div className="flex items-center">
            <span className="text-gray-400">morph-os</span>
            <span className="text-gray-500 mx-2">/</span>
            <span className="text-blue-300">generated_app.html</span>
        </div>
        {onSync && (
            <button 
                onClick={async () => {
                    try {
                        const storedKey = localStorage.getItem("morphos:api_key");
                        const bodyPayload = { 
                            code, 
                            apiKey: storedKey 
                        };

                        const res = await fetch("/api/generate", {
                          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bodyPayload),
                        });
                        onSync(code);
                    } catch (e) {
                        console.error("Sync failed", e);
                    }
                }}
                className="flex items-center gap-1 bg-green-600/20 text-green-400 px-2 py-0.5 rounded hover:bg-green-600/30 transition-colors"
            >
                <Play size={12} /> Run Changes
            </button>
        )}
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers */}
        <div className="w-12 bg-[#1e1e1e] border-r border-[#333] text-[#858585] text-right pr-3 pt-4 select-none opacity-50 flex flex-col items-end whitespace-pre">
            {Array.from({ length: lineCount }).map((_, i) => (
                <div key={i}>{i + 1}</div>
            ))}
        </div>
        
        {/* Editor (Textarea) */}
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 bg-transparent text-inherit p-4 outline-none resize-none whitespace-pre font-mono leading-relaxed"
          style={{ tabSize: 2 }}
        />
      </div>
      <div className="bg-[#007acc] text-white px-3 py-1 flex justify-between items-center text-[10px]">
        <span>Normal Mode</span>
        <div className="flex gap-4">
           <span>Ln {lineCount}, Col 1</span>
           <span>UTF-8</span>
           <span>HTML/JS</span>
        </div>
      </div>
    </div>
  );
}
