import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  ProjectContext, 
  TrackSlot, 
  LoopObject, 
  DAWTarget, 
  SectionType, 
  MusicalKey, 
  MusicalScale,
  LoopLibrarySource
} from './types/loop';
import { INITIAL_LOOP_DATABASE } from './data/mockLoops';
import { CURATED_EXTERNAL_LOOPS } from './data/externalAppLibraries';
import { audioEngine } from './engine/audioEngine';
import { calculateCompatibility, calculateProjectFlowScore } from './engine/compatibility';
import { getMutations, getReplacementLoops } from './engine/recommendations';

import { Header } from './components/Header';
import { SidebarFilters, FilterState } from './components/SidebarFilters';
import { LoopBrowser } from './components/LoopBrowser';
import { ProjectDAW } from './components/ProjectDAW';
import { RecommendedPane } from './components/RecommendedPane';

// Modals
import { LoopInspectorModal } from './components/LoopInspectorModal';
import { BuildBeatModal } from './components/BuildBeatModal';
import { BuildSongModal } from './components/BuildSongModal';
import { DAWBridgeModal } from './components/DAWBridgeModal';
import { ImportLoopModal } from './components/ImportLoopModal';
import { AppLibraryImportModal } from './components/AppLibraryImportModal';
import { FlowScoreModal } from './components/FlowScoreModal';
import { FileManagerModal } from './components/FileManagerModal';

// Master Multi-App Database
const FULL_INITIAL_DATABASE: LoopObject[] = [
  ...INITIAL_LOOP_DATABASE,
  ...Object.values(CURATED_EXTERNAL_LOOPS).flat()
];

// Initial Project Definition (140 BPM, F# minor, Dark Trap)
const INITIAL_TRACKS: TrackSlot[] = [
  { id: 'trk-1', name: 'Melody Lead', role: 'Melody', loop: INITIAL_LOOP_DATABASE[0], volume: 0.85, pan: 0, isMuted: false, isSolo: false, isLocked: false, color: '#38bdf8' },
  { id: 'trk-2', name: 'Synth Chords', role: 'Chords', loop: INITIAL_LOOP_DATABASE[2], volume: 0.75, pan: -0.2, isMuted: false, isSolo: false, isLocked: false, color: '#818cf8' },
  { id: 'trk-3', name: 'Main Drums', role: 'Drums', loop: INITIAL_LOOP_DATABASE[3], volume: 0.9, pan: 0, isMuted: false, isSolo: false, isLocked: false, color: '#fb7185' },
  { id: 'trk-4', name: 'Hi-Hats Top', role: 'Hi-Hat', loop: INITIAL_LOOP_DATABASE[6], volume: 0.7, pan: 0.25, isMuted: false, isSolo: false, isLocked: false, color: '#f472b6' },
  { id: 'trk-5', name: 'Percussion', role: 'Percussion', loop: INITIAL_LOOP_DATABASE[7], volume: 0.65, pan: -0.35, isMuted: false, isSolo: false, isLocked: false, color: '#fbbf24' },
  { id: 'trk-6', name: 'Sub 808', role: '808', loop: INITIAL_LOOP_DATABASE[5], volume: 0.95, pan: 0, isMuted: false, isSolo: false, isLocked: false, color: '#a855f7' },
  { id: 'trk-7', name: 'Vocal Chops', role: 'Vocal Chop', loop: INITIAL_LOOP_DATABASE[8], volume: 0.7, pan: 0.15, isMuted: false, isSolo: false, isLocked: false, color: '#34d399' },
  { id: 'trk-8', name: 'FX Riser', role: 'Riser', loop: INITIAL_LOOP_DATABASE[9], volume: 0.6, pan: 0, isMuted: false, isSolo: false, isLocked: false, color: '#94a3b8' }
];

const INITIAL_PROJECT: ProjectContext = {
  id: 'proj-001',
  name: 'Nocturne in F#m (Trap 140)',
  bpm: 140,
  key: 'F#',
  scale: 'minor',
  timeSignature: '4/4',
  genre: 'Hip-Hop',
  subgenre: 'Dark Trap',
  mood: 'Dark',
  activeSection: 'Chorus',
  targetEnergy: 8,
  tracks: INITIAL_TRACKS
};

