import React, { useState } from 'react';
import { 
  X, 
  Play, 
  Pause, 
  Sparkles, 
  Dna, 
  Music, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Sliders, 
  Compass, 
  Check, 
  AlertTriangle,
  Plus,
  Edit3,
  Download
} from 'lucide-react';
import { LoopObject, ProjectContext, MusicalKey, MusicalScale, LoopRoleType, GenreType } from '../types/loop';
import { calculateCompatibility } from '../engine/compatibility';

interface LoopInspectorModalProps {
  loop: LoopObject | null;
  project: ProjectContext;
  allLoops: LoopObject[];
  isPreviewing: boolean;
  onTogglePreview: (loop: LoopObject, solo: boolean) => void;
  onSelectLoop: (loop: LoopObject) => void;
  onAddToProject: (loop: LoopObject) => void;
  onRenameLoop?: (loopId: string, newName: string) => void;
  onUpdateLoop?: (updatedLoop: LoopObject) => void;
  onClose: () => void;
}

export const LoopInspectorModal: React.FC<LoopInspectorModalProps> = ({
  loop,
  project,
  allLoops,
  isPreviewing,
  onTogglePreview,
  onSelectLoop,
  onAddToProject,
  onRenameLoop,
  onUpdateLoop,
  onClose
}) => {
  if (!loop) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(loop.name);
  const [editedBpm, setEditedBpm] = useState(loop.bpm);
  const [editedKey, setEditedKey] = useState<MusicalKey>(loop.key);
  const [editedScale, setEditedScale] = useState<MusicalScale>(loop.scale);
  const [editedRole, setEditedRole] = useState<LoopRoleType>(loop.role);
  const [editedGenre, setEditedGenre] = useState<GenreType>(loop.genre);

  const comp = calculateCompatibility(loop, project);
  const familyLoops = allLoops.filter(l => l.familyId === loop.familyId);

  const handleSaveEdits = () => {
    if (onUpdateLoop) {
      onUpdateLoop({
        ...loop,
        name: editedName.trim() || loop.name,
        bpm: editedBpm,
        key: editedKey,
        scale: editedScale,
        role: editedRole,
        genre: editedGenre
      });
    } else if (onRenameLoop && editedName.trim()) {
      onRenameLoop(loop.id, editedName.trim());
    }
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Dna className="w-6 h-6" />
            </div>
            <div>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="bg-[#0E0E0E] border border-sky-400 rounded-lg px-2.5 py-1 text-sm font-bold text-white focus:outline-none"
                    placeholder="Nom de la loop"
                  />
                  <button
                    onClick={handleSaveEdits}
                    className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-mono font-bold text-xs flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Sauvegarder</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditedName(loop.name);
                      setIsEditing(false);
                    }}
                    className="px-2 py-1 rounded-lg bg-white/10 text-white/50 hover:text-white text-xs font-mono"
                  >
                    Annuler
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {loop.name}
                  </h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 rounded bg-white/5 hover:bg-white/15 text-white/50 hover:text-sky-400 transition-colors"
                    title="Renommer cette loop"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-white/10 text-emerald-400 border border-white/10">
                    {loop.id}
                  </span>
                </div>
              )}
              <p className="text-xs text-white/40 font-mono mt-0.5">
                {loop.genre} • {loop.subgenre} • {loop.category} ({loop.role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onTogglePreview(loop, true)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all ${
                isPreviewing
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                  : 'bg-white/5 hover:bg-white/10 text-emerald-400 border border-white/10'
              }`}
            >
              {isPreviewing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPreviewing ? 'Stop' : 'Solo Preview'}</span>
            </button>

            <button
              onClick={() => {
                onAddToProject(loop);
                onClose();
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Insérer dans la Session</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Top Row: Compatibility Score Matrix vs Current Project */}
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                  Compatibilité avec le Projet Actuel ({project.bpm} BPM • {project.key}{project.scale === 'minor' ? 'm' : ''})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {comp.totalScore}%
                </span>
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                  {comp.tier}
                </span>
              </div>
            </div>

            {/* Criteria breakdown chips */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs font-mono">
              <div className="bg-black/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-white/40 block">Tempo BPM</span>
                <span className="text-white font-bold">{comp.bpmScore}/15 pts</span>
                <span className="text-[10px] text-emerald-400 block mt-0.5">
                  {comp.bpmDifference === 0 ? 'Natif 100%' : `Diff: ${comp.bpmDifference} BPM`}
                </span>
              </div>

              <div className="bg-black/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-white/40 block">Tonalité Harmonique</span>
                <span className="text-white font-bold">{comp.keyScore}/20 pts</span>
                <span className="text-[10px] text-emerald-400 block mt-0.5 truncate">
                  {comp.keyRelationship}
                </span>
              </div>

              <div className="bg-black/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-white/40 block">Genre & Style</span>
                <span className="text-white font-bold">{comp.genreScore}/15 pts</span>
                <span className="text-[10px] text-white/70 block mt-0.5">{loop.subgenre}</span>
              </div>

              <div className="bg-black/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-white/40 block">Rôle & Fréquences</span>
                <span className="text-white font-bold">{comp.roleScore}/10 pts</span>
                <span className="text-[10px] text-amber-300 block mt-0.5">{loop.dna.frequencyRole}</span>
              </div>

              <div className="bg-black/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-white/40 block">Famille de Loops</span>
                <span className="text-white font-bold">{comp.familyScore}/5 pts</span>
                <span className="text-[10px] text-emerald-400 block mt-0.5">Bonus Cohesion</span>
              </div>
            </div>

            {/* Analysis Diagnostics */}
            <div className="mt-3 pt-2 border-t border-white/5 flex flex-wrap gap-2">
              {comp.notes.map((n, i) => (
                <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/70 border border-white/5">
                  • {n}
                </span>
              ))}
            </div>
          </div>

          {/* Middle: 5 Musical Dimensions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Dimension 1: Musical DNA & Mood */}
            <div className="bg-[#111111] border border-white/10 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold font-mono uppercase text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Musical DNA & Profil Émotionnel</span>
              </h4>

              <div className="space-y-2 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-white/50 mb-0.5">
                    <span>Énergie Musicale</span>
                    <span className="text-emerald-400 font-bold">{loop.dna?.energy ?? 5}/10</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${(loop.dna?.energy ?? 5) * 10}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-white/50 mb-0.5">
                    <span>Tension Harmonique</span>
                    <span className="text-rose-400 font-bold">{loop.dna?.tension ?? 5}/10</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-400" style={{ width: `${(loop.dna?.tension ?? 5) * 10}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-white/50 mb-0.5">
                    <span>Densité Sonore</span>
                    <span className="text-emerald-400 font-bold">{loop.dna?.density ?? 5}/10</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${(loop.dna?.density ?? 5) * 10}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-white/50 mb-0.5">
                    <span>Groove & Swing</span>
                    <span className="text-emerald-400 font-bold">{loop.dna?.groove ?? 7}/10 ({loop.dna?.swing ?? 0}%)</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${(loop.dna?.groove ?? 7) * 10}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] uppercase font-mono text-white/40 block mb-1">Tags d'émotion :</span>
                <div className="flex flex-wrap gap-1">
                  {(Array.isArray(loop.dna?.mood) ? loop.dna.mood : []).map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded bg-white/5 text-emerald-400 text-[11px] font-mono border border-white/5">
                      #{m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Dimension 2: Structural Suitability & Audio Specs */}
            <div className="bg-[#111111] border border-white/10 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold font-mono uppercase text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Structure & Spécifications Audio</span>
              </h4>

              {/* Sections suitability checklist */}
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block mb-1.5">
                  Sections Recommandées :
                </span>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
                  {Object.entries(loop.sections).map(([sec, isSuitable]) => (
                    <div
                      key={sec}
                      className={`p-1.5 rounded flex items-center justify-between border ${
                        isSuitable
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-black/40 text-white/30 border-white/5'
                      }`}
                    >
                      <span className="capitalize">{sec}</span>
                      {isSuitable ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-white/30" />}
                    </div>
                  ))}
                </div>
              </div>

              {/* Audio spec & Source provenance table */}
              <div className="pt-2 border-t border-white/5 space-y-1.5 text-[11px] font-mono text-white/70">
                <div className="grid grid-cols-2 gap-2">
                  <div>Sample Rate: <span className="text-white font-bold">{loop.audio.sampleRate} Hz</span></div>
                  <div>Résolution: <span className="text-white font-bold">{loop.audio.bitDepth}-bit Float</span></div>
                  <div>Canaux: <span className="text-white font-bold">Stéréo (2ch)</span></div>
                  <div>Durée: <span className="text-white font-bold">{loop.bars} Mesures (4/4)</span></div>
                </div>

                {loop.source && (
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 text-white/50">
                      <span>Source :</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
                        {loop.source} {loop.sourcePack ? `• ${loop.sourcePack}` : ''}
                      </span>
                    </div>
                    {loop.originalFileName && (
                      <span className="text-white/40 text-[10px] truncate max-w-[200px]" title={loop.originalFileName}>
                        {loop.originalFileName}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom: Family Variations Carousel */}
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4">
            <h4 className="text-xs font-bold font-mono uppercase text-white mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Variations de la Famille : {loop.familyName} ({familyLoops.length} éléments)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {familyLoops.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onSelectLoop(v)}
                  className={`p-2.5 rounded-lg text-left border transition-all ${
                    v.id === loop.id
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold'
                      : 'bg-black/50 border-white/10 text-white/70 hover:border-emerald-500/40 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{v.name}</div>
                  <div className="text-[10px] font-mono text-white/40 flex items-center justify-between mt-1">
                    <span>{v.variation}</span>
                    <span className="text-emerald-400">⚡{v.dna.energy}/10</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
