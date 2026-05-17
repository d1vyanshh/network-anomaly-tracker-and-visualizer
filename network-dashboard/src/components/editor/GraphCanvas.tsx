import React, { useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import type { GraphState, NodeId, AlgorithmStep } from '../../types/graph';
import type { EditorMode } from '../../hooks/useGraphEditor';

interface GraphCanvasProps {
  graph: GraphState;
  mode: EditorMode;
  selectedNode: NodeId | null;
  onAddNode: (x: number, y: number) => void;
  onAddEdge: (source: NodeId, target: NodeId) => void;
  onUpdateNodePosition: (id: NodeId, x: number, y: number) => void;
  onSelectNode: (id: NodeId | null) => void;
  onNodeClick: (id: NodeId) => void;
  onEdgeClick: (id: string) => void;
  activeStep?: AlgorithmStep | null;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  mode,
  selectedNode,
  onAddNode,
  onAddEdge,
  onUpdateNodePosition,
  onSelectNode,
  onNodeClick,
  onEdgeClick,
  activeStep
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingNode, setDraggingNode] = useState<NodeId | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{ x: number, y: number } | null>(null);

  const getCoordinates = (e: ReactMouseEvent | globalThis.MouseEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const CTM = svgRef.current.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };
    return {
      x: (e.clientX - CTM.e) / CTM.a,
      y: (e.clientY - CTM.f) / CTM.d
    };
  };

  const handlePointerDown = (e: ReactMouseEvent) => {
    if (mode === 'addNode' && e.target === svgRef.current) {
      const { x, y } = getCoordinates(e);
      onAddNode(x, y);
    } else {
      onSelectNode(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingNode && mode === 'select') {
      const { x, y } = getCoordinates(e);
      onUpdateNodePosition(draggingNode, x, y);
    } else if (selectedNode && mode === 'addEdge') {
      setPreviewTarget(getCoordinates(e));
    }
  };

  const handlePointerUp = () => {
    setDraggingNode(null);
    if (mode === 'addEdge') {
      setPreviewTarget(null);
    }
  };

  const handleNodePointerDown = (e: React.PointerEvent, id: NodeId) => {
    e.stopPropagation();
    onNodeClick(id);
    if (mode === 'select') {
      setDraggingNode(id);
    } else if (mode === 'addEdge') {
      if (selectedNode && selectedNode !== id) {
        onAddEdge(selectedNode, id);
        onSelectNode(null);
        setPreviewTarget(null);
      } else {
        onSelectNode(id);
      }
    }
  };

  return (
    <svg
      ref={svgRef}
      className={`w-full h-full bg-slate-900 overflow-hidden cursor-${mode === 'addNode' ? 'crosshair' : mode === 'addEdge' ? 'cell' : 'default'} touch-none`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
        </marker>
        <marker id="arrowhead-highlight" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#f59e0b" />
        </marker>
      </defs>

      {/* Edges */}
      {graph.edges.map(edge => {
        const source = graph.nodes.find(n => n.id === edge.source);
        const target = graph.nodes.find(n => n.id === edge.target);
        if (!source || !target) return null;

        const isHighlighted = activeStep?.highlightedEdges.has(edge.id) || activeStep?.highlightedEdges.has(`${edge.target}-${edge.source}`);
        const isPath = activeStep?.path?.includes(edge.source) && activeStep?.path?.includes(edge.target);
        
        let strokeColor = '#475569';
        let strokeWidth = 2;
        if (isHighlighted) { strokeColor = '#f59e0b'; strokeWidth = 3; }
        if (isPath) { strokeColor = '#10b981'; strokeWidth = 4; }

        const markerEnd = graph.isDirected 
          ? (isHighlighted || isPath ? 'url(#arrowhead-highlight)' : 'url(#arrowhead)') 
          : 'none';

        const midX = (source.x + target.x) / 2;
        const midY = (source.y + target.y) / 2;

        return (
          <g key={edge.id} onClick={(e) => { e.stopPropagation(); onEdgeClick(edge.id); }} className="cursor-pointer group">
            <line
              x1={source.x} y1={source.y}
              x2={target.x} y2={target.y}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              markerEnd={markerEnd}
              className="transition-colors duration-200"
            />
            {/* Hitbox line for easier clicking */}
            <line
              x1={source.x} y1={source.y}
              x2={target.x} y2={target.y}
              stroke="transparent"
              strokeWidth={15}
            />
            {edge.weight !== 1 && (
              <circle cx={midX} cy={midY} r="12" fill="#1e293b" stroke={strokeColor} strokeWidth={1} />
            )}
            {edge.weight !== 1 && (
              <text x={midX} y={midY} textAnchor="middle" dy="4" fill="#e2e8f0" fontSize="12" className="pointer-events-none font-medium select-none">
                {edge.weight}
              </text>
            )}
          </g>
        );
      })}

      {/* Edge Preview during add Edge */}
      {mode === 'addEdge' && selectedNode && previewTarget && (() => {
        const source = graph.nodes.find(n => n.id === selectedNode);
        if (!source) return null;
        return (
          <line
            x1={source.x} y1={source.y}
            x2={previewTarget.x} y2={previewTarget.y}
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5,5"
            markerEnd={graph.isDirected ? 'url(#arrowhead)' : 'none'}
          />
        );
      })()}

      {/* Nodes */}
      {graph.nodes.map(node => {
        const isSelected = selectedNode === node.id;
        const isCurrent = activeStep?.currentNodes.has(node.id);
        const isVisited = activeStep?.visitedNodes.has(node.id);
        const isPath = activeStep?.path?.includes(node.id);

        let fill = '#1e293b';
        let stroke = '#3b82f6';
        let strokeWidth = isSelected ? 4 : 2;

        if (isCurrent) { fill = '#f59e0b'; stroke = '#fff'; strokeWidth = 3; }
        else if (isPath) { fill = '#10b981'; stroke = '#fff'; }
        else if (isVisited) { fill = '#334155'; stroke = '#94a3b8'; }

        // Distance text from active algorithm
        const distVal = activeStep?.distances?.[node.id];
        const distText = distVal === Infinity ? '∞' : distVal !== undefined ? String(distVal) : '';

        return (
          <g
            key={node.id}
            transform={`translate(${node.x}, ${node.y})`}
            onPointerDown={(e) => handleNodePointerDown(e, node.id)}
            className="cursor-pointer"
          >
            <circle
              r="20"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              className="transition-colors duration-200"
            />
            <text
              textAnchor="middle"
              dy="5"
              fill={isCurrent || isPath ? '#000' : '#e2e8f0'}
              fontWeight="bold"
              className="pointer-events-none select-none text-sm"
            >
              {node.label}
            </text>
            {distText && (
              <g transform="translate(0, -28)">
                <rect x="-15" y="-12" width="30" height="16" rx="4" fill="#0f172a" opacity="0.8" />
                <text textAnchor="middle" dy="0" fill="#f8fafc" fontSize="11" fontWeight="bold" className="pointer-events-none select-none">
                  {distText}
                </text>
              </g>
            )}
            {/* Delete icon overlay in delete mode */}
            {mode === 'delete' && (
              <circle r="10" cx="15" cy="-15" fill="#ef4444" className="pointer-events-none" />
            )}
          </g>
        );
      })}
    </svg>
  );
};
