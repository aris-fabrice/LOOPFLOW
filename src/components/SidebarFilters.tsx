import React from 'react';
import { 
  Filter, 
  Search, 
  Music, 
  Disc, 
  Zap, 
  SlidersHorizontal, 
  Flame, 
  Sparkles,
  Layers,
  X,
  Mic,
  Upload,
  Edit3
} from 'lucide-react';
import { 
  GenreType, 
  SubgenreType, 
  LoopRoleType, 
  MusicalKey, 
  MoodType, 
  CompatibilityTier,
  LoopLibrarySource
} from '../types/loop';

export interface FilterState {
  search: string;
  selectedGenre: GenreType | 'ALL';
  selectedSubgenre: SubgenreType | 'ALL';
  selectedRole: LoopRoleType | 'ALL';
  selectedSource: LoopLibrarySource | 'ALL';
  minBpm: number;
  maxBpm: number;
  exactBpmOnly: boolean;
  harmonicKeyOnly: boolean;
  selectedMood: MoodType | 'ALL';
  minEnergy: number;
  minCompatibility: number; // 0, 70, 80, 90
  selectedFamily: string | 'ALL';
}

interface SidebarFiltersProps {
  filters: FilterState;
  onUpdateFilters: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  availableFamilies: { id: string; name: string }[];
  totalLoopsCount: number;
  filteredLoopsCount: number;
  onOpenMultiAppImport?: () => void;
  onOpenFileStudio?: (tab?: 'record' | 'import' | 'manage') => void;
}

const SOURCES: { id: LoopLibrarySource | 'ALL'; label: string; icon: string }[] = [
  { id: 'ALL', label: 'Toutes les sources', icon: '⚡' },
  { id: 'Splice', label: 'Splice Sounds', icon: '🎵' },
  { id: 'Apple Loops', label: 'Apple Loops (Logic)', icon: '🍎' },
  { id: 'FL Studio', label: 'FL Studio', icon: '🍊' },
  { id: 'Loopcloud', label: 'Loopcloud', icon: '🌀' },
  { id: 'Ableton Live', label: 'Ableton Live', icon: '🎛️' },
  { id: 'Arcade (Output)', label: 'Arcade (Output)', icon: '🎹' },
  { id: 'Native Instruments', label: 'Native Instruments', icon: '📻' },
  { id: 'Cymatics', label: 'Cymatics', icon: '🐉' },
  { id: 'Custom Import', label: 'Imports Locaux', icon: '📂' },
  { id: 'LoopFlow Core', label: 'LoopFlow Studio', icon: '💎' }
];

const GENRES: (GenreType | 'ALL')[] = ['ALL', 'Hip-Hop', 'Afro', 'R&B', 'Electronic'];

const ROLES: (LoopRoleType | 'ALL')[] = [
  'ALL',
  'Melody',
  'Chords',
  'Drums',
  '808',
  'Sub Bass',
  'Hi-Hat',
  'Percussion',
  'Vocal Chop',
  'Riser',
  'Texture'
];

