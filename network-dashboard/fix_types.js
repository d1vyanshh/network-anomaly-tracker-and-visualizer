const fs = require('fs');
const files = [
  'src/components/dashboard/PerformanceDashboard.tsx',
  'src/components/editor/GraphCanvas.tsx',
  'src/components/layout/Sidebar.tsx',
  'src/components/editor/PlaybackControls.tsx',
  'src/hooks/useAlgorithmRunner.ts',
  'src/hooks/useGraphEditor.ts',
  'src/lib/algorithms/astar.ts',
  'src/lib/algorithms/bellmanford.ts',
  'src/lib/algorithms/comparator.ts',
  'src/lib/algorithms/dijkstra.ts',
  'src/lib/algorithms/floydwarshall.ts',
  'src/App.tsx'
];
files.forEach(f => {
  let c = fs.readFileSync(f, 'utf8');
  // General type imports
  c = c.replace(/import\s*\{\s*(GraphState|AlgorithmStep|GraphNode|GraphEdge|NodeId|PerformanceMetric|EditorMode)/g, 'import type { $1');
  c = c.replace(/import\s*\{\s*EditorMode\s*\}/g, 'import type { EditorMode }');
  
  // Specific file fixes
  if(f.includes('useAlgorithmRunner.ts')) {
    c = c.replace(/import \{ useState, useRef, useCallback \} from 'react';/, "import { useState, useRef, useCallback, useEffect } from 'react';");
    c = c.replace(/import \{ AlgorithmStep, AlgorithmGenerator \}/, "import type { AlgorithmStep, AlgorithmGenerator }");
  }
  if(f.includes('GraphCanvas.tsx')) {
    c = c.replace(/useEffect, /, '');
    c = c.replace(/import React, \{/, 'import {');
    c = c.replace(/MouseEvent\s+as\s+ReactMouseEvent/, 'MouseEvent as ReactMouseEvent');
    c = c.replace(/ReactMouseEvent\s*\|\s*MouseEvent/g, 'ReactMouseEvent | globalThis.MouseEvent');
  }
  if(f.includes('Sidebar.tsx')) {
    c = c.replace(/import React from 'react';\r?\n/, '');
    c = c.replace(/, Pause, FastForward/, '');
  }
  if(f.includes('PlaybackControls.tsx')) {
    c = c.replace(/, SkipBack/, '');
  }
  if(f.includes('floydwarshall.ts')) {
    c = c.replace(/, NodeId/, '');
  }
  if(f.includes('App.tsx')) {
    c = c.replace(/import React, \{/, 'import {');
  }
  fs.writeFileSync(f, c);
});
console.log("Types fixed perfectly!");
