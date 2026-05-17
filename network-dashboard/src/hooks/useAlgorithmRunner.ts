import { useState, useRef, useCallback, useEffect } from 'react';
import type { AlgorithmStep, AlgorithmGenerator } from '../types/graph';

export function useAlgorithmRunner() {
  const [activeStep, setActiveStep] = useState<AlgorithmStep | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500); // 500ms per step
  
  const generatorRef = useRef<AlgorithmGenerator | null>(null);
  const timerRef = useRef<number | null>(null);

  const startAlgorithm = useCallback((gen: AlgorithmGenerator) => {
    generatorRef.current = gen;
    setActiveStep(null);
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Auto-run first step to initialize ui
    stepForward();
  }, []);

  const stepForward = useCallback(() => {
    if (!generatorRef.current) return;
    const result = generatorRef.current.next();
    if (result.value) {
      setActiveStep(result.value);
    }
    if (result.done) {
      setIsPlaying(false);
    }
  }, []);

  const stop = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    generatorRef.current = null;
    setActiveStep(null);
  }, []);

  // Effect to handle playing
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        stepForward();
      }, speedMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speedMs, stepForward]);

  return {
    activeStep,
    isPlaying,
    setIsPlaying,
    speedMs,
    setSpeedMs,
    startAlgorithm,
    stepForward,
    stop
  };
}
