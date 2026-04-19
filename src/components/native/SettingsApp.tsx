import React, { useState, useEffect } from "react";
import { Save, ShieldCheck, Trash2, AlertTriangle } from "lucide-react";

export default function SettingsApp() {
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("morphos:api_key");
    if (stored) setApiKey(stored);
  }, []);

  const handleSave = () => {
    localStorage.setItem("morphos:api_key", apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    window.dispatchEvent(new CustomEvent("morphos:settings_updated"));
  };

  const handleWipe = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="flex flex-col h-full bg-[#11111a] text-white p-6 overflow-y-auto">
      <h2 className="text-2xl font-light tracking-wide mb-8">System Settings</h2>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-4">Gemini Neural Kernel</h3>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <label className="block text-sm text-gray-400 mb-2">API Key (Required for Generative Apps)</label>
            <div className="flex gap-2">
              <input 
                type="password" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..." 
                className="flex-1 bg-[#0a0a10] border border-white/10 rounded-lg py-2 px-3 text-white outline-none focus:border-indigo-500 transition-colors"
              />
              <button 
                onClick={handleSave}
                className="bg-indigo-600 hover:bg-indigo-500 px-4 rounded-lg flex items-center justify-center transition-colors"
                title="Save Key"
              >
                {saved ? <ShieldCheck size={18} className="text-green-300" /> : <Save size={18} />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Saved locally in your browser to power the Spark Command Bar.</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-red-400 uppercase tracking-widest mb-4">Storage & Privacy</h3>
          <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="text-sm font-medium">Clear All System Data</h4>
                    <p className="text-[10px] text-gray-500">Deletes all saved apps and API keys instantly.</p>
                </div>
                {!showWipeConfirm ? (
                    <button 
                        onClick={() => setShowWipeConfirm(true)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button onClick={() => setShowWipeConfirm(false)} className="text-[10px] text-gray-400 px-2 underline">Cancel</button>
                        <button onClick={handleWipe} className="bg-red-600 text-white text-[10px] px-3 py-1 rounded-md flex items-center gap-1">
                            <AlertTriangle size={12} /> Confirm Wipe
                        </button>
                    </div>
                )}
            </div>
          </div>
        </div>

        <div>
           <p className="text-center text-gray-600 text-[10px] mt-12">MorphOS Core 6.0 • Built for MLH AI Hackfest 2026</p>
        </div>
      </div>
    </div>
  );
}
