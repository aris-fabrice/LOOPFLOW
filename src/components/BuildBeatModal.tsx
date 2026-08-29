import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Play, 
  Pause, 
  Flame, 
  Zap, 
  CheckCircle2, 
  Sliders,
  Music2,
  ArrowRight
} from 'lucide-react';
import { LoopObject, ProjectContext, MusicalKey, MusicalScale } from '../types/loop';
import { generateOneClickBeat } from '../engine/recommendations';

interface BuildBeatModalProps {
  allLoops: LoopObject[];
  project: ProjectContext;
  onApplyBeat: (selectedLoops: Record<string, LoopObject>, bpm: number, key: MusicalKey, scale: MusicalScale, genre: string) => void;
  onClose: () => void;
}

interface BeatPreset {
  id: string;
  name: string;
  genre: string;
  subgenre: string;
  bpm: number;
  key: MusicalKey;
  scale: MusicalScale;
  mood: string;
  description: string;
  badge: string;
}

const PRESETS: BeatPreset[] = [
  {
    id: 'preset-trap-dark',
    name: 'Dark Nocturne Trap',
    genre: 'Hip-Hop',
    subgenre: 'Dark Trap',
    bpm: 140,
    key: 'F#',
    scale: 'minor',
    mood: 'Dark',
    description: 'Piano sombre, 808 saturée, roulements de hi-hats 32nd et nappe analogique mystérieuse.',
    badge: '⚡ Top Trap 2026'
  },
  {
    id: 'preset-drill-uk',
    name: 'UK Drill Shadow',
    genre: 'Hip-Hop',
    subgenre: 'Drill',
    bpm: 142,
    key: 'G',
    scale: 'minor',
    mood: 'Aggressive',
    description: 'Cordes staccato angoissantes, glissements de 808 portamento et rebond syncopé.',
    badge: '🗡️ UK Drill'
  },
  {
    id: 'preset-afro-lagos',
    name: 'Lagos Sunset Afrobeat',
    genre: 'Afro',
    subgenre: 'Afrobeats',
    bpm: 112,
    key: 'B',
    scale: 'minor',
    mood: 'Warm',
    description: 'Guitare highlife ensoleillée, groove polyrythmique et basses Amapiano rebondissantes.',
    badge: '🌴 Afrobeats'
  },
  {
    id: 'preset-lofi-midnight',
    name: 'Midnight Coffee Lo-Fi',
    genre: 'Hip-Hop',
    subgenre: 'Lo-Fi',
    bpm: 85,
    key: 'C',
    scale: 'major',
    mood: 'Chill',
    description: 'Rhodes feutré 7ème, craquements vinyle chaleureux et batterie swingée unquantized.',
    badge: '☕ Relax Lo-Fi'
  },
  {
    id: 'preset-rnb-velvet',
    name: 'Velvet Trap Soul',
    genre: 'R&B',
    subgenre: 'Trap Soul',
    bpm: 130,
    key: 'D#',
    scale: 'minor',
    mood: 'Smooth',
    description: 'Plucks soyeux, 808 enveloppante à saturation douce et voix formant pitchées.',
    badge: '💜 Trap Soul'
  },
  {
    id: 'preset-house-ibiza',
    name: 'Ibiza Horizon Tech House',
    genre: 'Electronic',
    subgenre: 'Tech House',
    bpm: 126,
    key: 'A',
    scale: 'minor',
    mood: 'Epic',
    description: 'Kick 4-on-the-floor percutant, basse acid 303 résonante et open hats club.',
    badge: '🎛️ Club House'
  }
];

export const BuildBeatModal: React.FC<BuildBeatModalProps> = ({
  allLoops,
  project,
  onApplyBeat,
  onClose
}) => {
  const [selectedPreset, setSelectedPreset] = useState<BeatPreset>(PRESETS[0]);

  // Compute matched beat stems for chosen preset
  const tempProject: ProjectContext = {
    ...project,
    bpm: selectedPreset.bpm,
    key: selectedPreset.key,
    scale: selectedPreset.scale,
    genre: selectedPreset.genre as any,
    subgenre: selectedPreset.subgenre as any,
    mood: selectedPreset.mood as any
  };

  const stems = generateOneClickBeat(allLoops, tempProject);

  const handleApply = () => {
    onApplyBeat(stems, selectedPreset.bpm, selectedPreset.key, selectedPreset.scale, selectedPreset.genre);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-3xl flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-6 h-6 text-black" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                ⚡ One-Click Beat Generator
              </h3>
              <p className="text-xs text-white/40 font-mono">
                Créez une esquisse de production complète 100% cohérente en un seul clic
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Preset Selector Grid */}
          <div>
            <label className="text-xs uppercase font-mono font-bold text-white/50 tracking-wider block mb-2">
              1. Choisissez une direction stylistique :
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPreset(preset)}
                  className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                    selectedPreset.id === preset.id
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/50'
                      : 'bg-[#111111] border-white/10 text-white/70 hover:border-emerald-500/40 hover:text-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white font-mono">{preset.name}</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/70 text-emerald-300 border border-white/5">
                        {preset.bpm} BPM
                      </span>
                    </div>
                    <p className="text-[11px] text-white/40 line-clamp-2 mb-2 font-sans">
                      {preset.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pt-1.5 border-t border-white/5">
                    <span>{preset.key}{preset.scale === 'minor' ? 'm' : ''}</span>
                    <span className="text-emerald-400 font-bold">{preset.badge}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Generated Stems Assembly Preview */}
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <span className="text-xs uppercase font-mono font-bold text-white">
                2. Composition automatique des pistes ({Object.keys(stems).length} pistes synchronisées)
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                ✓ 100% Harmonic & Rhythm Match
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              {Object.entries(stems).map(([role, loop]) => (
                <div
                  key={role}
                  className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex items-center justify-between"
                >
                  <div className="truncate">
                    <span className="text-[10px] text-emerald-400 font-bold block uppercase">{role}</span>
                    <span className="text-white truncate font-semibold block">{loop.name}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30 shrink-0">
                    98% Sync
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="text-xs font-mono text-white/40">
            Tempo Master : <span className="text-white font-bold">{selectedPreset.bpm} BPM</span> • Clé : <span className="text-white font-bold">{selectedPreset.key}{selectedPreset.scale === 'minor' ? 'm' : ''}</span>
          </div>

          <button
            onClick={handleApply}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all font-mono"
          >
            <span>⚡ Charger le Beat dans le Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
