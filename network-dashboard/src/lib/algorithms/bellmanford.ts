import type { GraphState, AlgorithmStep, NodeId } from '../../types/graph';

export function* runBellmanFord(graph: GraphState, startNode: NodeId, targetNode?: NodeId): Generator<AlgorithmStep, AlgorithmStep, void> {
  const distances: Record<NodeId, number> = {};
  const previous: Record<NodeId, NodeId | null> = {};
  const visited = new Set<NodeId>();

  graph.nodes.forEach(n => {
    distances[n.id] = Infinity;
    previous[n.id] = null;
  });

  distances[startNode] = 0;
  visited.add(startNode);

  const numVertices = graph.nodes.length;
  
  // Create directed representation
  const allEdges = [...graph.edges];
  if (!graph.isDirected) {
    graph.edges.forEach(e => {
      allEdges.push({ ...e, id: `${e.id}-rev`, source: e.target, target: e.source });
    });
  }

  for (let i = 0; i < numVertices - 1; i++) {
    yield {
      visitedNodes: new Set(visited),
      currentNodes: new Set(),
      highlightedEdges: new Set(),
      distances: { ...distances },
      previous: { ...previous },
      description: `Iteration ${i + 1} of Relaxation.`,
      isComplete: false,
    };

    for (const edge of allEdges) {
      if (distances[edge.source] !== Infinity) {
        
        yield {
          visitedNodes: new Set(visited),
          currentNodes: new Set([edge.source, edge.target]),
          highlightedEdges: new Set([edge.id.replace('-rev', '')]),
          distances: { ...distances },
          previous: { ...previous },
          description: `Relaxing edge ${graph.nodes.find(n => n.id === edge.source)?.label} -> ${graph.nodes.find(n => n.id === edge.target)?.label}. Weight: ${edge.weight}`,
          isComplete: false,
        };

        if (distances[edge.source] + edge.weight < distances[edge.target]) {
          distances[edge.target] = distances[edge.source] + edge.weight;
          previous[edge.target] = edge.source;
          visited.add(edge.target);
        }
      }
    }
  }

  // Check for negative cycles
  for (const edge of allEdges) {
    if (distances[edge.source] !== Infinity && distances[edge.source] + edge.weight < distances[edge.target]) {
      const finalErr: AlgorithmStep = {
        visitedNodes: new Set(visited),
        currentNodes: new Set([edge.source, edge.target]),
        highlightedEdges: new Set([edge.id.replace('-rev', '')]),
        distances,
        previous,
        description: `Negative cycle detected at edge ${graph.nodes.find(n => n.id === edge.source)?.label} -> ${graph.nodes.find(n => n.id === edge.target)?.label}!`,
        isComplete: true
      };
      yield finalErr;
      return finalErr;
    }
  }

  const path: NodeId[] = [];
  if (targetNode && distances[targetNode] !== Infinity) {
    let curr: NodeId | null = targetNode;
    while (curr) {
      path.unshift(curr);
      curr = previous[curr];
    }
  }

  const finalStep: AlgorithmStep = {
    visitedNodes: new Set(visited),
    currentNodes: new Set(),
    highlightedEdges: new Set(),
    distances,
    previous,
    description: `Bellman-Ford completed successfully. No negative cycles found.`,
    isComplete: true,
    path: path.length > 0 ? path : undefined
  };
  yield finalStep;
  return finalStep;
}