const MOODS: (MoodType | 'ALL')[] = [
  'ALL',
  'Dark',
  'Mysterious',
  'Aggressive',
  'Tense',
  'Warm',
  'Chill',
  'Joyful',
  'Nostalgic',
  'Cinematic'
];

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  filters,
  onUpdateFilters,
  onResetFilters,
  availableFamilies,
  totalLoopsCount,
  filteredLoopsCount,
  onOpenMultiAppImport,
  onOpenFileStudio
}) => {
  return (
    <aside className="w-64 bg-[#0A0A0A] border-r border-white/10 flex flex-col h-full overflow-y-auto shrink-0 select-none text-white/80 text-xs">
      {/* Header & Reset */}
      <div className="p-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-white">
          <Filter className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">Filtres Intelligents</span>
        </div>
        <button
          onClick={onResetFilters}
          className="text-[10px] text-white/40 hover:text-emerald-400 font-mono flex items-center gap-1 transition-colors"
          title="Réinitialiser tous les filtres"
        >
          <X className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Quick Studio Actions: Enregistrer, Importer, Renommer */}
      {onOpenFileStudio && (
        <div className="p-2.5 border-b border-white/5 bg-[#0E0E0E]">
          <span className="text-[9px] uppercase font-mono tracking-widest text-white/40 font-bold block mb-1.5 px-1">
            Studio Fichiers & Prises
          </span>
          <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <button
              onClick={() => onOpenFileStudio('record')}
              className="px-1.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold flex flex-col items-center justify-center gap-1 transition-colors"
              title="Enregistrer du son ou la voix au micro"
            >
              <Mic className="w-3.5 h-3.5 text-rose-400" />
              <span>Micro</span>
            </button>

            <button
              onClick={() => onOpenFileStudio('import')}
              className="px-1.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold flex flex-col items-center justify-center gap-1 transition-colors"
              title="Importer des fichiers audio"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Importer</span>
            </button>

            <button
              onClick={() => onOpenFileStudio('manage')}
              className="px-1.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-bold flex flex-col items-center justify-center gap-1 transition-colors"
              title="Renommer et organiser les fichiers"
            >
              <Edit3 className="w-3.5 h-3.5 text-sky-400" />
              <span>Renommer</span>
            </button>
          </div>
        </div>
      )}

      {/* Search Field */}
      <div className="p-3 border-b border-white/5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onUpdateFilters({ search: e.target.value })}
            placeholder="Rechercher loop, clé, tag..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-white/40 outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Multi-App Library Origin Filter */}
      <div className="p-3 border-b border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest">
            Bibliothèques d'Apps
          </span>
          {onOpenMultiAppImport && (
            <button
              onClick={onOpenMultiAppImport}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-0.5"
              title="Ouvrir l'importateur multi-applications"
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>+ Importer</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          {SOURCES.map((s) => (
            <button
              key={s.id}
              onClick={() => onUpdateFilters({ selectedSource: s.id })}
              className={`w-full px-2.5 py-1.5 rounded-lg text-left text-[11px] font-mono flex items-center justify-between transition-colors ${
                filters.selectedSource === s.id
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span>{s.icon}</span>
                <span className="truncate">{s.label}</span>
              </div>
              {filters.selectedSource === s.id && (
                <span className="text-[9px] text-emerald-400 font-bold">Actif</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Compatibility Filter Tier */}
      <div className="p-3 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block mb-2">
          Score de Compatibilité DNA
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onUpdateFilters({ minCompatibility: 0 })}
            className={`py-1.5 px-2 rounded font-mono text-[11px] text-center border transition-all ${
              filters.minCompatibility === 0
                ? 'bg-white/15 text-white border-white/30 font-bold'
                : 'bg-white/5 text-white/50 border-white/5 hover:border-white/20'
            }`}
          >
            Toutes
          </button>
          <button
            onClick={() => onUpdateFilters({ minCompatibility: 90 })}
            className={`py-1.5 px-2 rounded font-mono text-[11px] text-center border flex items-center justify-center gap-1 transition-all ${
              filters.minCompatibility === 90
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 font-bold'
                : 'bg-white/5 text-emerald-400/70 border-white/5 hover:border-emerald-500/30'
            }`}
          >
            <span>🟢 90%+</span>
            <span className="text-[9px] opacity-70">Perfect</span>
          </button>
          <button
            onClick={() => onUpdateFilters({ minCompatibility: 80 })}
            className={`py-1.5 px-2 rounded font-mono text-[11px] text-center border flex items-center justify-center gap-1 transition-all ${
              filters.minCompatibility === 80
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 font-bold'
                : 'bg-white/5 text-emerald-400/60 border-white/5 hover:border-emerald-500/30'
            }`}
          >
            <span>🟢 80%+</span>
            <span className="text-[9px] opacity-70">Strong</span>
          </button>
          <button
            onClick={() => onUpdateFilters({ minCompatibility: 70 })}
            className={`py-1.5 px-2 rounded font-mono text-[11px] text-center border flex items-center justify-center gap-1 transition-all ${
              filters.minCompatibility === 70
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 font-bold'
                : 'bg-white/5 text-white/60 border-white/5 hover:border-white/20'
            }`}
          >
            <span>🟡 70%+</span>
            <span className="text-[9px] opacity-70">Good</span>
          </button>
        </div>
      </div>

      {/* Genre Filter */}
      <div className="p-3 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block mb-2">
          Genre Musical
        </span>
        <div className="flex flex-wrap gap-1">
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => onUpdateFilters({ selectedGenre: g, selectedSubgenre: 'ALL' })}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                filters.selectedGenre === g
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {g === 'ALL' ? 'Tous' : g}
            </button>
          ))}
        </div>
      </div>

      {/* Musical Role Filter */}
      <div className="p-3 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block mb-2">
          Rôle dans la production
        </span>
        <div className="grid grid-cols-2 gap-1">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => onUpdateFilters({ selectedRole: r })}
              className={`px-2 py-1.5 rounded text-left text-[11px] truncate transition-colors ${
                filters.selectedRole === r
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-transparent'
              }`}
            >
              {r === 'ALL' ? '✦ Tous Rôles' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Harmonic & BPM Sync Match */}
      <div className="p-3 border-b border-white/5 space-y-2.5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block">
          Harmonie & Synchronisation
        </span>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.harmonicKeyOnly}
            onChange={(e) => onUpdateFilters({ harmonicKeyOnly: e.target.checked })}
            className="rounded bg-white/10 border-white/20 text-emerald-500 focus:ring-0"
          />
          <span className="text-xs text-white/90">Harmonie Compatible Uniquement</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.exactBpmOnly}
            onChange={(e) => onUpdateFilters({ exactBpmOnly: e.target.checked })}
            className="rounded bg-white/10 border-white/20 text-emerald-500 focus:ring-0"
          />
          <span className="text-xs text-white/90">BPM Natif Projet Uniquement</span>
        </label>

        <div className="pt-1">
          <div className="flex justify-between text-[10px] font-mono text-white/50 mb-1">
            <span>Tempo : {filters.minBpm} - {filters.maxBpm} BPM</span>
          </div>
          <input
            type="range"
            min="60"
            max="180"
            value={filters.maxBpm}
            onChange={(e) => onUpdateFilters({ maxBpm: parseInt(e.target.value, 10) })}
            className="w-full accent-emerald-500 h-1 bg-white/10 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* Mood Selector */}
      <div className="p-3 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block mb-2">
          Mood & Atmosphère
        </span>
        <select
          value={filters.selectedMood}
          onChange={(e) => onUpdateFilters({ selectedMood: e.target.value as MoodType | 'ALL' })}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500/50"
        >
          {MOODS.map((m) => (
            <option key={m} value={m} className="bg-[#111] text-white">
              {m === 'ALL' ? 'Tous les moods' : m}
            </option>
          ))}
        </select>
      </div>

      {/* Loop Families */}
      <div className="p-3 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-white/40 font-bold tracking-widest block mb-2">
          Famille de Loops
        </span>
        <select
          value={filters.selectedFamily}
          onChange={(e) => onUpdateFilters({ selectedFamily: e.target.value })}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500/50"
        >
          <option value="ALL" className="bg-[#111] text-white">Toutes les familles</option>
          {availableFamilies.map((fam) => (
            <option key={fam.id} value={fam.id} className="bg-[#111] text-white">
              {fam.name}
            </option>
          ))}
        </select>
      </div>

      {/* Footer stats */}
      <div className="p-3 mt-auto bg-[#070707] border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-white/50">
        <span>Résultats</span>
        <span className="text-emerald-400 font-bold">{filteredLoopsCount} / {totalLoopsCount}</span>
      </div>
    </aside>
  );
};