const INITIAL_FILTERS: FilterState = {
  search: '',
  selectedGenre: 'ALL',
  selectedSubgenre: 'ALL',
  selectedRole: 'ALL',
  selectedSource: 'ALL',
  minBpm: 60,
  maxBpm: 160,
  exactBpmOnly: false,
  harmonicKeyOnly: false,
  selectedMood: 'ALL',
  minEnergy: 1,
  minCompatibility: 0,
  selectedFamily: 'ALL'
};

export default function App() {
  // Global Database & Project State
  const [loops, setLoops] = useState<LoopObject[]>(FULL_INITIAL_DATABASE);
  const [project, setProject] = useState<ProjectContext>(INITIAL_PROJECT);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Playback & Clock State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [totalSteps, setTotalSteps] = useState<number>(64);
  const [previewLoop, setPreviewLoop] = useState<LoopObject | null>(null);

  // DAW Bridge Selection
  const [selectedDAW, setSelectedDAW] = useState<DAWTarget>('Logic Pro');

  // Modals
  const [inspectedLoop, setInspectedLoop] = useState<LoopObject | null>(null);
  const [isBuildBeatOpen, setIsBuildBeatOpen] = useState(false);
  const [isBuildSongOpen, setIsBuildSongOpen] = useState(false);
  const [isDAWBridgeOpen, setIsDAWBridgeOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isMultiAppImportOpen, setIsMultiAppImportOpen] = useState(false);
  const [isFlowScoreOpen, setIsFlowScoreOpen] = useState(false);
  const [isFileManagerOpen, setIsFileManagerOpen] = useState(false);
  const [fileManagerInitialTab, setFileManagerInitialTab] = useState<'record' | 'import' | 'manage'>('record');

  // Audio Engine Lifecycle
  useEffect(() => {
    audioEngine.setBpm(project.bpm);
    audioEngine.setTracks(project.tracks);

    audioEngine.onStepChange((step, total) => {
      setCurrentStep(step);
      setTotalSteps(total);
    });

    audioEngine.onPlayStateChange((playing) => {
      setIsPlaying(playing);
    });
  }, []);

  // Synchronize audio engine with project tracks and BPM changes
  useEffect(() => {
    audioEngine.setBpm(project.bpm);
    audioEngine.setTracks(project.tracks);
  }, [project]);

  // Handle Spacebar key for Play/Stop master transport
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.pause();
    } else {
      audioEngine.play();
    }
  }, [isPlaying]);

  const handleStop = useCallback(() => {
    audioEngine.stop();
    setPreviewLoop(null);
  }, []);

  const handleTogglePreview = (loop: LoopObject, soloOnly: boolean) => {
    if (previewLoop?.id === loop.id) {
      audioEngine.stopPreview();
      setPreviewLoop(null);
    } else {
      audioEngine.startPreview(loop, soloOnly);
      setPreviewLoop(loop);
    }
  };

  const handleUpdateProject = (updates: Partial<ProjectContext>) => {
    setProject((prev) => ({ ...prev, ...updates }));
  };

  const handleUpdateTrack = (trackId: string, updates: Partial<TrackSlot>) => {
    setProject((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, ...updates } : t))
    }));
  };

  const handleClearTrack = (trackId: string) => {
    handleUpdateTrack(trackId, { loop: null });
  };

  const handleDropLoopOnTrack = (trackId: string, loop: LoopObject) => {
    handleUpdateTrack(trackId, { loop });
  };

  const handleAddLoopToProject = (loop: LoopObject) => {
    // Find matching empty track or first compatible track
    const emptyTrack = project.tracks.find((t) => t.loop === null && t.role === loop.role);
    if (emptyTrack) {
      handleUpdateTrack(emptyTrack.id, { loop });
      return;
    }

    const anyEmpty = project.tracks.find((t) => t.loop === null);
    if (anyEmpty) {
      handleUpdateTrack(anyEmpty.id, { loop, role: loop.role, name: `${loop.role} (${loop.instrument})` });
      return;
    }

    // Replace first unlocked track with same role
    const sameRoleTrack = project.tracks.find((t) => !t.isLocked && t.role === loop.role);
    if (sameRoleTrack) {
      handleUpdateTrack(sameRoleTrack.id, { loop });
    }
  };

  // Mutate Track Slot (finds same energy/groove variant)
  const handleMutateTrack = (track: TrackSlot) => {
    if (!track.loop) return;
    const mutations = getMutations(loops, track.loop, project);
    if (mutations.length > 0) {
      const nextVariant = mutations[0];
      handleUpdateTrack(track.id, { loop: nextVariant });
    }
  };

  // Replace Track Slot with top alternative
  const handleReplaceTrack = (track: TrackSlot) => {
    if (!track.loop) return;
    const replacements = getReplacementLoops(loops, track.loop, project);
    if (replacements.length > 0) {
      handleUpdateTrack(track.id, { loop: replacements[0].loop });
    }
  };

  // One-Click Beat application
  const handleApplyOneClickBeat = (
    selectedLoops: Record<string, LoopObject>,
    newBpm: number,
    newKey: MusicalKey,
    newScale: MusicalScale,
    newGenre: string
  ) => {
    setProject((prev) => {
      const updatedTracks = prev.tracks.map((t) => {
        if (t.isLocked) return t;
        const matchingLoop = selectedLoops[t.role] || null;
        return {
          ...t,
          loop: matchingLoop
        };
      });

      return {
        ...prev,
        bpm: newBpm,
        key: newKey,
        scale: newScale,
        genre: newGenre as any,
        tracks: updatedTracks
      };
    });

    audioEngine.setBpm(newBpm);
  };

  // Import new custom loop (single)
  const handleImportNewLoop = (newLoop: LoopObject) => {
    setLoops((prev) => [newLoop, ...prev]);
    handleAddLoopToProject(newLoop);
  };

  // Import batch of loops from external app or JSON pack
  const handleImportBatchLoops = (newLoops: LoopObject[]) => {
    setLoops((prev) => {
      // Avoid duplicate IDs
      const existingIds = new Set(prev.map((l) => l.id));
      const deduplicated = newLoops.filter((l) => !existingIds.has(l.id));
      return [...deduplicated, ...prev];
    });
    if (newLoops.length > 0) {
      handleAddLoopToProject(newLoops[0]);
    }
  };

  // Rename an existing loop
  const handleRenameLoop = (loopId: string, newName: string) => {
    setLoops((prev) =>
      prev.map((l) => (l.id === loopId ? { ...l, name: newName } : l))
    );
    // Also update any track slot containing this loop
    setProject((prev) => ({
      ...prev,
      tracks: prev.tracks.map((trk) =>
        trk.loop && trk.loop.id === loopId
          ? { ...trk, loop: { ...trk.loop, name: newName } }
          : trk
      )
    }));
  };

  // Update complete metadata of a loop
  const handleUpdateLoop = (updatedLoop: LoopObject) => {
    setLoops((prev) =>
      prev.map((l) => (l.id === updatedLoop.id ? updatedLoop : l))
    );
    // Also update track slots if referenced
    setProject((prev) => ({
      ...prev,
      tracks: prev.tracks.map((trk) =>
        trk.loop && trk.loop.id === updatedLoop.id
          ? { ...trk, loop: updatedLoop }
          : trk
      )
    }));
  };

  // Delete loop from library
  const handleDeleteLoop = (loopId: string) => {
    setLoops((prev) => prev.filter((l) => l.id !== loopId));
    // Clear track if currently loaded
    setProject((prev) => ({
      ...prev,
      tracks: prev.tracks.map((trk) =>
        trk.loop && trk.loop.id === loopId ? { ...trk, loop: null } : trk
      )
    }));
  };

  // Duplicate loop to create variation
  const handleDuplicateLoop = (loopId: string) => {
    const loop = loops.find((l) => l.id === loopId);
    if (!loop) return;
    const duplicated: LoopObject = {
      ...loop,
      id: `LF-DUP-${Date.now().toString().slice(-5)}`,
      name: `${loop.name} (Copie)`,
      variation: 'Variation Copiée'
    };
    setLoops((prev) => [duplicated, ...prev]);
  };

  // Open File Studio modal at specific tab
  const handleOpenFileStudio = (tab: 'record' | 'import' | 'manage' = 'record') => {
    setFileManagerInitialTab(tab);
    setIsFileManagerOpen(true);
  };

  // Calculate project health flow score
  const flowScore = useMemo(() => calculateProjectFlowScore(project), [project]);

  // Filter loops
  const filteredLoops = useMemo(() => {
    return loops.filter((l) => {
      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchesName = (l.name || '').toLowerCase().includes(q);
        const matchesFamily = (l.familyName || '').toLowerCase().includes(q);
        const matchesTag = Array.isArray(l.tags) && l.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(q));
        const matchesSource = (l.source || '').toLowerCase().includes(q);
        const matchesPack = (l.sourcePack || '').toLowerCase().includes(q);
        if (!matchesName && !matchesFamily && !matchesTag && !matchesSource && !matchesPack) return false;
      }

      // App Library / Source Filter
      if (filters.selectedSource !== 'ALL' && l.source !== filters.selectedSource) return false;

      // Genre & Subgenre
      if (filters.selectedGenre !== 'ALL' && l.genre !== filters.selectedGenre) return false;
      if (filters.selectedSubgenre !== 'ALL' && l.subgenre !== filters.selectedSubgenre) return false;

      // Role
      if (filters.selectedRole !== 'ALL' && l.role !== filters.selectedRole) return false;

      // BPM Range
      if (filters.exactBpmOnly && l.bpm !== project.bpm) return false;
      if (l.bpm > filters.maxBpm || l.bpm < filters.minBpm) return false;

      // Mood
      if (filters.selectedMood !== 'ALL') {
        const moods = Array.isArray(l.dna?.mood) ? l.dna.mood : [];
        if (!moods.includes(filters.selectedMood)) return false;
      }

      // Family
      if (filters.selectedFamily !== 'ALL' && l.familyId !== filters.selectedFamily) return false;

      // Compatibility Score
      const comp = calculateCompatibility(l, project);
      if (comp.totalScore < filters.minCompatibility) return false;

      // Harmonic Key Match Only (Camelot score >= 17)
      if (filters.harmonicKeyOnly && comp.keyScore < 17) return false;

      return true;
    });
  }, [loops, filters, project]);

  // Unique families list
  const availableFamilies = useMemo(() => {
    const map = new Map<string, string>();
    loops.forEach((l) => map.set(l.familyId, l.familyName));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [loops]);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0c10] text-slate-100 font-sans overflow-hidden select-none">
      {/* 1. Master Header with Transport Bar & DAW Bridge */}
      <Header
        project={project}
        onUpdateProject={handleUpdateProject}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onStop={handleStop}
        selectedDAW={selectedDAW}
        onSelectDAW={setSelectedDAW}
        flowScore={flowScore}
        onOpenBuildBeat={() => setIsBuildBeatOpen(true)}
        onOpenBuildSong={() => setIsBuildSongOpen(true)}
        onOpenImport={() => handleOpenFileStudio('import')}
        onOpenMultiAppImport={() => setIsMultiAppImportOpen(true)}
        onOpenFileStudio={handleOpenFileStudio}
        onOpenDAWBridge={() => setIsDAWBridgeOpen(true)}
        onOpenFlowScore={() => setIsFlowScoreOpen(true)}
      />

      {/* 2. Main Studio Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Smart Sidebar Filters */}
        <SidebarFilters
          filters={filters}
          onUpdateFilters={(updates) => setFilters((prev) => ({ ...prev, ...updates }))}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
          availableFamilies={availableFamilies}
          totalLoopsCount={loops.length}
          filteredLoopsCount={filteredLoops.length}
          onOpenMultiAppImport={() => setIsMultiAppImportOpen(true)}
          onOpenFileStudio={handleOpenFileStudio}
        />

        {/* Center: Interactive Intelligent Loop Browser */}
        <LoopBrowser
          loops={filteredLoops}
          project={project}
          previewLoop={previewLoop}
          onTogglePreview={handleTogglePreview}
          onInspect={(loop) => setInspectedLoop(loop)}
          onAddToProject={handleAddLoopToProject}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
          onOpenMultiAppImport={() => setIsMultiAppImportOpen(true)}
          onOpenFileStudio={handleOpenFileStudio}
          onRenameLoop={handleRenameLoop}
          selectedSource={filters.selectedSource}
          onSelectSource={(src) => setFilters((prev) => ({ ...prev, selectedSource: src }))}
        />

        {/* Right: Live Contextual DNA Recommendations */}
        <RecommendedPane
          allLoops={loops}
          project={project}
          previewLoop={previewLoop}
          onTogglePreview={handleTogglePreview}
          onAddToProject={handleAddLoopToProject}
          onInspect={(loop) => setInspectedLoop(loop)}
        />
      </div>

      {/* 3. Bottom Multi-Track DAW Workspace */}
      <ProjectDAW
        project={project}
        onUpdateTrack={handleUpdateTrack}
        onDropLoopOnTrack={handleDropLoopOnTrack}
        onClearTrack={handleClearTrack}
        onMutateTrack={handleMutateTrack}
        onReplaceTrack={handleReplaceTrack}
        onSelectSection={(section) => handleUpdateProject({ activeSection: section })}
        isPlaying={isPlaying}
        currentStep={currentStep}
        totalSteps={totalSteps}
      />

      {/* Modals */}
      {inspectedLoop && (
        <LoopInspectorModal
          loop={inspectedLoop}
          project={project}
          allLoops={loops}
          isPreviewing={previewLoop?.id === inspectedLoop.id}
          onTogglePreview={handleTogglePreview}
          onSelectLoop={(l) => setInspectedLoop(l)}
          onAddToProject={handleAddLoopToProject}
          onClose={() => setInspectedLoop(null)}
          onRename={handleRenameLoop}
          onUpdateLoop={handleUpdateLoop}
        />
      )}

      {/* 🎙️ Central File Studio: Record Mic, Import, Rename, Organize */}
      {isFileManagerOpen && (
        <FileManagerModal
          initialTab={fileManagerInitialTab}
          loops={loops}
          project={project}
          previewLoop={previewLoop}
          onTogglePreview={handleTogglePreview}
          onImportLoop={handleImportNewLoop}
          onImportBatch={handleImportBatchLoops}
          onRenameLoop={handleRenameLoop}
          onUpdateLoop={handleUpdateLoop}
          onDeleteLoop={handleDeleteLoop}
          onDuplicateLoop={handleDuplicateLoop}
          onAddToProject={handleAddLoopToProject}
          onClose={() => setIsFileManagerOpen(false)}
        />
      )}

      {isBuildBeatOpen && (
        <BuildBeatModal
          allLoops={loops}
          project={project}
          onApplyBeat={handleApplyOneClickBeat}
          onClose={() => setIsBuildBeatOpen(false)}
        />
      )}

      {isBuildSongOpen && (
        <BuildSongModal
          project={project}
          allLoops={loops}
          onClose={() => setIsBuildSongOpen(false)}
          onExportDAW={() => setIsDAWBridgeOpen(true)}
        />
      )}

      {isDAWBridgeOpen && (
        <DAWBridgeModal
          project={project}
          selectedDAW={selectedDAW}
          onSelectDAW={setSelectedDAW}
          onClose={() => setIsDAWBridgeOpen(false)}
        />
      )}

      {isImportOpen && (
        <ImportLoopModal
          onImportLoop={handleImportNewLoop}
          onClose={() => setIsImportOpen(false)}
        />
      )}

      {isMultiAppImportOpen && (
        <AppLibraryImportModal
          onImportLoop={handleImportNewLoop}
          onImportBatch={handleImportBatchLoops}
          onClose={() => setIsMultiAppImportOpen(false)}
        />
      )}

      {isFlowScoreOpen && (
        <FlowScoreModal
          flowScore={flowScore}
          project={project}
          onClose={() => setIsFlowScoreOpen(false)}
        />
      )}
    </div>
  );
}
