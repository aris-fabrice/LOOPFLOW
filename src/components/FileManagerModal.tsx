import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Mic, 
  Square, 
  Play, 
  Pause, 
  Upload, 
  Edit3, 
  Trash2, 
  Copy, 
  Download, 
  Plus, 
  Check, 
  Volume2, 
  VolumeX, 
  FolderPlus, 
  Sparkles, 
  FileAudio, 
  Dna, 
  Search, 
  RotateCcw,
  Sliders,
  Layers,
  Radio,
  Clock,
  Music2,
  Tag
} from 'lucide-react';
import { 
  LoopObject, 
  GenreType, 
  MusicalKey, 
  MusicalScale, 
  LoopRoleType, 
  ProjectContext,
  LoopLibrarySource
} from '../types/loop';
import { audioEngine } from '../engine/audioEngine';
import { createWavBlob, downloadWavFile } from '../utils/audioExporter';

interface FileManagerModalProps {
  initialTab?: 'record' | 'import' | 'manage';
  loops: LoopObject[];
  project: ProjectContext;
  onImportLoop: (loop: LoopObject) => void;
  onImportBatch: (loops: LoopObject[]) => void;
  onRenameLoop: (loopId: string, newName: string) => void;
  onUpdateLoop: (updatedLoop: LoopObject) => void;
  onDeleteLoop: (loopId: string) => void;
  onDuplicateLoop: (loopId: string) => void;
  onAddToProject: (loop: LoopObject) => void;
  onClose: () => void;
}

