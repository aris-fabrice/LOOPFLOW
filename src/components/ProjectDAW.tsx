import React, { useState } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Lock, 
  Unlock, 
  RefreshCw, 
  Dna, 
  Trash2, 
  Plus, 
  Sparkles,
  Sliders,
  Layers,
  Activity,
  AlertCircle
} from 'lucide-react';
import { TrackSlot, LoopObject, ProjectContext, SectionType, LoopRoleType } from '../types/loop';
import { calculateCompatibility } from '../engine/compatibility';
import { audioEngine } from '../engine/audioEngine';

interface ProjectDAWProps {
  project: ProjectContext;
  onUpdateTrack: (trackId: string, updates: Partial<TrackSlot>) => void;
  onDropLoopOnTrack: (trackId: string, loop: LoopObject) => void;
  onClearTrack: (trackId: string) => void;
  onMutateTrack: (track: TrackSlot) => void;
  onReplaceTrack: (track: TrackSlot) => void;
  onSelectSection: (section: SectionType) => void;
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
}

const SECTIONS: SectionType[] = ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Outro'];

export const ProjectDAW: React.FC<ProjectDAWProps> = ({
  project,
  onUpdateTrack,
  onDropLoopOnTrack,
  onClearTrack,
  onMutateTrack,
  onReplaceTrack,
  onSelectSection,
  isPlaying,
  currentStep,
  totalSteps
}) => {
  const [dragOverTrackId, setDragOverTrackId] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent, trackId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (dragOverTrackId !== trackId) {
      setDragOverTrackId(trackId);
    }
  };

  const handleDragLeave = () => {
    setDragOverTrackId(null);
  };

  const handleDrop = (e: React.DragEvent, trackId: string) => {
    e.preventDefault();
    setDragOverTrackId(null);
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const loop: LoopObject = JSON.parse(data);
        onDropLoopOnTrack(trackId, loop);
      }
    } catch (err) {
      console.error('Failed to parse dropped loop payload', err);
    }
  };

  return (
    <div className="h-72 bg-[#0A0A0A] border-t border-white/10 flex flex-col shrink-0 select-none overflow-hidden">
      {/* Top DAW Bar: Section Selector & Arrangement Transport */}
      <div className="h-9 px-4 bg-[#0D0D0D] border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
        {/* Sections Tabs */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-mono text-white/40 font-bold mr-1 tracking-widest">
            Section :
          </span>
          {SECTIONS.map((sec) => (
            <button
              key={sec}
              onClick={() => onSelectSection(sec)}
              className={`px-2.5 py-0.5 rounded text-[11px] font-mono transition-all ${
                project.activeSection === sec
                  ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                  : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        {/* Global Progress Position Timeline */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 font-mono text-xs text-white/80">
            <span className="text-emerald-400 font-bold">
              BAR {Math.floor(currentStep / 16) + 1}
            </span>
            <span className="text-white/40">/ 4</span>
            <span className="text-white/40 font-mono text-[10px] ml-1">
              (STEP {(currentStep % 16) + 1}/16)
            </span>
          </div>

          {/* Mini Playhead Step Light Bar */}
          <div className="flex items-center gap-0.5 bg-black p-1 rounded border border-white/10">
            {Array.from({ length: 16 }).map((_, idx) => (
              <div
                key={idx}
                className={`w-1.5 h-3 rounded-xs transition-colors ${
                  isPlaying && (currentStep % 16) === idx
                    ? 'bg-emerald-400 shadow-sm shadow-emerald-400'
                    : idx % 4 === 0
                    ? 'bg-white/20'
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Track Grid Container */}
      <div className="flex-1 overflow-y-auto overflow-x-auto divide-y divide-white/5 bg-[#050505]">
        {project.tracks.map((track, trackIdx) => {
          const hasLoop = track.loop !== null;
          const comp = hasLoop ? calculateCompatibility(track.loop!, project) : null;
          const isDraggingOver = dragOverTrackId === track.id;

          return (
            <div
              key={track.id}
              onDragOver={(e) => handleDragOver(e, track.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, track.id)}
              className={`h-14 px-3 flex items-center gap-3 transition-colors ${
                isDraggingOver
                  ? 'bg-emerald-500/10 border-2 border-dashed border-emerald-400'
                  : track.isMuted
                  ? 'bg-[#080808] opacity-50'
                  : 'bg-[#0A0A0A] hover:bg-[#0E0E0E]'
              }`}
            >
              {/* Track ID & Role Info */}
              <div className="w-40 flex items-center gap-2 shrink-0 border-r border-white/10 pr-3">
                <div
                  className="w-2.5 h-8 rounded-full shrink-0"
                  style={{ backgroundColor: track.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate font-mono">
                      {track.name}
                    </span>
                    <span className="text-[9px] font-mono text-white/40 px-1 py-0.5 rounded bg-white/5 border border-white/5">
                      {track.role}
                    </span>
                  </div>
                  {hasLoop ? (
                    <span className="text-[10px] text-emerald-400 font-mono truncate block">
                      {track.loop!.name}
                    </span>
                  ) : (
                    <span className="text-[10px] text-white/30 font-mono italic block">
                      [Glissez loop ici]
                    </span>
                  )}
                </div>
              </div>

              {/* Mixer Controls (Mute, Solo, Volume, Pan, Lock) */}
              <div className="flex items-center gap-1.5 shrink-0 border-r border-white/10 pr-3">
                {/* Mute Button */}
                <button
                  onClick={() => onUpdateTrack(track.id, { isMuted: !track.isMuted })}
                  className={`w-6 h-6 rounded text-[10px] font-mono font-bold flex items-center justify-center transition-colors ${
                    track.isMuted
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-white/5 text-white/40 hover:text-white border border-white/5'
                  }`}
                  title="Mute"
                >
                  M
                </button>

                {/* Solo Button */}
                <button
                  onClick={() => onUpdateTrack(track.id, { isSolo: !track.isSolo })}
                  className={`w-6 h-6 rounded text-[10px] font-mono font-bold flex items-center justify-center transition-colors ${
                    track.isSolo
                      ? 'bg-amber-400 text-black shadow-sm font-bold'
                      : 'bg-white/5 text-white/40 hover:text-white border border-white/5'
                  }`}
                  title="Solo"
                >
                  S
                </button>

                {/* Volume Slider */}
                <div className="flex items-center gap-1 text-[10px] font-mono text-white/40 pl-1">
                  <Volume2 className="w-3 h-3 text-white/40" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={track.volume}
                    onChange={(e) => {
                      const vol = parseFloat(e.target.value);
                      onUpdateTrack(track.id, { volume: vol });
                    }}
                    className="w-14 h-1 accent-emerald-500 bg-white/10 rounded cursor-pointer"
                    title={`Volume: ${Math.round(track.volume * 100)}%`}
                  />
                </div>
              </div>

              {/* Main Waveform / Content Timeline Block */}
              <div className="flex-1 h-10 bg-black/60 rounded-lg border border-white/10 relative overflow-hidden flex items-center px-2">
                {hasLoop ? (
                  <>
                    {/* Live Playhead Line */}
                    {isPlaying && (
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-emerald-400 z-10 shadow-[0_0_8px_#34d399]"
                        style={{
                          left: `${((currentStep % 16) / 16) * 100}%`
                        }}
                      />
                    )}

                    {/* Waveform Slices */}
                    <div className="flex-1 h-7 flex items-center gap-0.5">
                      {track.loop!.audio.waveform.map((w, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-full transition-all ${
                            track.isMuted
                              ? 'bg-white/10'
                              : 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                          }`}
                          style={{ height: `${Math.max(20, w * 100)}%` }}
                        />
                      ))}
                    </div>

                    {/* Loop Metadata Badge inside block */}
                    <div className="absolute right-2 top-1.5 flex items-center gap-1.5 text-[9px] font-mono">
                      <span className="px-1.5 py-0.5 rounded bg-black/80 text-white/80 border border-white/5">
                        {track.loop!.bpm} BPM
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-black/80 text-white/80 border border-white/5">
                        {track.loop!.key}{track.loop!.scale === 'minor' ? 'm' : ''}
                      </span>
                      {comp && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {comp.totalScore}%
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="w-full flex items-center justify-center text-white/30 text-[11px] font-mono gap-1.5">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Déposez un sample {track.role} ici</span>
                  </div>
                )}
              </div>

              {/* Action Tools (Mutate, Replace, Lock, Clear) */}
              <div className="flex items-center gap-1 shrink-0 pl-1">
                {hasLoop && (
                  <>
                    {/* Mutate DNA */}
                    <button
                      onClick={() => onMutateTrack(track)}
                      className="p-1.5 rounded-md bg-white/5 hover:bg-emerald-500/20 text-white/60 hover:text-emerald-400 border border-white/10 transition-colors"
                      title="Mutate Loop (Garder l'énergie/groove, changer la mélodie)"
                    >
                      <Dna className="w-3.5 h-3.5" />
                    </button>

                    {/* Replace with Compatible alternative */}
                    <button
                      onClick={() => onReplaceTrack(track)}
                      className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
                      title="Remplacer par une alternative compatible"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>

                    {/* Lock Track */}
                    <button
                      onClick={() => onUpdateTrack(track.id, { isLocked: !track.isLocked })}
                      className={`p-1.5 rounded-md border transition-colors ${
                        track.isLocked
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-white/5 text-white/40 hover:text-white border-white/10'
                      }`}
                      title={track.isLocked ? 'Piste Verrouillée' : 'Verrouiller la piste'}
                    >
                      {track.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>

                    {/* Clear Track */}
                    <button
                      onClick={() => onClearTrack(track.id)}
                      className="p-1.5 rounded-md bg-white/5 hover:bg-rose-500/20 text-white/40 hover:text-rose-400 border border-white/10 transition-colors"
                      title="Effacer la piste"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
