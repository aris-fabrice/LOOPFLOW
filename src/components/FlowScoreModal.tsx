import React from 'react';
import { 
  X, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Compass, 
  Music2, 
  Waves
} from 'lucide-react';
import { FlowScoreMetrics, ProjectContext } from '../types/loop';

interface FlowScoreModalProps {
  flowScore: FlowScoreMetrics;
  project: ProjectContext;
  onClose: () => void;
}

export const FlowScoreModal: React.FC<FlowScoreModalProps> = ({
  flowScore,
  project,
  onClose
}) => {
  const activeTracks = project.tracks.filter(t => t.loop !== null);

  const metrics = [
    {
      name: 'Harmonie & Tonalité',
      score: flowScore.harmonyScore,
      weight: '25%',
      desc: 'Cohérence harmonique Camelot et compatibilité des notes fondamentales'
    },
    {
      name: 'Stabilité Rythmique & Groove',
      score: flowScore.rhythmScore,
      weight: '20%',
      desc: 'Synchronisation du tempo maître et alignement du swing de batterie'
    },
    {
      name: 'Espace Spectrale & Fréquences',
      score: flowScore.frequencyScore,
      weight: '15%',
      desc: 'Protection contre les conflits de sous-basses (Sub Clash) et surcharge des aigus'
    },
    {
      name: 'Synergie Stylistique & Genre',
      score: flowScore.genreScore,
      weight: '15%',
      desc: 'Cohérence entre les sous-genres et les timbres acoustiques'
    },
    {
      name: 'Équilibre de Densité',
      score: flowScore.densityScore,
      weight: '10%',
      desc: 'Clarté du mix et gestion de l’encombrement polyphonique'
    },
    {
      name: 'Alignement d’Énergie',
      score: flowScore.energyScore,
      weight: '10%',
      desc: 'Courbe de dynamique adaptée à la section actuelle'
    },
    {
      name: 'Adéquation Structurelle',
      score: flowScore.structureScore,
      weight: '5%',
      desc: 'Pertinence des variations pour la section en cours'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Activity className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Matrice de Cohésion : Flow Score
              </h3>
              <p className="text-xs text-white/40 font-mono">
                Diagnostic en temps réel de l'intégrité musicale du projet
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Main Hero Score Bento widget */}
          <div className="bg-[#0F1410] border border-emerald-500/30 rounded-xl p-5 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-mono font-bold text-white/60 tracking-wider block mb-1">
                Score Global d'Alignement Musical
              </span>
              <p className="text-xs text-white/50 max-w-sm">
                Calculé selon {activeTracks.length} pistes actives pour la section {project.activeSection}.
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold font-mono text-emerald-400 block">
                {flowScore.overallFlowScore}%
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                {flowScore.overallFlowScore >= 85 ? 'Excellente Cohésion' : 'Bonne Harmonie'}
              </span>
            </div>
          </div>

          {/* Detailed Vectors */}
          <div className="space-y-2.5">
            <span className="text-xs uppercase font-mono font-bold text-white/50 tracking-widest block">
              Détail des 7 Piliers de Compatibilité :
            </span>

            {metrics.map((m) => (
              <div
                key={m.name}
                className="bg-[#111111] border border-white/10 rounded-xl p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{m.name}</span>
                    <span className="text-[10px] text-white/40">({m.weight})</span>
                  </div>
                  <span className="text-emerald-400 font-bold">{m.score}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-1.5">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${m.score}%` }}
                  />
                </div>
                <p className="text-[10px] text-white/40 font-sans">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-[#0E0E0E] flex items-center justify-between text-xs font-mono text-white/50">
          <span>Projet : {project.name}</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
