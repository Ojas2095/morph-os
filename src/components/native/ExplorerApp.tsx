import { Folder, FileCode, Box, Trash2 } from "lucide-react";
import type { SavedApp } from "@/lib/types";

export default function ExplorerApp({ 
    savedApps, 
    onLaunch,
    onDelete
}: { 
    savedApps: SavedApp[], 
    onLaunch: (app: SavedApp) => void,
    onDelete?: (title: string) => void
}) {
  return (
    <div className="flex h-full bg-[#1e1f29] text-gray-300">
      {/* Sidebar */}
      <div className="w-48 bg-[#181920] border-r border-black/30 p-3 flex flex-col gap-1">
         <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-2 mb-2 mt-2">Favorites</span>
         <button className="flex items-center gap-2 px-2 py-1.5 bg-indigo-500/20 text-indigo-300 rounded-md text-sm">
             <Box size={16} /> Applications
         </button>
         <button className="flex items-center gap-2 px-2 py-1.5 hover:bg-white/5 rounded-md text-sm transition-colors">
             <Box size={16} /> Desktop
         </button>
         <button className="flex items-center gap-2 px-2 py-1.5 hover:bg-white/5 rounded-md text-sm transition-colors">
             <Folder size={16} /> Documents
         </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 overflow-y-auto">
          <h2 className="text-2xl font-light text-white mb-6">Applications ({savedApps.length})</h2>
          
          {savedApps.length === 0 ? (
              <div className="w-full flex-col flex items-center justify-center mt-20 text-gray-500">
                  <Folder size={48} className="mb-4 opacity-50" />
                  <p>No saved applications found.</p>
                  <p className="text-sm">Generate apps via Spark and click the Save icon.</p>
              </div>
          ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {savedApps.map(app => (
                      <div 
                         key={app.id} 
                         onDoubleClick={() => onLaunch(app)}
                         className="group relative flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/10 cursor-pointer transition-colors border border-transparent hover:border-white/10"
                      >
                          {onDelete && (
                              <button 
                                 onClick={(e) => { e.stopPropagation(); onDelete(app.title); }}
                                 className="absolute top-2 right-2 p-1.5 bg-red-500/0 hover:bg-red-500/20 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                                 title="Delete App"
                              >
                                  <Trash2 size={12} />
                              </button>
                          )}
                          <div className="w-16 h-16 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center shadow-lg">
                             <FileCode size={30} className="text-indigo-400" />
                          </div>
                          <span className="text-xs text-center line-clamp-2">{app.title}</span>
                      </div>
                  ))}
              </div>
          )}
      </div>
    </div>
  );
}
