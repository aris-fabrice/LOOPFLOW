import React from 'react';
import { 
  Sparkles, 
  Play, 
  Pause, 
  Plus, 
  ChevronRight, 
  Flame, 
  Layers,
  Dna,
  Radio
} from 'lucide-react';
import { LoopObject, ProjectContext, LoopRoleType } from '../types/loop';
import { getRecommendedLoopsForProject, ScoredLoop } from '../engine/recommendations';

interface RecommendedPaneProps {
  allLoops: LoopObject[];
  project: ProjectContext;
  previewLoop: LoopObject | null;
  onTogglePreview: (loop: LoopObject, solo: boolean) => void;
  onAddToProject: (loop: LoopObject) => void;
  onInspect: (loop: LoopObject) => void;
}

export const RecommendedPane: React.FC<RecommendedPaneProps> = ({
  allLoops,
  project,
  previewLoop,
  onTogglePreview,
  onAddToProject,
  onInspect
}) => {
  // Find which roles are missing from active tracks
  const activeRoles = project.tracks.filter(t => t.loop !== null).map(t => t.role);
  const candidateRoles: LoopRoleType[] = ['Melody', '808', 'Drums', 'Chords', 'Percussion', 'Hi-Hat', 'Vocal Chop', 'Riser'];
  const missingRoles = candidateRoles.filter(r => !activeRoles.includes(r));

  // Get top recommendations for the first 2 missing roles or general highest match
  const primaryRole = missingRoles[0] || 'Melody';
  const recommendations: ScoredLoop[] = getRecommendedLoopsForProject(allLoops, project, primaryRole).slice(0, 4);

  return (
    <div className="w-72 bg-[#0A0A0A] border-l border-white/10 flex flex-col h-full shrink-0 select-none overflow-hidden text-white/80">
      {/* Header */}
      <div className="p-3 border-b border-white/10 bg-[#0D0D0D] flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-bold text-white text-xs">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-mono uppercase tracking-widest text-[10px] text-white/60">Suggestions DNA</span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Pour : {primaryRole}
        </span>
      </div>

      {/* Dynamic Recommendation Card List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        <p className="text-[11px] text-white/40 leading-relaxed font-sans">
          Sélections optimales calculées en temps réel selon le tempo ({project.bpm} BPM), la clé ({project.key}{project.scale === 'minor' ? 'm' : ''}) et l'arrangement.
        </p>

        {recommendations.length === 0 ? (
          <div className="text-center py-8 text-xs text-white/40">
            Toutes les pistes sont occupées ou aucune loop ne correspond.
          </div>
        ) : (
          recommendations.map(({ loop, score, tier, notes, keyRelationship }) => {
            const isPlayingThis = previewLoop?.id === loop.id;

            return (
              <div
                key={loop.id}
                className={`p-3 rounded-xl border transition-all bg-[#0D0D0D] hover:bg-[#121212] ${
                  isPlayingThis ? 'border-emerald-500 ring-1 ring-emerald-500 bg-[#0F1410]' : 'border-white/10 hover:border-emerald-500/40'
                }`}
              >
                {/* Header: Name, Score & Family */}
                <div className="flex items-start justify-between gap-1.5 mb-1.5">
                  <div className="truncate">
                    <h5 className="text-xs font-bold text-white truncate hover:text-emerald-400 cursor-pointer" onClick={() => onInspect(loop)}>
                      {loop.name}
                    </h5>
                    <span className="text-[10px] text-white/40 font-mono block truncate">
                      {loop.familyName}
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                    {score}%
                  </span>
                </div>

                {/* Compatibility bullet points */}
                <div className="space-y-0.5 mb-2.5 bg-black/50 p-2 rounded-lg text-[10px] font-mono text-white/70 border border-white/5">
                  <div className="text-emerald-400 truncate">
                    ✦ {keyRelationship}
                  </div>
                  {notes.slice(0, 2).map((n, i) => (
                    <div key={i} className="text-white/40 truncate">
                      • {n}
                    </div>
                  ))}
                </div>

                {/* Actions: Play Preview & Add */}
                <div className="flex items-center gap-1.5 pt-1 border-t border-white/5">
                  <button
                    onClick={() => onTogglePreview(loop, false)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1 transition-colors border ${
                      isPlayingThis
                        ? 'bg-emerald-500 text-black font-bold border-transparent'
                        : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                    }`}
                    title="Pré-écouter avec le beat"
                  >
                    {isPlayingThis ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                    <span>{isPlayingThis ? 'Stop' : 'Tester'}</span>
                  </button>

                  <button
                    onClick={() => onAddToProject(loop)}
                    className="py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[11px] flex items-center gap-1 shadow-sm transition-all"
                    title="Insérer sur la piste"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Ajouter</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="p-2.5 bg-[#070707] border-t border-white/10 text-[10px] font-mono text-white/40 flex items-center justify-between">
        <span>Précision Harmonique</span>
        <span className="text-emerald-400 font-bold">100% Camelot Sync</span>
      </div>
    </div>
  );
};
