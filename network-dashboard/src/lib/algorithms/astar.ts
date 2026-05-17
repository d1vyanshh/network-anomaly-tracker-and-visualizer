import type { GraphState, AlgorithmStep, NodeId, GraphNode } from '../../types/graph';
import { distance } from '../utils';

// Default Euclidean heuristic
const euclideanHeuristic = (n1: GraphNode, n2: GraphNode) => distance(n1.x, n1.y, n2.x, n2.y) / 20;

export function* runAStar(
  graph: GraphState,
  startNode: NodeId,
  targetNode?: NodeId,
  heuristic: (n1: GraphNode, n2: GraphNode) => number = euclideanHeuristic
): Generator<AlgorithmStep, AlgorithmStep, void> {
  const gScore: Record<NodeId, number> = {};
  const fScore: Record<NodeId, number> = {};
  const previous: Record<NodeId, NodeId | null> = {};
  const visited = new Set<NodeId>();
  const openSet = new Set<NodeId>();

  const target = targetNode ? graph.nodes.find(n => n.id === targetNode) : null;

  graph.nodes.forEach(n => {
    gScore[n.id] = Infinity;
    fScore[n.id] = Infinity;
    previous[n.id] = null;
  });

  gScore[startNode] = 0;
  
  if (target) {
    const start = graph.nodes.find(n => n.id === startNode);
    fScore[startNode] = start ? heuristic(start, target) : 0;
  } else {
    // If no target, A* degrades to Dijkstra effectively
    fScore[startNode] = 0;
  }

  openSet.add(startNode);

  while (openSet.size > 0) {
    let current: NodeId | null = null;
    let minF = Infinity;

    openSet.forEach(nodeId => {
      if (fScore[nodeId] < minF) {
        minF = fScore[nodeId];
        current = nodeId;
      }
    });

    if (!current) break;

    yield {
      visitedNodes: new Set(visited),
      currentNodes: new Set([current]),
      highlightedEdges: new Set(),
      distances: { ...gScore },
      previous: { ...previous },
      description: `Evaluating node ${graph.nodes.find(n => n.id === current)?.label} with fScore ${fScore[current].toFixed(1)}`,
      isComplete: false,
    };

    if (targetNode && current === targetNode) {
      break;
    }

    openSet.delete(current);
    visited.add(current);

    const neighbors = graph.edges.filter(e => e.source === current || (!graph.isDirected && e.target === current));

    for (const edge of neighbors) {
      const neighborId = edge.source === current ? edge.target : edge.source;
      if (visited.has(neighborId)) continue; // Already fully evaluated

      const tentativeGScore = gScore[current] + edge.weight;

      yield {
        visitedNodes: new Set(visited),
        currentNodes: new Set([current, neighborId]),
        highlightedEdges: new Set([edge.id]),
        distances: { ...gScore },
        previous: { ...previous },
        description: `Checking edge to ${graph.nodes.find(n => n.id === neighborId)?.label}. Tentative gScore is ${tentativeGScore}.`,
        isComplete: false,
      };

      if (!openSet.has(neighborId) || tentativeGScore < gScore[neighborId]) {
        previous[neighborId] = current;
        gScore[neighborId] = tentativeGScore;
        
        if (target) {
          const neighborNode = graph.nodes.find(n => n.id === neighborId);
          fScore[neighborId] = gScore[neighborId] + (neighborNode ? heuristic(neighborNode, target) : 0);
        } else {
          fScore[neighborId] = gScore[neighborId];
        }
        
        if (!openSet.has(neighborId)) {
          openSet.add(neighborId);
        }
      }
    }
  }

  const path: NodeId[] = [];
  if (targetNode && gScore[targetNode] !== Infinity) {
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
    distances: gScore,
    previous,
    description: targetNode ? `A* Pathfound successfully!` : `A* completed.`,
    isComplete: true,
    path: path.length > 0 ? path : undefined
  };

  yield finalStep;
  return finalStep;
}
