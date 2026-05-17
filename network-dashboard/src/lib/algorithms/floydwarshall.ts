import type { GraphState, AlgorithmStep } from '../../types/graph';

export function* runFloydWarshall(graph: GraphState): Generator<AlgorithmStep, AlgorithmStep, void> {
  const dist: Record<string, number> = {};
  const next: Record<string, string | null> = {};
  
  const nodes = graph.nodes.map(n => n.id);

  // Initialize
  for (const u of nodes) {
    for (const v of nodes) {
      if (u === v) {
        dist[`${u}-${v}`] = 0;
      } else {
        dist[`${u}-${v}`] = Infinity;
      }
      next[`${u}-${v}`] = null;
    }
  }

  // Set edges
  for (const edge of graph.edges) {
    dist[`${edge.source}-${edge.target}`] = edge.weight;
    next[`${edge.source}-${edge.target}`] = edge.target;
    if (!graph.isDirected) {
      dist[`${edge.target}-${edge.source}`] = edge.weight;
      next[`${edge.target}-${edge.source}`] = edge.source;
    }
  }

  // Evaluate
  for (const k of nodes) {
    for (const i of nodes) {
      for (const j of nodes) {
        if (i === j) continue;
        
        yield {
          visitedNodes: new Set([k]),
          currentNodes: new Set([i, j]),
          highlightedEdges: new Set(),
          distances: {}, // Distances matrix is too complex to display on nodes natively
          previous: {},
          description: `Checking intermediate node ${graph.nodes.find(n => n.id === k)?.label} for path ${graph.nodes.find(n => n.id === i)?.label} -> ${graph.nodes.find(n => n.id === j)?.label}`,
          isComplete: false,
        };

        const distIK = dist[`${i}-${k}`];
        const distKJ = dist[`${k}-${j}`];
        const distIJ = dist[`${i}-${j}`];

        if (distIK !== Infinity && distKJ !== Infinity && distIK + distKJ < distIJ) {
          dist[`${i}-${j}`] = distIK + distKJ;
          next[`${i}-${j}`] = next[`${i}-${k}`];
        }
      }
    }
  }

  const finalStep: AlgorithmStep = {
    visitedNodes: new Set(nodes),
    currentNodes: new Set(),
    highlightedEdges: new Set(),
    distances: {},
    previous: {},
    description: `Floyd-Warshall all-pairs shortest paths completed.`,
    isComplete: true,
  };

  yield finalStep;
  return finalStep;
}
