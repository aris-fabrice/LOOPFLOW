import React from 'react';
import { 
  Play, 
  Pause, 
  GripVertical, 
  Sparkles, 
  Info, 
  Plus, 
  Layers, 
  Activity,
  Flame,
  Volume2
} from 'lucide-react';
import { LoopObject, ProjectContext, CompatibilityScoreBreakdown } from '../types/loop';
import { calculateCompatibility } from '../engine/compatibility';

interface LoopCardProps {
  loop: LoopObject;
  project: ProjectContext;
  isPreviewing: boolean;
  onTogglePreview: (loop: LoopObject, solo: boolean) => void;
  onInspect: (loop: LoopObject) => void;
  onAddToProject: (loop: LoopObject) => void;
}

export const LoopCard: React.FC<LoopCardProps> = ({
  loop,
  project,
  isPreviewing,
  onTogglePreview,
  onInspect,
  onAddToProject
}) => {
  const comp: CompatibilityScoreBreakdown = calculateCompatibility(loop, project);

  const getTierColor = () => {
    switch (comp.tier) {
      case 'PERFECT':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';
      case 'STRONG':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'GOOD':
        return 'bg-emerald-500/5 text-emerald-300/90 border-emerald-500/20';
      case 'EXPERIMENTAL':
        return 'bg-white/10 text-white/70 border-white/20';
      case 'INCOMPATIBLE':
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify(loop));
    e.dataTransfer.setData('text/plain', loop.id);
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={`group relative bg-[#0D0D0D] hover:bg-[#121212] border border-white/10 hover:border-emerald-500/50 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition-all select-none cursor-grab active:cursor-grabbing ${
        isPreviewing ? 'ring-1 ring-emerald-500 bg-[#0F1410] border-emerald-500/50' : ''
      }`}
    >
      {/* Top Header: Drag handle, Role, Key/BPM, Compatibility Score */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="text-white/30 group-hover:text-white/60 p-0.5 cursor-grab">
            <GripVertical className="w-4 h-4" />
          </div>
          <div className="truncate">
            <h4 className="text-xs font-bold text-white truncate group-hover:text-emerald-400 transition-colors">
              {loop.name}
            </h4>
            <span className="text-[10px] text-white/40 font-mono truncate block">
              {loop.familyName} • {loop.variation}
            </span>
          </div>
        </div>

        {/* Compatibility Pill */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onInspect(loop);
          }}
          className={`shrink-0 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-transform hover:scale-105 ${getTierColor()}`}
          title={`${comp.tier} - Score: ${comp.totalScore}/100. Cliquez pour analyser le DNA`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
          <span>{comp.totalScore}%</span>
        </div>
      </div>

      {/* Waveform Visualizer & Play Bar */}
      <div className="flex items-center gap-2.5 bg-black/60 rounded-lg p-2 border border-white/5">
        <button
          onClick={() => onTogglePreview(loop, true)}
          className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-all ${
            isPreviewing
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
              : 'bg-white/5 hover:bg-white/10 text-emerald-400 border border-white/10'
          }`}
          title={isPreviewing ? 'Stop Preview' : 'Solo Preview'}
        >
          {isPreviewing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
        </button>

        {/* Live SVG Waveform */}
        <div className="flex-1 h-7 flex items-center gap-0.5 overflow-hidden">
          {loop.audio.waveform.map((val, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-full transition-all ${
                isPreviewing ? 'bg-emerald-400 animate-pulse' : 'bg-white/20 group-hover:bg-white/40'
              }`}
              style={{
                height: `${Math.max(15, val * 100)}%`,
                opacity: isPreviewing ? 1 : 0.7
              }}
            />
          ))}
        </div>

        {/* Preview with Project Layer */}
        <button
          onClick={() => onTogglePreview(loop, false)}
          className="p-1 rounded text-white/40 hover:text-emerald-400 hover:bg-white/5 transition-colors"
          title="Écouter par-dessus le projet actuel (Test de mix)"
        >
          <Layers className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Musical DNA & Key Specs */}
      <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pt-0.5 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-white/5 text-white/80 font-bold border border-white/5">
            {loop.bpm} BPM
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white/5 text-white/80 font-bold border border-white/5">
            {loop.key}{loop.scale === 'minor' ? 'm' : ''}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {loop.role}
          </span>
        </div>

        {/* Energy & Frequency Pill */}
        <div className="flex items-center gap-1 text-[10px]">
          <span className="text-emerald-400 flex items-center">⚡ {loop.dna.energy}/10</span>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="flex items-center justify-between gap-1.5 pt-1">
        <button
          onClick={() => onInspect(loop)}
          className="flex-1 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-[11px] font-medium flex items-center justify-center gap-1 border border-white/10 transition-colors"
        >
          <Info className="w-3 h-3 text-emerald-400" />
          <span>Loop Passport</span>
        </button>
        <button
          onClick={() => onAddToProject(loop)}
          className="py-1 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm"
          title="Ajouter au projet ou glisser-déposer sur une piste"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter</span>
        </button>
      </div>
    </div>
  );
};
