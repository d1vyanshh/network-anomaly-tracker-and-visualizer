import { useState, useCallback } from 'react';
import type { GraphState, GraphNode, GraphEdge, NodeId } from '../types/graph';
import { generateId, distance } from '../lib/utils';

export type EditorMode = 'select' | 'addNode' | 'addEdge' | 'delete';

export function useGraphEditor() {
  const [graph, setGraph] = useState<GraphState>({
    nodes: [],
    edges: [],
    isDirected: false,
  });
  const [mode, setMode] = useState<EditorMode>('select');
  const [selectedNode, setSelectedNode] = useState<NodeId | null>(null);

  const addNode = useCallback((x: number, y: number) => {
    const newNode: GraphNode = {
      id: `n-${generateId()}`,
      x,
      y,
      label: String.fromCharCode(65 + (graph.nodes.length % 26)) + (graph.nodes.length >= 26 ? Math.floor(graph.nodes.length / 26) : ''),
    };
    setGraph((prev) => ({ ...prev, nodes: [...prev.nodes, newNode] }));
    return newNode;
  }, [graph.nodes.length]);

  const addEdge = useCallback((source: NodeId, target: NodeId) => {
    if (source === target) return; // Prevent self loops for simplicity
    
    setGraph((prev) => {
      // Check if edge already exists
      const exists = prev.edges.some(e => 
        (e.source === source && e.target === target) || 
        (!prev.isDirected && e.source === target && e.target === source)
      );
      if (exists) return prev;

      // Calculate a default weight based on visual distance
      const sNode = prev.nodes.find(n => n.id === source);
      const tNode = prev.nodes.find(n => n.id === target);
      let weight = 1;
      if (sNode && tNode) {
        weight = Math.max(1, Math.round(distance(sNode.x, sNode.y, tNode.x, tNode.y) / 20));
      }

      const newEdge: GraphEdge = {
        id: `e-${source}-${target}`,
        source,
        target,
        weight,
        isDirected: prev.isDirected,
      };

      return { ...prev, edges: [...prev.edges, newEdge] };
    });
  }, []);

  const updateNodePosition = useCallback((id: NodeId, x: number, y: number) => {
    setGraph((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
    }));
  }, []);

  const clearGraph = useCallback(() => {
    setGraph({ nodes: [], edges: [], isDirected: false });
    setSelectedNode(null);
  }, []);

  const deleteNodeOrEdge = useCallback((id: string) => {
    setGraph((prev) => ({
      ...prev,
      // If it's a node, remove the node AND any connected edges
      nodes: prev.nodes.filter(n => n.id !== id),
      edges: prev.edges.filter(e => e.id !== id && e.source !== id && e.target !== id),
    }));
    if (selectedNode === id) setSelectedNode(null);
  }, [selectedNode]);

  const setEdgeWeight = useCallback((edgeId: string, weight: number) => {
    setGraph((prev) => ({
      ...prev,
      edges: prev.edges.map(e => e.id === edgeId ? { ...e, weight } : e)
    }));
  }, []);

  const toggleDirected = useCallback(() => {
    setGraph((prev) => ({ ...prev, isDirected: !prev.isDirected }));
  }, []);

  const generateRandomGraph = useCallback((numNodes: number = 8, density: number = 0.3) => {
    const nodes: GraphNode[] = [];
    const width = 800;
    const height = 600;
    
    // Generate nodes
    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        id: `n-${generateId()}`,
        x: 100 + Math.random() * (width - 200),
        y: 100 + Math.random() * (height - 200),
        label: String.fromCharCode(65 + i),
      });
    }

    // Generate edges
    const edges: GraphEdge[] = [];
    for (let i = 0; i < numNodes; i++) {
      for (let j = i + 1; j < numNodes; j++) {
        if (Math.random() < density) {
          const s = nodes[i];
          const t = nodes[j];
          const w = Math.max(1, Math.round(distance(s.x, s.y, t.x, t.y) / 20));
          edges.push({
            id: `e-${s.id}-${t.id}`,
            source: s.id,
            target: t.id,
            weight: w,
            isDirected: false
          });
        }
      }
    }

    setGraph({ nodes, edges, isDirected: false });
    setSelectedNode(null);
  }, []);

  return {
    graph,
    setGraph,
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
    toggleDirected,
    generateRandomGraph
  };
}
