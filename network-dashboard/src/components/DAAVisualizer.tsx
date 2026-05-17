import { useState } from 'react';
import { useGraphEditor } from '../hooks/useGraphEditor';
import { useAlgorithmRunner } from '../hooks/useAlgorithmRunner';
import { GraphCanvas } from './editor/GraphCanvas';
import { Sidebar } from './layout/Sidebar';
import { PlaybackControls } from './editor/PlaybackControls';
import { PerformanceDashboard } from './dashboard/PerformanceDashboard';
import { runDijkstra } from '../lib/algorithms/dijkstra';
import { runAStar } from '../lib/algorithms/astar';
import { runBellmanFord } from '../lib/algorithms/bellmanford';
import { runFloydWarshall } from '../lib/algorithms/floydwarshall';
import { Activity } from 'lucide-react';

export const DAAVisualizer = () => {
  const {
    graph,
    mode,
    setMode,
    selectedNode,
    setSelectedNode,
    addNode,
    addEdge,
    updateNodePosition,
    deleteNodeOrEdge,
    clearGraph,
    setEdgeWeight,
    generateRandomGraph
  } = useGraphEditor();

  const runner = useAlgorithmRunner();
  const [showDashboard, setShowDashboard] = useState(false);

  const handleRunAlg = (algId: string) => {
    if (graph.nodes.length < 2) return;
    
    // Default to first and last node created
    const startNode = graph.nodes[0].id;
    const targetNode = graph.nodes[graph.nodes.length - 1].id;

    switch (algId) {
      case 'dijkstra':
        runner.startAlgorithm(runDijkstra(graph, startNode, targetNode));
        break;
      case 'astar':
        runner.startAlgorithm(runAStar(graph, startNode, targetNode));
        break;
      case 'bellmanford':
        runner.startAlgorithm(runBellmanFord(graph, startNode, targetNode));
        break;
      case 'floydwarshall':
        runner.startAlgorithm(runFloydWarshall(graph));
        break;
    }
    
    // Automatically play
    runner.setIsPlaying(true);
  };

  return (
    <div className="flex h-full w-full bg-slate-900 text-slate-200 overflow-hidden font-sans relative z-0">
      <Sidebar
        mode={mode}
        setMode={setMode}
        onClearGraph={() => { clearGraph(); runner.stop(); }}
        onGenerateRandom={() => { generateRandomGraph(); runner.stop(); }}
        onRunSelectedAlg={handleRunAlg}
        activeStep={runner.activeStep}
      />

      <main className="flex-1 relative">
        <header className="absolute top-0 inset-x-0 h-14 bg-slate-900/80 backdrop-blur border-b border-white/5 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-mono text-emerald-400">DAA SYSTEM ONLINE // {graph.nodes.length} NODES</span>
          </div>
          <button
            onClick={() => setShowDashboard(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded text-sm font-medium transition shadow-lg"
          >
            <Activity className="w-4 h-4" />
            Performance Benchmark
          </button>
        </header>

        <GraphCanvas
          graph={graph}
          mode={mode}
          selectedNode={selectedNode}
          onAddNode={addNode}
          onAddEdge={addEdge}
          onUpdateNodePosition={updateNodePosition}
          onSelectNode={setSelectedNode}
          onNodeClick={(id) => {
            if (mode === 'delete') deleteNodeOrEdge(id);
          }}
          onEdgeClick={(id) => {
            if (mode === 'delete') deleteNodeOrEdge(id);
            else if (mode === 'select') {
              const newWeight = prompt("Enter new edge weight:", "1");
              if (newWeight && !isNaN(Number(newWeight))) {
                setEdgeWeight(id, Number(newWeight));
              }
            }
          }}
          activeStep={runner.activeStep}
        />

        {runner.activeStep && (
          <PlaybackControls
            isPlaying={runner.isPlaying}
            onPlayPause={() => runner.setIsPlaying(!runner.isPlaying)}
            onStepForward={runner.stepForward}
            onStop={() => runner.stop()}
            speedMs={runner.speedMs}
            setSpeedMs={runner.setSpeedMs}
            isComplete={runner.activeStep.isComplete}
          />
        )}

        {showDashboard && (
          <PerformanceDashboard graph={graph} onClose={() => setShowDashboard(false)} />
        )}
      </main>
    </div>
  );
}
