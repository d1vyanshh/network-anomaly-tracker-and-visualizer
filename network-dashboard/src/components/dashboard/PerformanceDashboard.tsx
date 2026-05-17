import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { runBenchmark } from '../../lib/algorithms/comparator';
import type { GraphState, PerformanceMetric } from '../../types/graph';
import { X } from 'lucide-react';

interface PerformanceDashboardProps {
  graph: GraphState;
  onClose: () => void;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ graph, onClose }) => {
  const [data, setData] = useState<PerformanceMetric[]>([]);

  useEffect(() => {
    // Run benchmarking when dashboard opens
    const results = runBenchmark(graph);
    setData(results);
  }, [graph]);

  return (
    <div className="absolute inset-x-12 bottom-12 top-24 bg-slate-800/95 backdrop-blur-xl border border-slate-600 shadow-2xl rounded-xl z-50 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-900">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          Performance & Complexity Telemetry
        </h2>
        <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded-md transition text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 p-6 flex flex-col md:flex-row gap-6 overflow-y-auto">
        <div className="flex-1 h-full min-h-[300px]">
          <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-400 mb-4 text-center">Execution Time (ms)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="algorithm" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip cursor={{fill: '#334155', opacity: 0.4}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
              <Legend />
              <Bar dataKey="executionTimeMs" fill="#3b82f6" name="Time (ms)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 h-full min-h-[300px]">
          <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-400 mb-4 text-center">Steps / Iterations</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="algorithm" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip cursor={{fill: '#334155', opacity: 0.4}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
              <Legend />
              <Bar dataKey="stepsTaken" fill="#10b981" name="Steps" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-700 text-sm text-slate-400 flex justify-between">
        <p>Graph Details: {graph.nodes.length} Nodes, {graph.edges.length} Edges</p>
        <p>Theoretical Analysis: Dijkstra (O(V log V + E)), A* (O(E)), Bellman-Ford (O(VE)), Floyd-Warshall (O(V³))</p>
      </div>
    </div>
  );
};
