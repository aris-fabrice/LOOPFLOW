import React, { useState } from 'react';
import { 
  Grid, 
  List, 
  ArrowUpDown, 
  Sparkles, 
  Music, 
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import { LoopObject, ProjectContext } from '../types/loop';
import { LoopCard } from './LoopCard';
import { calculateCompatibility } from '../engine/compatibility';

interface LoopBrowserProps {
  loops: LoopObject[];
  project: ProjectContext;
  previewLoop: LoopObject | null;
  onTogglePreview: (loop: LoopObject, solo: boolean) => void;
  onInspect: (loop: LoopObject) => void;
  onAddToProject: (loop: LoopObject) => void;
  onResetFilters: () => void;
  onOpenMultiAppImport?: () => void;
  onOpenFileStudio?: (tab?: 'record' | 'import' | 'manage') => void;
  onRenameLoop?: (loopId: string, newName: string) => void;
  selectedSource?: string;
  onSelectSource?: (source: any) => void;
}

type SortOption = 'COMPATIBILITY' | 'ENERGY' | 'BPM' | 'NAME' | 'FAMILY';

export const LoopBrowser: React.FC<LoopBrowserProps> = ({
  loops,
  project,
  previewLoop,
  onTogglePreview,
  onInspect,
  onAddToProject,
  onResetFilters,
  onOpenMultiAppImport,
  onOpenFileStudio,
  onRenameLoop,
  selectedSource = 'ALL',
  onSelectSource
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('COMPATIBILITY');

  // Sort loops
  const sortedLoops = [...loops].sort((a, b) => {
    if (sortBy === 'COMPATIBILITY') {
      const scoreA = calculateCompatibility(a, project).totalScore;
      const scoreB = calculateCompatibility(b, project).totalScore;
      return scoreB - scoreA;
    }
    if (sortBy === 'ENERGY') {
      return (b.dna?.energy ?? 5) - (a.dna?.energy ?? 5);
    }
    if (sortBy === 'BPM') {
      return a.bpm - b.bpm;
    }
    if (sortBy === 'FAMILY') {
      return a.familyName.localeCompare(b.familyName);
    }
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] overflow-hidden select-none">
      {/* Top Browser Bar */}
      <div className="h-11 px-4 border-b border-white/10 bg-[#0A0A0A] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            Banque de Loops Intelligente
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-emerald-400 font-semibold border border-white/10">
            {loops.length} loops
          </span>
        </div>

        {/* Sort & View Controls */}
        <div className="flex items-center gap-3">
          {onOpenMultiAppImport && (
            <button
              onClick={onOpenMultiAppImport}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
              title="Importer des loops depuis Splice, Apple Loops, FL Studio, Ableton..."
            >
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Import Multi-Apps</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 text-xs text-white/50">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span className="text-[11px] font-mono">Trier par :</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-white/5 border border-white/10 text-white text-xs rounded-md px-2 py-1 outline-none font-mono cursor-pointer focus:border-emerald-500/50"
            >
              <option value="COMPATIBILITY" className="bg-[#111] text-white">🎯 Score de Compatibilité</option>
              <option value="ENERGY" className="bg-[#111] text-white">⚡ Énergie Musicale</option>
              <option value="BPM" className="bg-[#111] text-white">⏱️ Tempo (BPM)</option>
              <option value="FAMILY" className="bg-[#111] text-white">📁 Famille Musicale</option>
              <option value="NAME" className="bg-[#111] text-white">🔤 Nom Alphabétique</option>
            </select>
          </div>

          <div className="flex items-center bg-white/5 p-0.5 rounded-lg border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded ${viewMode === 'grid' ? 'bg-emerald-500 text-black font-bold' : 'text-white/40 hover:text-white'}`}
              title="Grille"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded ${viewMode === 'list' ? 'bg-emerald-500 text-black font-bold' : 'text-white/40 hover:text-white'}`}
              title="Liste compacte"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Drag & Drop Hint Banner & Source Quick Filter Chips */}
      <div className="bg-white/[0.02] border-b border-white/5 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-white/50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            Glissez-déposez n'importe quelle loop sur les pistes DAW pour adapter automatiquement tempo & tonalité.
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onSelectSource && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-white/40">Source :</span>
              {['ALL', 'Splice', 'Apple Loops', 'FL Studio', 'Loopcloud', 'Ableton Live'].map((src) => (
                <button
                  key={src}
                  onClick={() => onSelectSource(src)}
                  className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
                    selectedSource === src
                      ? 'bg-emerald-500 text-black font-bold'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {src === 'ALL' ? 'Toutes' : src}
                </button>
              ))}
            </div>
          )}
          <span className="text-emerald-400 font-bold hidden xl:inline ml-2">
            Projet : {project.bpm} BPM • {project.key}{project.scale === 'minor' ? 'm' : ''}
          </span>
        </div>
      </div>

      {/* Loop Cards Grid / List Container */}
      <div className="flex-1 overflow-y-auto p-4">
        {sortedLoops.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-white/40">
            <Music className="w-12 h-12 text-white/20 mb-3" />
            <h3 className="text-sm font-bold text-white mb-1">Aucune loop ne correspond aux filtres</h3>
            <p className="text-xs max-w-sm mb-4 text-white/40">
              Essayez d'élargir le score de compatibilité ou réinitialisez les critères de recherche.
            </p>
            <button
              onClick={onResetFilters}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5'
                : 'flex flex-col gap-2'
            }
          >
            {sortedLoops.map((loop) => (
              <LoopCard
                key={loop.id}
                loop={loop}
                project={project}
                isPreviewing={previewLoop?.id === loop.id}
                onTogglePreview={onTogglePreview}
                onInspect={onInspect}
                onAddToProject={onAddToProject}
                onRename={onRenameLoop}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
