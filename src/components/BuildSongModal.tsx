import React, { useState } from 'react';
import { 
  X, 
  Layers, 
  Sparkles, 
  Activity, 
  Download, 
  Sliders, 
  Check, 
  ArrowRight,
  Music2
} from 'lucide-react';
import { LoopObject, ProjectContext, SongArrangement } from '../types/loop';
import { SONG_TEMPLATES, buildSongArrangement, ArrangementTemplate } from '../engine/arrangement';

interface BuildSongModalProps {
  project: ProjectContext;
  allLoops: LoopObject[];
  onClose: () => void;
  onExportDAW: () => void;
}

export const BuildSongModal: React.FC<BuildSongModalProps> = ({
  project,
  allLoops,
  onClose,
  onExportDAW
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<ArrangementTemplate>(SONG_TEMPLATES[0]);

  // Extract active loops mapped by role
  const activeLoops: Record<string, LoopObject> = {};
  project.tracks.forEach(t => {
    if (t.loop) {
      activeLoops[t.role] = t.loop;
    }
  });

  const arrangement: SongArrangement = buildSongArrangement(selectedTemplate, activeLoops, allLoops);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                🎼 Song Arrangement Builder
              </h3>
              <p className="text-xs text-white/40 font-mono">
                Transformez vos loops en un morceau complet avec courbe d'énergie & variations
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

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Template Selection */}
          <div>
            <label className="text-xs uppercase font-mono font-bold text-white/50 tracking-wider block mb-2">
              1. Sélectionnez un modèle de structure :
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SONG_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.name}
                  onClick={() => setSelectedTemplate(tmpl)}
                  className={`p-3.5 rounded-xl text-left border transition-all ${
                    selectedTemplate.name === tmpl.name
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/50'
                      : 'bg-[#111111] border-white/10 text-white/70 hover:border-emerald-500/40 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white font-mono">{tmpl.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/60 text-emerald-300 border border-white/5">
                      {tmpl.totalBars} Bars
                    </span>
                  </div>
                  <p className="text-[11px] text-white/40 font-sans line-clamp-2">
                    {tmpl.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Energy Curve Graph */}
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-mono font-bold text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Courbe d'Énergie & Dynamique des Sections</span>
              </span>
              <span className="text-xs font-mono text-emerald-400">
                Total : {selectedTemplate.totalBars} Mesures
              </span>
            </div>

            {/* Visual SVG Timeline Bar */}
            <div className="h-20 bg-black/60 rounded-xl border border-white/5 p-3 flex items-end gap-1 relative overflow-hidden">
              {arrangement.blocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  {/* Energy bar */}
                  <div
                    className="w-full rounded-t-md transition-all bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:from-emerald-500 group-hover:to-emerald-300"
                    style={{ height: `${block.energyLevel * 10}%` }}
                  />
                  {/* Section Label */}
                  <div className="text-[9px] font-mono text-white/80 font-bold truncate w-full text-center mt-1">
                    {block.section.slice(0, 5)}
                  </div>
                  <div className="text-[8px] font-mono text-white/40">
                    {block.bars}b
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section Breakdown Matrix */}
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4">
            <span className="text-xs uppercase font-mono font-bold text-white block mb-3">
              Distribution des Pistes par Section :
            </span>

            <div className="space-y-2 text-xs font-mono">
              {arrangement.blocks.map((b) => {
                const playingRoles = Object.entries(b.trackLoops)
                  .filter(([_, l]) => l !== null)
                  .map(([r, _]) => r);

                return (
                  <div
                    key={b.id}
                    className="p-2.5 rounded-lg bg-black/50 border border-white/5 flex items-center justify-between gap-3"
                  >
                    <div className="w-28 shrink-0">
                      <span className="font-bold text-white block">{b.section}</span>
                      <span className="text-[10px] text-white/40">
                        {b.bars} Mesures (⚡ Énergie {b.energyLevel}/10)
                      </span>
                    </div>

                    <div className="flex-1 flex flex-wrap gap-1">
                      {playingRoles.length > 0 ? (
                        playingRoles.map((r) => (
                          <span
                            key={r}
                            className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 text-[10px] border border-white/10"
                          >
                            {r}
                          </span>
                        ))
                      ) : (
                        <span className="text-white/30 italic text-[10px]">Silence / Transition</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="text-xs font-mono text-white/40">
            Structure prête pour export DAW instantané
          </div>

          <button
            onClick={() => {
              onClose();
              onExportDAW();
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all font-mono"
          >
            <span>📦 Exporter les Stems & Grille DAW</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
