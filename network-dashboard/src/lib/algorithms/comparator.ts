import type { GraphState, PerformanceMetric } from '../../types/graph';
import { runDijkstra } from './dijkstra';
import { runAStar } from './astar';
import { runBellmanFord } from './bellmanford';
import { runFloydWarshall } from './floydwarshall';

export function runBenchmark(graph: GraphState): PerformanceMetric[] {
  if (graph.nodes.length === 0) return [];

  const results: PerformanceMetric[] = [];
  const startNode = graph.nodes[0].id; // Arbitrary start
  const targetNode = graph.nodes[graph.nodes.length - 1].id;

  const algorithms = [
    { name: 'Dijkstra', fn: () => runDijkstra(graph, startNode, targetNode) },
    { name: 'A*', fn: () => runAStar(graph, startNode, targetNode) },
    { name: 'Bellman-Ford', fn: () => runBellmanFord(graph, startNode, targetNode) },
    { name: 'Floyd-Warshall', fn: () => runFloydWarshall(graph) }
  ];

  for (const alg of algorithms) {
    const start = performance.now();
    const generator = alg.fn();
    let steps = 0;
    while (!generator.next().done) {
      steps++;
    }
    const end = performance.now();
    
    results.push({
      algorithm: alg.name,
      nodesCount: graph.nodes.length,
      edgesCount: graph.edges.length,
      executionTimeMs: end - start,
      stepsTaken: steps
    });
  }

  return results;
}
