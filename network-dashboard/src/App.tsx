import { useState } from 'react';
import { NetworkLatencyDashboard } from './components/NetworkLatencyDashboard';
import { DAAVisualizer } from './components/DAAVisualizer';
import { Activity } from 'lucide-react';

function App() {
  const [activePortal, setActivePortal] = useState<'latency' | 'daa'>('latency');

  return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col overflow-hidden font-sans">
      <nav className="shrink-0 h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-50 shadow-md">
        <div className="flex items-center gap-4 text-emerald-400 font-bold bg-emerald-400/10 px-3 py-1.5 rounded border border-emerald-400/20">
          <Activity className="w-5 h-5 animate-pulse" />
          <span>Unified Telemetry & Analysis System</span>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setActivePortal('latency')}
            className={`px-4 py-1.5 text-sm font-semibold rounded transition ${activePortal === 'latency' ? 'bg-blue-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            Network Latency
          </button>
          <button 
            onClick={() => setActivePortal('daa')}
            className={`px-4 py-1.5 text-sm font-semibold rounded transition ${activePortal === 'daa' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            DAA Graph Visualizer
          </button>
        </div>
      </nav>

      <div className="flex-1 overflow-hidden relative">
        {activePortal === 'latency' && <NetworkLatencyDashboard />}
        {activePortal === 'daa' && <DAAVisualizer />}
      </div>
    </div>
  );
}

export default App;
