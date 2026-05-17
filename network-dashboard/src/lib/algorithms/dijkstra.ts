import type { GraphState, AlgorithmStep, NodeId } from '../../types/graph';

export function* runDijkstra(graph: GraphState, startNode: NodeId, targetNode?: NodeId): Generator<AlgorithmStep, AlgorithmStep, void> {
  const distances: Record<NodeId, number> = {};
  const previous: Record<NodeId, NodeId | null> = {};
  const visited = new Set<NodeId>();
  const unvisited = new Set<NodeId>();

  graph.nodes.forEach(n => {
    distances[n.id] = Infinity;
    previous[n.id] = null;
    unvisited.add(n.id);
  });

  distances[startNode] = 0;

  while (unvisited.size > 0) {
    let current: NodeId | null = null;
    let minDistance = Infinity;

    unvisited.forEach(nodeId => {
      if (distances[nodeId] < minDistance) {
        minDistance = distances[nodeId];
        current = nodeId;
      }
    });

    if (current === null || distances[current] === Infinity) {
      break; // Remaining nodes are unreachable
    }

    yield {
      visitedNodes: new Set(visited),
      currentNodes: new Set([current]),
      highlightedEdges: new Set(),
      distances: { ...distances },
      previous: { ...previous },
      description: `Evaluating node ${graph.nodes.find(n => n.id === current)?.label} with shortest known distance ${distances[current]}`,
      isComplete: false,
    };

    if (targetNode && current === targetNode) break;

    unvisited.delete(current);
    visited.add(current);

    const neighbors = graph.edges.filter(e => e.source === current || (!graph.isDirected && e.target === current));

    for (const edge of neighbors) {
      const neighborId = edge.source === current ? edge.target : edge.source;
      if (!unvisited.has(neighborId)) continue;

      const newDist = distances[current] + edge.weight;

      yield {
        visitedNodes: new Set(visited),
        currentNodes: new Set([current, neighborId]),
        highlightedEdges: new Set([edge.id]),
        distances: { ...distances },
        previous: { ...previous },
        description: `Checking edge to ${graph.nodes.find(n => n.id === neighborId)?.label}. Distance through current is ${newDist}.`,
        isComplete: false,
      };

      if (newDist < distances[neighborId]) {
        distances[neighborId] = newDist;
        previous[neighborId] = current;
      }
    }
  }

  // Reconstruct path to target or all reachable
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
    description: targetNode ? `Path to target found using Dijkstra!` : `Dijkstra's Algorithm completed.`,
    isComplete: true,
    path: path.length > 0 ? path : undefined
  };

  yield finalStep;
  return finalStep;
}
