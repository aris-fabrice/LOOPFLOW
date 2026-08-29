import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  Repeat, 
  Sparkles, 
  Layers, 
  Upload, 
  Download, 
  Sliders, 
  Radio, 
  Music2, 
  Activity,
  ChevronDown,
  FolderSync,
  Mic,
  Edit3
} from 'lucide-react';
import { ProjectContext, MusicalKey, MusicalScale, DAWTarget, FlowScoreMetrics } from '../types/loop';
import { audioEngine } from '../engine/audioEngine';

interface HeaderProps {
  project: ProjectContext;
  onUpdateProject: (updates: Partial<ProjectContext>) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  selectedDAW: DAWTarget;
  onSelectDAW: (daw: DAWTarget) => void;
  flowScore: FlowScoreMetrics;
  onOpenBuildBeat: () => void;
  onOpenBuildSong: () => void;
  onOpenImport: () => void;
  onOpenMultiAppImport: () => void;
  onOpenFileStudio: (tab?: 'record' | 'import' | 'manage') => void;
  onOpenDAWBridge: () => void;
  onOpenFlowScore: () => void;
}

const KEYS: MusicalKey[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const DAWS: DAWTarget[] = [
  'Logic Pro',
  'FL Studio',
  'Ableton Live',
  'Cubase',
  'Studio One',
  'Pro Tools',
  'Standalone (Direct WAV)'
];

export const Header: React.FC<HeaderProps> = ({
  project,
  onUpdateProject,
  isPlaying,
  onTogglePlay,
  onStop,
  selectedDAW,
  onSelectDAW,
  flowScore,
  onOpenBuildBeat,
  onOpenBuildSong,
  onOpenImport,
  onOpenMultiAppImport,
  onOpenFileStudio,
  onOpenDAWBridge,
  onOpenFlowScore
}) => {
  const [isEditingBpm, setIsEditingBpm] = useState(false);
  const [bpmInput, setBpmInput] = useState(project.bpm.toString());
  const [isDawDropdownOpen, setIsDawDropdownOpen] = useState(false);

  useEffect(() => {
    setBpmInput(project.bpm.toString());
  }, [project.bpm]);

  const handleBpmSubmit = () => {
    setIsEditingBpm(false);
    const num = parseInt(bpmInput, 10);
    if (!isNaN(num) && num >= 40 && num <= 220) {
      onUpdateProject({ bpm: num });
      audioEngine.setBpm(num);
    } else {
      setBpmInput(project.bpm.toString());
    }
  };

  return (
    <header className="h-14 bg-[#0A0A0A] border-b border-white/10 px-5 flex items-center justify-between gap-4 select-none shrink-0 z-30">
      {/* Brand & Project Identity */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center gap-2">
          <div className="text-lg font-bold tracking-tighter text-white">
            LOOP<span className="text-emerald-500">FLOW</span>
          </div>
          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            PRO
          </span>
        </div>

        <div className="h-4 w-px bg-white/20" />

        {/* Connected DAW Status */}
        <div 
          onClick={onOpenDAWBridge}
          className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-emerald-500 cursor-pointer hover:text-emerald-400 transition-colors"
          title="Cliquez pour ouvrir le DAW Bridge"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] font-semibold">{selectedDAW} Connected</span>
        </div>
      </div>

      {/* Center: Master DAW Transport & Musical Clock (Bento metrics) */}
      <div className="flex items-center gap-4 bg-white/5 px-3.5 py-1.5 rounded-lg border border-white/10">
        {/* Playback Controls */}
        <div className="flex items-center gap-1.5 border-r border-white/10 pr-3">
          <button
            id="transport-play-btn"
            onClick={onTogglePlay}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-all ${
              isPlaying
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                : 'bg-white/5 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
            }`}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
          </button>
          <button
            id="transport-stop-btn"
            onClick={onStop}
            className="w-8 h-8 rounded-md bg-white/5 hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center border border-white/10 transition-colors"
            title="Stop & Reset"
          >
            <Square className="w-3 h-3 fill-current" />
          </button>
          <button
            id="transport-loop-btn"
            className="w-8 h-8 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center"
            title="Loop 4 Bars Active"
          >
            <Repeat className="w-3 h-3" />
          </button>
        </div>

        {/* Master Clock & Key Controls in Bento micro-columns */}
        <div className="flex items-center gap-5 text-[11px] font-mono">
          {/* Key */}
          <div className="flex flex-col items-start">
            <span className="text-white/40 uppercase text-[9px] tracking-wider">Project Key</span>
            <div className="flex items-center gap-0.5 text-white text-xs font-semibold">
              <select
                value={project.key}
                onChange={(e) => onUpdateProject({ key: e.target.value as MusicalKey })}
                className="bg-transparent text-white font-mono text-xs font-bold outline-none cursor-pointer hover:text-emerald-400"
              >
                {KEYS.map((k) => (
                  <option key={k} value={k} className="bg-[#111] text-white">
                    {k}
                  </option>
                ))}
              </select>
              <select
                value={project.scale}
                onChange={(e) => onUpdateProject({ scale: e.target.value as MusicalScale })}
                className="bg-transparent text-white/60 font-mono text-xs outline-none cursor-pointer hover:text-white"
              >
                <option value="minor" className="bg-[#111] text-white">Minor</option>
                <option value="major" className="bg-[#111] text-white">Major</option>
              </select>
            </div>
          </div>

          {/* Tempo */}
          <div className="flex flex-col items-start border-l border-white/10 pl-4">
            <span className="text-white/40 uppercase text-[9px] tracking-wider">Tempo</span>
            {isEditingBpm ? (
              <input
                type="number"
                value={bpmInput}
                autoFocus
                onChange={(e) => setBpmInput(e.target.value)}
                onBlur={handleBpmSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleBpmSubmit()}
                className="w-14 bg-black text-emerald-400 font-mono text-xs px-1 py-0.5 rounded border border-emerald-500 outline-none text-center"
              />
            ) : (
              <button
                onClick={() => setIsEditingBpm(true)}
                className="flex items-baseline gap-1 text-white hover:text-emerald-400 font-mono text-xs font-bold tracking-tight"
              >
                <span>{project.bpm}.00</span>
                <span className="text-[9px] text-white/40 font-normal">BPM</span>
              </button>
            )}
          </div>

          {/* Flow Score / Energy */}
          <div className="flex flex-col items-start border-l border-white/10 pl-4">
            <span className="text-white/40 uppercase text-[9px] tracking-wider">Flow Score</span>
            <button
              onClick={onOpenFlowScore}
              className="text-emerald-400 text-xs font-bold font-mono hover:underline flex items-center gap-1"
              title="Ouvrir le Flow Score"
            >
              <span>{flowScore.overallFlowScore}%</span>
              <span className="text-[9px] px-1 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                Sync
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Bento Action Buttons */}
      <div className="flex items-center gap-2">
        {/* ⚡ One-Click Beat Generator */}
        <button
          id="btn-build-beat"
          onClick={onOpenBuildBeat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-bold uppercase tracking-wider hover:bg-emerald-400 transition-colors shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-black" />
          <span>⚡ One-Click Beat</span>
        </button>

        {/* 🎼 Song Arrangement */}
        <button
          id="btn-build-song"
          onClick={onOpenBuildSong}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/90 hover:text-white hover:border-white/20 text-xs font-semibold uppercase tracking-wider transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>Arrangement</span>
        </button>

        {/* 🎙️ Enregistrer Audio (Micro) & Gestionnaire Fichiers */}
        <button
          id="btn-open-file-studio"
          onClick={() => onOpenFileStudio('record')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-mono font-bold transition-all shadow-sm"
          title="Enregistrer vos voix/instruments au micro, importer des fichiers audio et renommer vos loops"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Enregistrer / Fichiers</span>
        </button>

        {/* 📦 Multi-App Loops Library Hub */}
        <button
          id="btn-multi-app-import"
          onClick={onOpenMultiAppImport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-500/50 text-white hover:text-emerald-400 text-xs font-mono font-semibold transition-colors"
          title="Importateur de banques de loops multi-applications (Splice, Apple Loops, FL Studio, Ableton, Arcade, NI...)"
        >
          <FolderSync className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Banques Multi-Apps</span>
        </button>

        {/* Import Audio */}
        <button
          id="btn-import-loop"
          onClick={onOpenImport}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
          title="Analyser & Importer un fichier audio unique (WAV, MP3, AIFF)"
        >
          <Upload className="w-3.5 h-3.5" />
        </button>

        {/* DAW Selector Dropdown */}
        <div className="relative">
          <button
            id="btn-daw-bridge-selector"
            onClick={() => setIsDawDropdownOpen(!isDawDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-500/40 text-xs text-white font-mono transition-colors"
          >
            <Radio className="w-3 h-3 text-emerald-400" />
            <span className="text-[11px] text-white/90">{selectedDAW}</span>
            <ChevronDown className="w-3 h-3 text-white/40" />
          </button>

          {isDawDropdownOpen && (
            <div className="absolute right-0 mt-1 w-52 bg-[#0E0E0E] border border-white/10 rounded-xl shadow-2xl py-1.5 z-50">
              <div className="px-3 py-1 text-[9px] uppercase font-mono tracking-widest text-white/40 border-b border-white/10">
                DAW Target Export
              </div>
              {DAWS.map((daw) => (
                <button
                  key={daw}
                  onClick={() => {
                    onSelectDAW(daw);
                    setIsDawDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-white/5 transition-colors ${
                    selectedDAW === daw ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-white/70'
                  }`}
                >
                  <span>{daw}</span>
                  {selectedDAW === daw && <span className="text-[9px] text-emerald-400 font-mono">Active</span>}
                </button>
              ))}
              <div className="border-t border-white/10 mt-1 pt-1 px-2">
                <button
                  onClick={() => {
                    setIsDawDropdownOpen(false);
                    onOpenDAWBridge();
                  }}
                  className="w-full text-center text-xs py-1.5 text-emerald-400 hover:text-emerald-300 font-semibold"
                >
                  Exporter Stems & Bridge
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
