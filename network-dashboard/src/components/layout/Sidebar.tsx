import React from 'react';
import type { EditorMode } from '../../hooks/useGraphEditor';
import { MousePointer2, CirclePlus, GitMerge, Trash2, Dices, Eraser, Play, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { AlgorithmStep } from '../../types/graph';

interface SidebarProps {
  mode: EditorMode;
  setMode: (mode: EditorMode) => void;
  onClearGraph: () => void;
  onGenerateRandom: () => void;
  onRunSelectedAlg: (algId: string) => void;
  activeStep?: AlgorithmStep | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ mode, setMode, onClearGraph, onGenerateRandom, onRunSelectedAlg, activeStep }) => {
  return (
    <div className="w-72 bg-slate-800 border-r border-slate-700 flex flex-col h-full text-slate-200 shrink-0 shadow-lg z-10 relative">
      <div className="p-5 border-b border-slate-700 bg-slate-900 shadow-md">
        <h1 className="text-xl font-bold flex items-center gap-2 tracking-wide text-white">
          <Settings className="w-6 h-6 text-blue-500" />
          NTA Visualizer
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase font-semibold tracking-wider">Algorithm Analysis Ops</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-8 no-scrollbar">
        {/* Editor Modes */}
        <section>
          <h2 className="text-xs uppercase text-slate-400 font-bold mb-3 tracking-wider">Canvas Tools</h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'select', label: 'Select / Move', icon: <MousePointer2 className="w-4 h-4" /> },
              { id: 'addNode', label: 'Add Node', icon: <CirclePlus className="w-4 h-4" /> },
              { id: 'addEdge', label: 'Add Edge', icon: <GitMerge className="w-4 h-4" /> },
              { id: 'delete', label: 'Delete', icon: <Trash2 className="w-4 h-4" /> }
            ].map(tool => (
              <button
                key={tool.id}
                onClick={() => setMode(tool.id as EditorMode)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-lg border transition-all duration-200 shadow-sm",
                  mode === tool.id
                    ? "bg-blue-600/20 border-blue-500 text-blue-400"
                    : "bg-slate-700/50 border-slate-600 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                )}
              >
                {tool.icon}
                <span className="text-[10px] mt-2 font-medium">{tool.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Graph Generators */}
        <section>
          <h2 className="text-xs uppercase text-slate-400 font-bold mb-3 tracking-wider">Topology Gen</h2>
          <div className="flex gap-2">
            <button
              onClick={onGenerateRandom}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 p-2 rounded border border-slate-600 transition-colors shadow-sm text-sm"
            >
              <Dices className="w-4 h-4" /> Random
            </button>
            <button
              onClick={onClearGraph}
              className="flex-1 flex items-center justify-center gap-2 bg-rose-900/30 hover:bg-rose-900/50 text-rose-400 p-2 rounded border border-rose-800/50 transition-colors shadow-sm text-sm"
            >
              <Eraser className="w-4 h-4" /> Clear
            </button>
          </div>
        </section>

        {/* Algorithm Runners */}
        <section>
          <h2 className="text-xs uppercase text-slate-400 font-bold mb-3 tracking-wider">Execution Pipeline</h2>
          <div className="space-y-2">
            {[
              { id: 'dijkstra', name: "Dijkstra's (Shortest Path)" },
              { id: 'astar', name: "A* Search (Heuristic)" },
              { id: 'bellmanford', name: "Bellman-Ford (Neg Edges)" },
              { id: 'floydwarshall', name: "Floyd-Warshall (All Pairs)" }
            ].map(alg => (
              <button
                key={alg.id}
                onClick={() => onRunSelectedAlg(alg.id)}
                className="w-full flex items-center justify-between bg-[#1e293b] hover:bg-[#334155] p-3 rounded-md border border-slate-700 transition shadow "
              >
                <div className="flex flex-col text-left">
                  <span className="text-sm font-semibold">{alg.name}</span>
                </div>
                <Play className="w-4 h-4 text-emerald-400 opacity-70" />
              </button>
            ))}
          </div>
        </section>

        {/* Status Window */}
        <section className="mt-auto">
          <h2 className="text-xs uppercase text-slate-400 font-bold mb-3 tracking-wider">Telemetry</h2>
          <div className="bg-slate-900 border border-slate-700 rounded-md p-3 min-h-[120px] shadow-inner font-mono text-xs overflow-y-auto">
            {activeStep ? (
              <div className="space-y-2">
                <p className="text-emerald-400 font-bold">&gt; STATUS: {activeStep.isComplete ? 'HALTED' : 'ACTIVE'}</p>
                <p className="text-slate-300">
                  {activeStep.description}
                </p>
              </div>
            ) : (
              <p className="text-slate-500 opacity-75">No active process. Construct graph topology or initialize algorithm execution.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
