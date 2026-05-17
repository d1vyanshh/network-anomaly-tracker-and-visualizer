import React from 'react';
import { Play, Pause, SkipForward, StopCircle } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onStepForward: () => void;
  onStop: () => void;
  speedMs: number;
  setSpeedMs: (val: number) => void;
  isComplete?: boolean;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onPlayPause,
  onStepForward,
  onStop,
  speedMs,
  setSpeedMs,
  isComplete
}) => {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/90 backdrop-blur-md border border-slate-700 shadow-2xl rounded-full px-6 py-3 flex items-center gap-6 z-20">
      
      {/* Controls */}
      <div className="flex Items-center gap-3">
        <button
          onClick={onStop}
          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-700 rounded-full transition"
        >
          <StopCircle className="w-5 h-5" />
        </button>
        <button
          onClick={onPlayPause}
          disabled={isComplete}
          className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full transition disabled:opacity-50 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
        </button>
        <button
          onClick={onStepForward}
          disabled={isPlaying || isComplete}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition disabled:opacity-50"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Speed Slider */}
      <div className="w-px h-8 bg-slate-700"></div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-slate-400 w-12 text-right">SPEED</span>
        <input
          type="range"
          min="50"
          max="2000"
          step="50"
          value={2050 - speedMs} // Invert so right = faster
          onChange={(e) => setSpeedMs(2050 - parseInt(e.target.value))}
          className="w-24 accent-blue-500"
        />
        <span className="text-xs text-slate-500 w-12">{speedMs}ms</span>
      </div>

    </div>
  );
};
