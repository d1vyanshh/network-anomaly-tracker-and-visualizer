export type NodeId = string;

export interface GraphNode {
  id: NodeId;
  x: number;
  y: number;
  label?: string;
  weight?: number; // Heuristic weight for A*
}

export interface GraphEdge {
  id: string;
  source: NodeId;
  target: NodeId;
  weight: number;
  isDirected: boolean;
}

export interface GraphState {
  nodes: GraphNode[];
  edges: GraphEdge[];
  isDirected: boolean;
}

export interface AlgorithmStep {
  visitedNodes: Set<NodeId>;
  currentNodes: Set<NodeId>; // Nodes being evaluated currently
  highlightedEdges: Set<string>; // ID = `${source}-${target}`
  distances: Record<NodeId, number>;
  previous: Record<NodeId, NodeId | null>;
  description: string;
  isComplete: boolean;
  path?: NodeId[]; // Final optimal path
}

export type AlgorithmGenerator = Generator<AlgorithmStep, AlgorithmStep, void>;

export interface AlgorithmDefinition {
  id: string;
  name: string;
  description: string;
  run: (graph: GraphState, startNode: NodeId, endNode?: NodeId, heuristic?: (n1: GraphNode, n2: GraphNode) => number) => AlgorithmGenerator;
}

export interface PerformanceMetric {
  algorithm: string;
  nodesCount: number;
  edgesCount: number;
  executionTimeMs: number;
  stepsTaken: number;
}
