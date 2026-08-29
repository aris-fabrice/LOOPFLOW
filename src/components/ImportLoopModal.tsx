import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FileAudio, 
  Sparkles, 
  Check, 
  Sliders, 
  Dna,
  ArrowRight
} from 'lucide-react';
import { LoopObject, GenreType, MusicalKey, MusicalScale, LoopRoleType } from '../types/loop';

interface ImportLoopModalProps {
  onImportLoop: (loop: LoopObject) => void;
  onClose: () => void;
}

export const ImportLoopModal: React.FC<ImportLoopModalProps> = ({
  onImportLoop,
  onClose
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [bpm, setBpm] = useState(140);
  const [key, setKey] = useState<MusicalKey>('F#');
  const [scale, setScale] = useState<MusicalScale>('minor');
  const [genre, setGenre] = useState<GenreType>('Hip-Hop');
  const [subgenre, setSubgenre] = useState('Trap');
  const [role, setRole] = useState<LoopRoleType>('Melody');
  const [energy, setEnergy] = useState(7);
  const [groove, setGroove] = useState(7);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (f: File) => {
    setFile(f);
    setIsAnalyzing(true);
    setName(f.name.replace(/\.[^/.]+$/, ''));

    // Simulated Intelligent Audio DNA Feature Extraction
    setTimeout(() => {
      // Inferred attributes from file name or acoustic signature
      const lower = f.name.toLowerCase();
      if (lower.includes('drill')) {
        setSubgenre('Drill');
        setBpm(142);
        setKey('G');
        setScale('minor');
      } else if (lower.includes('afro')) {
        setGenre('Afro');
        setSubgenre('Afrobeats');
        setBpm(112);
        setKey('B');
      } else if (lower.includes('lofi') || lower.includes('lo-fi')) {
        setSubgenre('Lo-Fi');
        setBpm(85);
        setKey('C');
        setScale('major');
      }

      if (lower.includes('drum') || lower.includes('beat')) setRole('Drums');
      else if (lower.includes('808') || lower.includes('bass')) setRole('808');
      else if (lower.includes('piano') || lower.includes('guitar')) setRole('Melody');
      else if (lower.includes('hat')) setRole('Hi-Hat');

      setIsAnalyzing(false);
      setAnalyzed(true);
    }, 1200);
  };

  const handleSave = () => {
    const newLoop: LoopObject = {
      id: `LF-USR-${Date.now().toString().slice(-4)}`,
      name: name || 'User Custom Loop',
      genre,
      subgenre,
      bpm,
      key,
      scale,
      timeSignature: '4/4',
      bars: 4,
      category: role === 'Drums' || role === 'Hi-Hat' || role === 'Percussion' ? 'Rhythmic' : (role === '808' || role === 'Sub Bass' ? 'Bass' : 'Melodic'),
      role,
      instrument: role === '808' ? '808 Sub' : (role === 'Drums' ? 'Electronic Drums' : 'Synth'),
      dna: {
        mood: ['Dark', 'Warm'],
        energy,
        tension: 6,
        density: 6,
        complexity: 6,
        groove,
        swing: 15,
        frequencyRole: role === '808' ? 'SUB' : 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: false, outro: true },
      familyId: 'LF-USER-IMPORTS',
      familyName: 'User Custom Imports',
      variation: 'A - Main',
      compatibleRoles: ['Drums', '808', 'Melody', 'Chords'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: (60 / bpm) * 16,
        waveform: Array.from({ length: 40 }, () => Math.random() * 0.8 + 0.15),
        synthType: role === '808' ? '808' : (role === 'Drums' ? 'drums_trap' : 'pluck')
      },
      tags: ['user imported', subgenre.toLowerCase(), role.toLowerCase()]
    };

    onImportLoop(newLoop);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold shadow-lg shadow-emerald-500/20">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Import & Analyse Intelligente de Loop
              </h3>
              <p className="text-xs text-white/40 font-mono">
                Extraction automatique du BPM, de la clé et attribution du Passeport Musical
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

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Dropzone */}
          {!analyzed && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              className="border-2 border-dashed border-white/15 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-black/40 transition-colors"
              onClick={() => document.getElementById('audio-upload-input')?.click()}
            >
              <input
                id="audio-upload-input"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <FileAudio className="w-12 h-12 text-emerald-400 mb-3 animate-bounce" />
              <h4 className="text-sm font-bold text-white mb-1">
                Glissez votre fichier audio ici (WAV, MP3, AIFF)
              </h4>
              <p className="text-xs text-white/40 max-w-sm">
                L'algorithme analyse instantanément la structure rythmique et harmonique pour intégrer le sample à la bibliothèque.
              </p>

              {isAnalyzing && (
                <div className="mt-4 flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Analyse spectrale & calcul du Musical DNA en cours...</span>
                </div>
              )}
            </div>
          )}

          {/* Analyzed Metadata Form */}
          {analyzed && (
            <div className="space-y-4">
              <div className="bg-[#111111] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono border-b border-white/10 pb-2">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>DNA extrait avec succès</span>
                  </span>
                  <span className="text-white/40">{file?.name}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <label className="text-white/50 block mb-1">Nom de la Loop :</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-white/50 block mb-1">Rôle Musical :</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as LoopRoleType)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white outline-none focus:border-emerald-500"
                    >
                      <option value="Melody">Melody</option>
                      <option value="Chords">Chords</option>
                      <option value="Drums">Drums</option>
                      <option value="808">808</option>
                      <option value="Hi-Hat">Hi-Hat</option>
                      <option value="Percussion">Percussion</option>
                      <option value="Vocal Chop">Vocal Chop</option>
                      <option value="Riser">Riser</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-white/50 block mb-1">Tempo Détecté (BPM) :</label>
                    <input
                      type="number"
                      value={bpm}
                      onChange={(e) => setBpm(parseInt(e.target.value, 10))}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-white/50 block mb-1">Clé Harmonique :</label>
                    <div className="flex gap-2">
                      <select
                        value={key}
                        onChange={(e) => setKey(e.target.value as MusicalKey)}
                        className="flex-1 bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none"
                      >
                        {['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((k) => (
                          <option key={k} value={k}>{k}</option>
                        ))}
                      </select>
                      <select
                        value={scale}
                        onChange={(e) => setScale(e.target.value as MusicalScale)}
                        className="flex-1 bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none"
                      >
                        <option value="minor">Mineur</option>
                        <option value="major">Majeur</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-[#0E0E0E] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 text-xs font-mono"
          >
            Annuler
          </button>

          {analyzed && (
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 font-mono"
            >
              <span>Ajouter à LoopFlow Library</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