export const FileManagerModal: React.FC<FileManagerModalProps> = ({
  initialTab = 'record',
  loops,
  project,
  onImportLoop,
  onImportBatch,
  onRenameLoop,
  onUpdateLoop,
  onDeleteLoop,
  onDuplicateLoop,
  onAddToProject,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'record' | 'import' | 'manage'>(initialTab);

  // ----------------------------------------------------
  // 1. RECORDING STATE (Microphone & Live Capture)
  // ----------------------------------------------------
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [recordingDurationBars, setRecordingDurationBars] = useState<number>(4); // 1, 2, 4, 8 or 0 = free
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedWaveform, setRecordedWaveform] = useState<number[]>([]);
  const [recordedRawSamples, setRecordedRawSamples] = useState<Float32Array | null>(null);
  const [isPlayingRecorded, setIsPlayingRecorded] = useState(false);
  const [metronomeEnabled, setMetronomeEnabled] = useState(true);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [recordingTimeSec, setRecordingTimeSec] = useState<number>(0);

  // Form for saving recorded loop
  const [recName, setRecName] = useState('Prise Vocale #1');
  const [recRole, setRecRole] = useState<LoopRoleType>('Vocal Hook');
  const [recGenre, setRecGenre] = useState<GenreType>(project.genre);
  const [recSubgenre, setRecSubgenre] = useState(project.subgenre);
  const [recKey, setRecKey] = useState<MusicalKey>(project.key);
  const [recScale, setRecScale] = useState<MusicalScale>(project.scale);
  const [recTags, setRecTags] = useState('vocal, live, micro, custom');

  // Mic Web Audio References
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recordedAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const recordingTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // ----------------------------------------------------
  // 2. BATCH IMPORT STATE
  // ----------------------------------------------------
  interface QueueItem {
    id: string;
    file: File;
    name: string;
    bpm: number;
    key: MusicalKey;
    scale: MusicalScale;
    role: LoopRoleType;
    genre: GenreType;
    source: LoopLibrarySource;
    waveform: number[];
  }

  const [importQueue, setImportQueue] = useState<QueueItem[]>([]);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // ----------------------------------------------------
  // 3. FILE MANAGER & RENAME STATE
  // ----------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('ALL');
  const [editingLoopId, setEditingLoopId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  
  // Full Edit Modal State
  const [editingFullLoop, setEditingFullLoop] = useState<LoopObject | null>(null);
  const [playingLoopId, setPlayingLoopId] = useState<string | null>(null);

  // Clean up recorded audio url when unmounting
  useEffect(() => {
    return () => {
      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, [recordedAudioUrl]);

  // Handle live canvas waveform for microphone monitor
  useEffect(() => {
    if (!isRecording && !countdown) return;

    const canvas = canvasRef.current;
    if (!canvas || !analyserRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // calculate volume level (0 to 100)
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const avg = sum / bufferLength;
      setMicVolume(Math.round((avg / 255) * 100));

      ctx.fillStyle = '#0E0E0E';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = isRecording ? '#10b981' : '#38bdf8';
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };

    draw();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRecording, countdown]);

  // ----------------------------------------------------
  // RECORDING ACTIONS
  // ----------------------------------------------------
  const startRecordingWithCountdown = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Init Web Audio
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Countdown 3, 2, 1
      setCountdown(3);
      let count = 3;
      const countInterval = window.setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
          if (metronomeEnabled) playClickSound(880);
        } else {
          clearInterval(countInterval);
          setCountdown(null);
          if (metronomeEnabled) playClickSound(1760);
          actuallyStartRecording(stream, ctx);
        }
      }, 600);
    } catch (err) {
      console.error('Erreur accès microphone:', err);
      alert('Impossible d\'accéder au microphone. Veuillez autoriser l\'accès dans les paramètres du navigateur.');
    }
  };

  const playClickSound = (freq: number) => {
    try {
      const ctx = audioContextRef.current || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // ignore
    }
  };

  const actuallyStartRecording = (stream: MediaStream, ctx: AudioContext) => {
    audioChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      setRecordedAudioBlob(blob);
      const url = URL.createObjectURL(blob);
      setRecordedAudioUrl(url);

      // Extract raw audio buffer to generate real waveform
      try {
        const arrayBuffer = await blob.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);
        setRecordedRawSamples(channelData);

        // Generate 40 normalized bars for loop display
        const blockSize = Math.floor(channelData.length / 40);
        const waveform: number[] = [];
        for (let i = 0; i < 40; i++) {
          let sum = 0;
          for (let j = 0; j < blockSize; j++) {
            sum += Math.abs(channelData[i * blockSize + j] || 0);
          }
          waveform.push(Math.min(1, Math.max(0.15, (sum / blockSize) * 4)));
        }
        setRecordedWaveform(waveform);
      } catch {
        // Fallback synthetic waveform
        setRecordedWaveform(Array.from({ length: 40 }, () => Math.random() * 0.7 + 0.2));
      }

      // Stop mic tracks
      stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorder.start();
    setIsRecording(true);
    setRecordingTimeSec(0);

    // Auto-stop if fixed bars
    if (recordingDurationBars > 0) {
      const secondsPerBeat = 60 / project.bpm;
      const totalSeconds = secondsPerBeat * 4 * recordingDurationBars;
      
      let elapsed = 0;
      recordingTimerRef.current = window.setInterval(() => {
        elapsed += 0.1;
        setRecordingTimeSec(Math.round(elapsed * 10) / 10);
        if (elapsed >= totalSeconds) {
          stopRecording();
        }
      }, 100);
    } else {
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingTimeSec((prev) => Math.round((prev + 0.1) * 10) / 10);
      }, 100);
    }
  };

  const stopRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handlePlayRecorded = () => {
    if (!recordedAudioUrl) return;
    if (!recordedAudioElementRef.current) {
      recordedAudioElementRef.current = new Audio(recordedAudioUrl);
      recordedAudioElementRef.current.onended = () => setIsPlayingRecorded(false);
    }

    if (isPlayingRecorded) {
      recordedAudioElementRef.current.pause();
      setIsPlayingRecorded(false);
    } else {
      recordedAudioElementRef.current.currentTime = 0;
      recordedAudioElementRef.current.play();
      setIsPlayingRecorded(true);
    }
  };

  const handleSaveRecordedLoop = (addToDAW: boolean = false) => {
    const bars = recordingDurationBars > 0 ? recordingDurationBars : 4;
    const newLoop: LoopObject = {
      id: `REC-${Date.now().toString().slice(-5)}`,
      name: recName.trim() || 'Prise Enregistrée',
      genre: recGenre,
      subgenre: recSubgenre,
      bpm: project.bpm,
      key: recKey,
      scale: recScale,
      timeSignature: '4/4',
      bars,
      category: recRole === 'Drums' || recRole === 'Hi-Hat' || recRole === 'Percussion' ? 'Rhythmic' : (recRole === '808' || recRole === 'Sub Bass' ? 'Bass' : (recRole.includes('Vocal') ? 'Vocal' : 'Melodic')),
      role: recRole,
      instrument: recRole.includes('Vocal') ? 'Vocal' : (recRole === '808' ? '808 Sub' : 'Synth'),
      dna: {
        mood: ['Warm', 'Dark'],
        energy: 7,
        tension: 5,
        density: 6,
        complexity: 6,
        groove: 7,
        swing: 10,
        frequencyRole: recRole.includes('Vocal') ? 'HIGH-MID' : (recRole === '808' ? 'SUB' : 'MID')
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'LF-RECORDED',
      familyName: 'Enregistrements Live',
      variation: 'A - Main',
      compatibleRoles: ['Drums', '808', 'Melody', 'Chords'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: (60 / project.bpm) * 4 * bars,
        waveform: recordedWaveform.length > 0 ? recordedWaveform : Array.from({ length: 40 }, () => Math.random() * 0.7 + 0.2),
        synthType: recRole === '808' ? '808' : (recRole === 'Drums' ? 'drums_trap' : 'vocal_chop')
      },
      tags: recTags.split(',').map((t) => t.trim()).filter(Boolean),
      source: 'Custom Import',
      sourcePack: 'Enregistreur Micro LoopFlow',
      originalFileName: `Take_${Date.now()}.wav`
    };

    onImportLoop(newLoop);
    if (addToDAW) {
      onAddToProject(newLoop);
    }

    // Reset & switch to manage tab
    setRecordedAudioBlob(null);
    setRecordedAudioUrl(null);
    setActiveTab('manage');
    setSearchQuery(newLoop.name);
  };

  const handleDownloadRecordedWav = () => {
    if (recordedRawSamples) {
      const wavBlob = createWavBlob(recordedRawSamples, 44100);
      downloadWavFile(wavBlob, recName || 'Enregistrement_LoopFlow.wav');
    } else if (recordedAudioBlob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(recordedAudioBlob);
      a.download = `${recName || 'Enregistrement_LoopFlow'}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // ----------------------------------------------------
  // FILE BATCH IMPORT ACTIONS
  // ----------------------------------------------------
  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    setIsProcessingFiles(true);
    const newItems: QueueItem[] = files.map((file) => {
      const lower = file.name.toLowerCase();
      
      // Smart metadata inference from filename
      let bpm = project.bpm;
      const bpmMatch = lower.match(/(\d{2,3})\s*(?:bpm)?/i);
      if (bpmMatch && parseInt(bpmMatch[1]) >= 60 && parseInt(bpmMatch[1]) <= 200) {
        bpm = parseInt(bpmMatch[1]);
      }

      let key: MusicalKey = project.key;
      let scale: MusicalScale = project.scale;
      if (lower.includes('c#m') || lower.includes('dbm')) { key = 'C#'; scale = 'minor'; }
      else if (lower.includes('d#m') || lower.includes('ebm')) { key = 'D#'; scale = 'minor'; }
      else if (lower.includes('f#m') || lower.includes('gbm')) { key = 'F#'; scale = 'minor'; }
      else if (lower.includes('g#m') || lower.includes('abm')) { key = 'G#'; scale = 'minor'; }
      else if (lower.includes('a#m') || lower.includes('bbm')) { key = 'A#'; scale = 'minor'; }
      else if (lower.includes('cm')) { key = 'C'; scale = 'minor'; }
      else if (lower.includes('dm')) { key = 'D'; scale = 'minor'; }
      else if (lower.includes('em')) { key = 'E'; scale = 'minor'; }
      else if (lower.includes('fm')) { key = 'F'; scale = 'minor'; }
      else if (lower.includes('gm')) { key = 'G'; scale = 'minor'; }
      else if (lower.includes('am')) { key = 'A'; scale = 'minor'; }
      else if (lower.includes('bm')) { key = 'B'; scale = 'minor'; }

      let role: LoopRoleType = 'Melody';
      if (lower.includes('drum') || lower.includes('beat') || lower.includes('toploop')) role = 'Drums';
      else if (lower.includes('808') || lower.includes('bass') || lower.includes('sub')) role = '808';
      else if (lower.includes('hat') || lower.includes('hihat')) role = 'Hi-Hat';
      else if (lower.includes('snare') || lower.includes('clap')) role = 'Snare';
      else if (lower.includes('vocal') || lower.includes('vox') || lower.includes('hook') || lower.includes('phrase')) role = 'Vocal Hook';
      else if (lower.includes('chord') || lower.includes('pad')) role = 'Chords';
      else if (lower.includes('fx') || lower.includes('riser') || lower.includes('transition')) role = 'FX';

      let source: LoopLibrarySource = 'Custom Import';
      if (lower.includes('splice')) source = 'Splice';
      else if (lower.includes('apple') || lower.includes('logic')) source = 'Apple Loops';
      else if (lower.includes('fl studio') || lower.includes('fl_')) source = 'FL Studio';
      else if (lower.includes('loopcloud')) source = 'Loopcloud';
      else if (lower.includes('ableton')) source = 'Ableton Live';
      else if (lower.includes('cymatics')) source = 'Cymatics';
      else if (lower.includes('arcade')) source = 'Arcade (Output)';

      return {
        id: `IMP-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        file,
        name: file.name.replace(/\.[^/.]+$/, '').replace(/[_|-]/g, ' '),
        bpm,
        key,
        scale,
        role,
        genre: project.genre,
        source,
        waveform: Array.from({ length: 40 }, () => Math.random() * 0.7 + 0.2)
      };
    });

    setImportQueue((prev) => [...prev, ...newItems]);
    setIsProcessingFiles(false);
  };

  const handleUpdateQueueItem = (id: string, updates: Partial<QueueItem>) => {
    setImportQueue((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const handleRemoveQueueItem = (id: string) => {
    setImportQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleImportAllQueue = () => {
    if (importQueue.length === 0) return;

    const newLoops: LoopObject[] = importQueue.map((item, idx) => {
      const isRhythmic = item.role === 'Drums' || item.role === 'Hi-Hat' || item.role === 'Percussion' || item.role === 'Snare';
      const isBass = item.role === '808' || item.role === 'Sub Bass' || item.role === 'Bass Guitar';
      const isVocal = item.role.includes('Vocal') || item.role === 'Phrase';

      return {
        id: `LF-USR-${Date.now().toString().slice(-4)}-${idx}`,
        name: item.name || item.file.name,
        genre: item.genre,
        subgenre: project.subgenre,
        bpm: item.bpm,
        key: item.key,
        scale: item.scale,
        timeSignature: '4/4',
        bars: 4,
        category: isRhythmic ? 'Rhythmic' : (isBass ? 'Bass' : (isVocal ? 'Vocal' : 'Melodic')),
        role: item.role,
        instrument: isBass ? '808 Sub' : (isRhythmic ? 'Electronic Drums' : 'Synth'),
        dna: {
          mood: ['Dark', 'Warm'],
          energy: 7,
          tension: 6,
          density: 6,
          complexity: 6,
          groove: 7,
          swing: 12,
          frequencyRole: isBass ? 'SUB' : (isVocal ? 'HIGH-MID' : 'MID')
        },
        sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
        familyId: 'LF-USER-IMPORTS',
        familyName: 'Fichiers Importés',
        variation: 'A - Original',
        compatibleRoles: ['Drums', '808', 'Melody', 'Chords'],
        audio: {
          sampleRate: 48000,
          bitDepth: 24,
          channels: 2,
          durationSec: (60 / item.bpm) * 16,
          waveform: item.waveform,
          synthType: isBass ? '808' : (isRhythmic ? 'drums_trap' : (isVocal ? 'vocal' : 'pluck'))
        },
        tags: ['import', item.source.toLowerCase(), item.role.toLowerCase()],
        source: item.source,
        sourcePack: 'Banque Import Utilisateur',
        originalFileName: item.file.name
      };
    });

    onImportBatch(newLoops);
    setImportQueue([]);
    setActiveTab('manage');
  };

  // ----------------------------------------------------
  // FILE MANAGER & RENAME ACTIONS
  // ----------------------------------------------------
  const filteredLoops = loops.filter((l) => {
    if (selectedSourceFilter !== 'ALL' && l.source !== selectedSourceFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (l.name || '').toLowerCase().includes(q);
      const matchId = (l.id || '').toLowerCase().includes(q);
      const matchRole = (l.role || '').toLowerCase().includes(q);
      const matchTags = Array.isArray(l.tags) && l.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(q));
      return matchName || matchId || matchRole || matchTags;
    }
    return true;
  });

  const handleStartRename = (loop: LoopObject) => {
    setEditingLoopId(loop.id);
    setEditingName(loop.name);
  };

  const handleSaveRename = (loopId: string) => {
    if (editingName.trim()) {
      onRenameLoop(loopId, editingName.trim());
    }
    setEditingLoopId(null);
  };

  const handleTogglePreviewLoop = (loop: LoopObject) => {
    if (playingLoopId === loop.id) {
      audioEngine.stopPreview();
      audioEngine.stop();
      setPlayingLoopId(null);
    } else {
      audioEngine.startPreview(loop, true);
      setPlayingLoopId(loop.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 select-none animate-fadeIn">
      <div className="bg-[#0B0B0B] border border-white/10 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
        
        {/* Top Header */}
        <div className="px-6 py-3.5 border-b border-white/10 bg-[#111111] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Studio Fichiers & Enregistreur LoopFlow</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {loops.length} Fichiers
                </span>
              </h2>
              <p className="text-[11px] text-white/40 font-mono">
                Enregistrez vos voix/instruments, importez des fichiers audio et renommez vos loops
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tabs Navigation */}
            <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setActiveTab('record')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'record'
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>1. Enregistrer (Micro)</span>
              </button>

              <button
                onClick={() => setActiveTab('import')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'import'
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>2. Importer Fichiers</span>
                {importQueue.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-black text-emerald-400 text-[10px]">
                    {importQueue.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('manage')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'manage'
                    ? 'bg-sky-500 text-black shadow-lg shadow-sky-500/25'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>3. Renommer & Gérer</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab 1: ENREGISTREMENT MICROPHONE & LIVE DIRECT */}
        {activeTab === 'record' && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Recording Console */}
              <div className="lg:col-span-7 bg-[#141414] border border-white/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-xs uppercase font-mono tracking-widest text-white/50 font-bold">
                        Enregistreur Audio Temps Réel
                      </span>
                    </div>

                    {/* Metronome Sync Toggle */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setMetronomeEnabled(!metronomeEnabled)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center gap-1.5 border transition-colors ${
                          metronomeEnabled
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold'
                            : 'bg-white/5 text-white/40 border-white/10'
                        }`}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>Métronome ({project.bpm} BPM)</span>
                      </button>
                    </div>
                  </div>

                  {/* Visualizer Canvas & VU-Meter */}
                  <div className="relative bg-[#0E0E0E] rounded-xl border border-white/5 h-36 flex flex-col items-center justify-center overflow-hidden mb-4">
                    <canvas ref={canvasRef} width={450} height={144} className="w-full h-full object-cover" />
                    
                    {/* Countdown Overlay */}
                    {countdown !== null && (
                      <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 animate-pulse">
                        <span className="text-6xl font-black text-rose-400 font-mono tracking-tighter">
                          {countdown}
                        </span>
                        <span className="text-xs font-mono text-white/60 mt-1">Préparez-vous à enregistrer...</span>
                      </div>
                    )}

                    {/* Recording Live Indicator */}
                    {isRecording && (
                      <div className="absolute top-3 left-3 flex items-center gap-2 bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 rounded-full text-rose-400 font-mono text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        <span>REC ({recordingTimeSec.toFixed(1)}s)</span>
                      </div>
                    )}

                    {!isRecording && countdown === null && !recordedAudioBlob && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-white/30 text-xs font-mono">
                        <Mic className="w-8 h-8 mb-2 opacity-50 text-white/40" />
                        <span>Microphone prêt. Cliquez sur Démarrer pour enregistrer.</span>
                      </div>
                    )}
                  </div>

                  {/* Duration & Bar Selector */}
                  <div className="mb-4">
                    <span className="text-[11px] font-mono text-white/50 block mb-1.5">
                      Durée d'enregistrement synchronisée au tempo ({project.bpm} BPM) :
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 4, 8, 0].map((bars) => (
                        <button
                          key={bars}
                          disabled={isRecording}
                          onClick={() => setRecordingDurationBars(bars)}
                          className={`py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                            recordingDurationBars === bars
                              ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/20'
                              : 'bg-white/5 text-white/70 hover:bg-white/10 border-white/10'
                          }`}
                        >
                          {bars === 0 ? 'Libre (Stop manuel)' : `${bars} Mesure${bars > 1 ? 's' : ''}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Record / Stop Action Buttons */}
                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-white/10 flex items-center justify-center">
                      <div 
                        className="w-full h-full rounded-full bg-emerald-400 transition-all"
                        style={{ transform: `scale(${Math.max(0.2, micVolume / 100)})` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-white/40">Signal micro : {micVolume}%</span>
                  </div>

                  {!isRecording ? (
                    <button
                      onClick={startRecordingWithCountdown}
                      disabled={countdown !== null}
                      className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-mono font-bold text-sm flex items-center gap-2 shadow-lg shadow-rose-500/30 transition-all"
                    >
                      <Mic className="w-4 h-4" />
                      <span>Démarrer l'enregistrement</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="px-6 py-2.5 rounded-xl bg-white hover:bg-white/90 active:scale-95 text-black font-mono font-bold text-sm flex items-center gap-2 shadow-lg transition-all animate-pulse"
                    >
                      <Square className="w-4 h-4 fill-current text-rose-600" />
                      <span>Arrêter ({recordingTimeSec.toFixed(1)}s)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Edit & Save Recorded Loop */}
              <div className="lg:col-span-5 bg-[#141414] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs uppercase font-mono tracking-widest text-white/50 font-bold mb-3 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Propriétés & Sauvegarde du Fichier</span>
                  </h3>

                  {recordedAudioBlob ? (
                    <div className="space-y-3">
                      {/* Audio Playback Preview Box */}
                      <div className="bg-[#0E0E0E] p-3 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={handlePlayRecorded}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold transition-all ${
                              isPlayingRecorded
                                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                                : 'bg-white/10 text-emerald-400 hover:bg-white/20'
                            }`}
                          >
                            {isPlayingRecorded ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                          </button>
                          <div>
                            <span className="text-xs font-bold text-white block">Prise Capturée</span>
                            <span className="text-[10px] font-mono text-emerald-400">
                              {recordingTimeSec.toFixed(1)}s • Synchronisé {project.bpm} BPM
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={handleDownloadRecordedWav}
                          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 text-[11px] font-mono flex items-center gap-1.5 transition-colors"
                          title="Télécharger la prise au format WAV"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>WAV</span>
                        </button>
                      </div>

                      {/* Rename / Metadata Form */}
                      <div className="space-y-2.5 text-xs font-mono">
                        <div>
                          <label className="text-[11px] text-white/50 block mb-1">Nom de la Loop / Fichier :</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={recName}
                              onChange={(e) => setRecName(e.target.value)}
                              placeholder="Ex: Solo Vocal Hook Dark"
                              className="w-full bg-[#0E0E0E] border border-white/15 rounded-xl px-3 py-2 text-white placeholder-white/20 focus:border-emerald-400 focus:outline-none"
                            />
                            <Edit3 className="w-3.5 h-3.5 text-white/30 absolute right-3 top-3" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] text-white/50 block mb-1">Rôle Musical :</label>
                            <select
                              value={recRole}
                              onChange={(e) => setRecRole(e.target.value as LoopRoleType)}
                              className="w-full bg-[#0E0E0E] border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs focus:border-emerald-400 focus:outline-none"
                            >
                              <option value="Vocal Hook">Vocal Hook (Voix)</option>
                              <option value="Melody">Melody (Mélodie)</option>
                              <option value="Lead">Lead Synth</option>
                              <option value="Chords">Chords / Pad</option>
                              <option value="Drums">Drums / Beatbox</option>
                              <option value="808">808 / Bass</option>
                              <option value="Phrase">Phrase Vocale</option>
                              <option value="FX">FX / Texture</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[11px] text-white/50 block mb-1">Tonalité Détectée :</label>
                            <div className="flex gap-1">
                              <select
                                value={recKey}
                                onChange={(e) => setRecKey(e.target.value as MusicalKey)}
                                className="w-1/2 bg-[#0E0E0E] border border-white/15 rounded-xl px-2 py-2 text-white text-xs"
                              >
                                {['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].map((k) => (
                                  <option key={k} value={k}>{k}</option>
                                ))}
                              </select>
                              <select
                                value={recScale}
                                onChange={(e) => setRecScale(e.target.value as MusicalScale)}
                                className="w-1/2 bg-[#0E0E0E] border border-white/15 rounded-xl px-2 py-2 text-white text-xs"
                              >
                                <option value="minor">Min</option>
                                <option value="major">Maj</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] text-white/50 block mb-1">Tags (séparés par des virgules) :</label>
                          <input
                            type="text"
                            value={recTags}
                            onChange={(e) => setRecTags(e.target.value)}
                            className="w-full bg-[#0E0E0E] border border-white/15 rounded-xl px-3 py-1.5 text-white placeholder-white/20 focus:border-emerald-400 focus:outline-none text-[11px]"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#0E0E0E] rounded-xl border border-white/5 p-6 text-center text-white/30 text-xs font-mono flex flex-col items-center justify-center h-48">
                      <Mic className="w-6 h-6 mb-2 text-white/20" />
                      <span>Aucune prise enregistrée pour l'instant.</span>
                      <span className="text-[10px] mt-1 text-white/20">Enregistrez un son sur la gauche pour l'éditer ici.</span>
                    </div>
                  )}
                </div>

                {/* Save Buttons */}
                <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
                  <button
                    disabled={!recordedAudioBlob}
                    onClick={() => handleSaveRecordedLoop(false)}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed text-black font-mono font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    <Check className="w-4 h-4" />
                    <span>Sauvegarder dans la Bibliothèque</span>
                  </button>

                  <button
                    disabled={!recordedAudioBlob}
                    onClick={() => handleSaveRecordedLoop(true)}
                    className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed border border-white/10 text-white font-mono text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sauvegarder + Ajouter au Projet DAW</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: IMPORTER DE NOUVEAUX FICHIERS */}
        {activeTab === 'import' && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                dragOver
                  ? 'border-emerald-500 bg-emerald-500/10 scale-[0.99]'
                  : 'border-white/15 bg-[#141414] hover:border-emerald-500/50 hover:bg-white/[0.02]'
              }`}
              onClick={() => document.getElementById('multi-file-input')?.click()}
            >
              <input
                id="multi-file-input"
                type="file"
                multiple
                accept="audio/*,.wav,.mp3,.aiff,.caf,.ogg,.flac"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 shadow-lg shadow-emerald-500/10">
                <Upload className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                Glissez-déposez vos fichiers audio ici (WAV, MP3, AIFF, CAF, FLAC)
              </h3>
              <p className="text-xs text-white/40 font-mono max-w-lg mb-3">
                LOOPFLOW détecte automatiquement le BPM, la tonalité et la catégorie d'après le nom de fichier ou la signature acoustique.
              </p>
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/10 flex items-center gap-2 transition-colors"
              >
                <FolderPlus className="w-4 h-4 text-emerald-400" />
                <span>Parcourir mes dossiers</span>
              </button>
            </div>

            {/* Queue Table */}
            {importQueue.length > 0 && (
              <div className="bg-[#141414] border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-mono tracking-wider font-bold text-white/60">
                      Fichiers en attente d'importation ({importQueue.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setImportQueue([])}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-rose-400 text-xs font-mono transition-colors"
                    >
                      Effacer tout
                    </button>
                    <button
                      onClick={handleImportAllQueue}
                      className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-mono font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Tout Importer dans la Bibliothèque ({importQueue.length})</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {importQueue.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#0E0E0E] p-3 rounded-xl border border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
                    >
                      {/* Name input */}
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <FileAudio className="w-4 h-4 text-emerald-400 shrink-0" />
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateQueueItem(item.id, { name: e.target.value })}
                          className="bg-transparent border-b border-white/15 focus:border-emerald-400 text-white font-bold px-1 py-0.5 w-full focus:outline-none"
                          placeholder="Nom de la loop"
                        />
                      </div>

                      {/* Controls */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* BPM */}
                        <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                          <span className="text-[10px] text-white/40">BPM:</span>
                          <input
                            type="number"
                            value={item.bpm}
                            onChange={(e) => handleUpdateQueueItem(item.id, { bpm: parseInt(e.target.value) || 120 })}
                            className="w-12 bg-transparent text-white font-bold text-center focus:outline-none"
                          />
                        </div>

                        {/* Key */}
                        <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                          <span className="text-[10px] text-white/40">Clé:</span>
                          <select
                            value={item.key}
                            onChange={(e) => handleUpdateQueueItem(item.id, { key: e.target.value as MusicalKey })}
                            className="bg-transparent text-emerald-400 font-bold focus:outline-none"
                          >
                            {['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].map((k) => (
                              <option key={k} value={k} className="bg-[#111]">{k}</option>
                            ))}
                          </select>
                          <select
                            value={item.scale}
                            onChange={(e) => handleUpdateQueueItem(item.id, { scale: e.target.value as MusicalScale })}
                            className="bg-transparent text-white/70 focus:outline-none text-[10px]"
                          >
                            <option value="minor" className="bg-[#111]">m</option>
                            <option value="major" className="bg-[#111]">M</option>
                          </select>
                        </div>

                        {/* Role */}
                        <select
                          value={item.role}
                          onChange={(e) => handleUpdateQueueItem(item.id, { role: e.target.value as LoopRoleType })}
                          className="bg-white/5 border border-white/5 rounded-lg px-2 py-1 text-white focus:outline-none"
                        >
                          <option value="Melody" className="bg-[#111]">Mélodie</option>
                          <option value="Chords" className="bg-[#111]">Accords</option>
                          <option value="Drums" className="bg-[#111]">Batterie</option>
                          <option value="808" className="bg-[#111]">808 / Basse</option>
                          <option value="Hi-Hat" className="bg-[#111]">Hi-Hat</option>
                          <option value="Vocal Hook" className="bg-[#111]">Vocal Hook</option>
                          <option value="FX" className="bg-[#111]">FX / Texture</option>
                        </select>

                        {/* Source Tag */}
                        <span className="text-[10px] px-2 py-1 rounded bg-white/5 text-white/50 border border-white/5">
                          {item.source}
                        </span>

                        <button
                          onClick={() => handleRemoveQueueItem(item.id)}
                          className="p-1 rounded-lg hover:bg-rose-500/20 text-white/30 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: GESTIONNAIRE & RENOMMAGE DES FICHIERS */}
        {activeTab === 'manage' && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
            
            {/* Search & Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141414] p-3 rounded-2xl border border-white/10">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-white/40 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom, rôle, ID ou tag pour renommer..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-white/30 focus:border-sky-400 focus:outline-none"
                />
              </div>

              {/* Quick Source Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono">
                {['ALL', 'Custom Import', 'Splice', 'Apple Loops', 'FL Studio', 'Loopcloud', 'LoopFlow Core'].map((src) => (
                  <button
                    key={src}
                    onClick={() => setSelectedSourceFilter(src)}
                    className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                      selectedSourceFilter === src
                        ? 'bg-sky-500 text-black font-bold'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {src === 'ALL' ? 'Tous les Fichiers' : src}
                  </button>
                ))}
              </div>
            </div>

            {/* Files List with In-place Renaming & Audio Actions */}
            <div className="bg-[#141414] border border-white/10 rounded-2xl overflow-hidden flex-1 flex flex-col">
              <div className="px-4 py-2.5 border-b border-white/5 bg-[#181818] flex items-center justify-between text-[11px] font-mono text-white/50">
                <span>FICHIER & NOM</span>
                <div className="flex items-center gap-8 pr-4">
                  <span>TEMPO / CLÉ</span>
                  <span>RÔLE & SOURCE</span>
                  <span>ACTIONS</span>
                </div>
              </div>

              <div className="divide-y divide-white/5 overflow-y-auto flex-1 max-h-[500px]">
                {filteredLoops.length === 0 ? (
                  <div className="p-12 text-center text-white/30 font-mono text-xs">
                    Aucun fichier correspondant trouvé.
                  </div>
                ) : (
                  filteredLoops.map((l) => (
                    <div
                      key={l.id}
                      className="px-4 py-3 hover:bg-white/[0.02] flex items-center justify-between gap-3 text-xs font-mono transition-colors group"
                    >
                      {/* Left: Play button + Name (or inline rename input) */}
                      <div className="flex items-center gap-3 flex-1 min-w-[280px]">
                        <button
                          onClick={() => handleTogglePreviewLoop(l)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all shrink-0 ${
                            playingLoopId === l.id
                              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
                              : 'bg-white/5 text-emerald-400 hover:bg-white/15'
                          }`}
                        >
                          {playingLoopId === l.id ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                        </button>

                        {/* Name or Rename Input */}
                        {editingLoopId === l.id ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(l.id);
                                if (e.key === 'Escape') setEditingLoopId(null);
                              }}
                              autoFocus
                              className="bg-[#0E0E0E] border border-sky-400 rounded-lg px-2 py-1 text-white font-bold text-xs flex-1 focus:outline-none"
                            />
                            <button
                              onClick={() => handleSaveRename(l.id)}
                              className="p-1 rounded bg-sky-500 text-black font-bold hover:bg-sky-400"
                              title="Valider le renommage"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingLoopId(null)}
                              className="p-1 rounded bg-white/10 text-white/50 hover:text-white"
                              title="Annuler"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col truncate">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                                {l.name}
                              </span>
                              <button
                                onClick={() => handleStartRename(l)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-white/40 hover:text-sky-400 transition-opacity"
                                title="Renommer ce fichier"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-[10px] text-white/40 font-mono truncate">
                              ID: {l.id} {l.originalFileName ? `• Fichier: ${l.originalFileName}` : ''}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Middle: Tempo & Key */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded bg-white/5 text-white/80 font-bold">
                          {l.bpm} BPM
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                          {l.key}{l.scale === 'minor' ? 'm' : ''}
                        </span>
                      </div>

                      {/* Middle-Right: Role & Source Badge */}
                      <div className="flex items-center gap-2 shrink-0 min-w-[140px]">
                        <span className="px-2 py-0.5 rounded bg-white/5 text-white/70">
                          {l.role}
                        </span>
                        <span className="text-[10px] text-white/40">
                          {l.source || 'Core'}
                        </span>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => setEditingFullLoop(l)}
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-sky-400 border border-white/5 text-[11px] font-mono flex items-center gap-1 transition-colors"
                          title="Modifier les métadonnées détaillées"
                        >
                          <Sliders className="w-3 h-3" />
                          <span className="hidden sm:inline">Éditer</span>
                        </button>

                        <button
                          onClick={() => onDuplicateLoop(l.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          title="Dupliquer la loop"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onAddToProject(l)}
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-black font-bold border border-emerald-500/30 text-[11px] flex items-center gap-1 transition-all"
                          title="Insérer dans le DAW"
                        >
                          <Plus className="w-3 h-3" />
                          <span className="hidden md:inline">DAW</span>
                        </button>

                        <button
                          onClick={() => onDeleteLoop(l.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-white/30 hover:text-rose-400 transition-colors"
                          title="Supprimer la loop"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal: Full Metadata Editor Drawer */}
        {editingFullLoop && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#141414] border border-white/15 rounded-2xl w-full max-w-lg p-5 flex flex-col gap-4 text-white font-mono text-xs shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-sky-400" />
                  <span className="font-bold text-sm">Modifier les Métadonnées</span>
                </div>
                <button onClick={() => setEditingFullLoop(null)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-white/50 block mb-1">Nom de la Loop :</label>
                  <input
                    type="text"
                    value={editingFullLoop.name}
                    onChange={(e) => setEditingFullLoop({ ...editingFullLoop, name: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-xl px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/50 block mb-1">BPM :</label>
                    <input
                      type="number"
                      value={editingFullLoop.bpm}
                      onChange={(e) => setEditingFullLoop({ ...editingFullLoop, bpm: parseInt(e.target.value) || 120 })}
                      className="w-full bg-[#0A0A0A] border border-white/15 rounded-xl px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-white/50 block mb-1">Tonalité & Échelle :</label>
                    <div className="flex gap-2">
                      <select
                        value={editingFullLoop.key}
                        onChange={(e) => setEditingFullLoop({ ...editingFullLoop, key: e.target.value as MusicalKey })}
                        className="w-1/2 bg-[#0A0A0A] border border-white/15 rounded-xl px-2 py-2 text-white"
                      >
                        {['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].map((k) => (
                          <option key={k} value={k}>{k}</option>
                        ))}
                      </select>
                      <select
                        value={editingFullLoop.scale}
                        onChange={(e) => setEditingFullLoop({ ...editingFullLoop, scale: e.target.value as MusicalScale })}
                        className="w-1/2 bg-[#0A0A0A] border border-white/15 rounded-xl px-2 py-2 text-white"
                      >
                        <option value="minor">Mineur</option>
                        <option value="major">Majeur</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/50 block mb-1">Rôle Musical :</label>
                    <select
                      value={editingFullLoop.role}
                      onChange={(e) => setEditingFullLoop({ ...editingFullLoop, role: e.target.value as LoopRoleType })}
                      className="w-full bg-[#0A0A0A] border border-white/15 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Melody">Melody</option>
                      <option value="Chords">Chords</option>
                      <option value="Lead">Lead</option>
                      <option value="Drums">Drums</option>
                      <option value="808">808 Sub</option>
                      <option value="Hi-Hat">Hi-Hat</option>
                      <option value="Vocal Hook">Vocal Hook</option>
                      <option value="Phrase">Phrase</option>
                      <option value="FX">FX</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-white/50 block mb-1">Genre :</label>
                    <select
                      value={editingFullLoop.genre}
                      onChange={(e) => setEditingFullLoop({ ...editingFullLoop, genre: e.target.value as GenreType })}
                      className="w-full bg-[#0A0A0A] border border-white/15 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Hip-Hop">Hip-Hop</option>
                      <option value="Afro">Afro</option>
                      <option value="R&B">R&B</option>
                      <option value="Electronic">Electronic</option>
                      <option value="Pop">Pop</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-white/50 block mb-1">Tags (séparés par virgules) :</label>
                  <input
                    type="text"
                    value={Array.isArray(editingFullLoop.tags) ? editingFullLoop.tags.join(', ') : ''}
                    onChange={(e) => setEditingFullLoop({ 
                      ...editingFullLoop, 
                      tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) 
                    })}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-xl px-3 py-2 text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setEditingFullLoop(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    onUpdateLoop(editingFullLoop);
                    setEditingFullLoop(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-black font-bold flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer les modifications</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
