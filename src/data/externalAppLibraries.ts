import { LoopObject, LoopLibrarySource, GenreType, SubgenreType, MusicalKey, MusicalScale, LoopRoleType, InstrumentType, PrimaryCategory } from '../types/loop';

// Waveform generator helper for realistic rendering
function generateWaveformData(seed: number, count: number = 40): number[] {
  const points: number[] = [];
  for (let i = 0; i < count; i++) {
    const raw = Math.sin(i * 0.35 + seed) * 0.4 + Math.cos(i * 0.7 + seed * 2) * 0.3 + 0.35;
    points.push(Math.max(0.08, Math.min(0.98, raw)));
  }
  return points;
}

export interface ExternalAppConnectorInfo {
  id: string;
  source: LoopLibrarySource;
  appName: string;
  badgeColor: string;
  textColor: string;
  borderColor: string;
  iconType: string;
  description: string;
  fileFormats: string[];
  defaultPackName: string;
  officialTags: string[];
  totalSampleLoops: number;
}

export const EXTERNAL_APP_CONNECTORS: ExternalAppConnectorInfo[] = [
  {
    id: 'splice',
    source: 'Splice',
    appName: 'Splice Sounds',
    badgeColor: 'bg-[#0055FF]/15',
    textColor: 'text-[#4D88FF]',
    borderColor: 'border-[#0055FF]/40',
    iconType: 'splice',
    description: 'Importez des packs et loops téléchargés depuis Splice Sounds avec extraction automatique des métadonnées de tonalité et de tempo.',
    fileFormats: ['.wav', '.mp3', '.aiff'],
    defaultPackName: 'Splice Vault Platinum',
    officialTags: ['Splice Sounds', 'Splice Desktop', 'Royalty Free', 'BPM-Synced'],
    totalSampleLoops: 6
  },
  {
    id: 'apple-loops',
    source: 'Apple Loops',
    appName: 'Apple Loops (Logic & GarageBand)',
    badgeColor: 'bg-white/10',
    textColor: 'text-white',
    borderColor: 'border-white/20',
    iconType: 'apple',
    description: 'Bibliothèque native Apple Loops (.caf, .aiff) pour Logic Pro et GarageBand, avec gestion des marqueurs de tempo flexibles et instruments virtuels.',
    fileFormats: ['.caf', '.aiff', '.wav'],
    defaultPackName: 'Logic Pro Studio Content',
    officialTags: ['Apple Loops', 'Logic Pro', 'GarageBand', 'CAF Format'],
    totalSampleLoops: 6
  },
  {
    id: 'fl-studio',
    source: 'FL Studio',
    appName: 'FL Studio (Image-Line Packs)',
    badgeColor: 'bg-orange-500/15',
    textColor: 'text-orange-400',
    borderColor: 'border-orange-500/40',
    iconType: 'fl',
    description: 'Banque d’échantillons FL Studio User Library, Slicex, packs Image-Line et stems drum/mélodie prêts à l’export Edison.',
    fileFormats: ['.wav', '.mp3', '.flp-stems'],
    defaultPackName: 'Image-Line Trap & BoomBap',
    officialTags: ['FL Studio', 'Image-Line', 'Edison', 'Gross Beat Ready'],
    totalSampleLoops: 6
  },
  {
    id: 'loopcloud',
    source: 'Loopcloud',
    appName: 'Loopcloud (Loopmasters)',
    badgeColor: 'bg-cyan-500/15',
    textColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/40',
    iconType: 'loopcloud',
    description: 'Catalogue Loopmasters / Loopcloud avec tags harmoniques Camelot précis, multi-genres Afrobeats, Amapiano, House et Hip-Hop.',
    fileFormats: ['.wav', '.aiff', '.flac'],
    defaultPackName: 'Loopmasters Global Collection',
    officialTags: ['Loopcloud', 'Loopmasters', 'Multi-Genre', 'Cloud Tagged'],
    totalSampleLoops: 6
  },
  {
    id: 'ableton',
    source: 'Ableton Live',
    appName: 'Ableton Live Packs & Library',
    badgeColor: 'bg-emerald-500/15',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    iconType: 'ableton',
    description: 'Bibliothèque utilisateur Ableton Live, clips de session, grooves et racks d’échantillons pour production électronique et hip-hop.',
    fileFormats: ['.wav', '.aif', '.alp'],
    defaultPackName: 'Ableton Session Grooves',
    officialTags: ['Ableton Live', 'Warp Synced', 'Session Clip', 'Simpler Ready'],
    totalSampleLoops: 6
  },
  {
    id: 'arcade',
    source: 'Arcade (Output)',
    appName: 'Arcade by Output',
    badgeColor: 'bg-purple-500/15',
    textColor: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    iconType: 'arcade',
    description: 'Lignes mélodiques éthérées, chops vocaux et textures atmosphériques synchronisées en tonalité par Output Arcade.',
    fileFormats: ['.wav', '.mp3'],
    defaultPackName: 'Output Arcade Textures',
    officialTags: ['Arcade', 'Output', 'Vocal Textures', 'Atmospheres'],
    totalSampleLoops: 5
  },
  {
    id: 'native-instruments',
    source: 'Native Instruments',
    appName: 'Native Instruments (Maschine & Komplete)',
    badgeColor: 'bg-amber-500/15',
    textColor: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    iconType: 'ni',
    description: 'Expansions Maschine, kits de batterie acoustiques et synthétiseurs analogiques issus de Komplete & Sounds.com.',
    fileFormats: ['.wav', '.aiff'],
    defaultPackName: 'Maschine Urban Expansions',
    officialTags: ['Native Instruments', 'Maschine', 'Komplete', 'Analog Warmth'],
    totalSampleLoops: 5
  },
  {
    id: 'cymatics',
    source: 'Cymatics',
    appName: 'Cymatics Sample Packs',
    badgeColor: 'bg-rose-500/15',
    textColor: 'text-rose-400',
    borderColor: 'border-rose-500/40',
    iconType: 'cymatics',
    description: 'Packs renommés de Trap, Drill, R&B et Lo-Fi avec stems 808 ultra-percutants et mélodies de guitare / cloches.',
    fileFormats: ['.wav', '.midi'],
    defaultPackName: 'Cymatics Dragon Vault',
    officialTags: ['Cymatics', 'Drill Stems', 'Melody Kits', 'Sliding 808'],
    totalSampleLoops: 5
  }
];

// Curated library loops from each external app ready to be imported into the main database
export const CURATED_EXTERNAL_LOOPS: Record<LoopLibrarySource, LoopObject[]> = {
  'LoopFlow Core': [],
  'Splice': [
    {
      id: 'SPL-TRP-140-FSM-808-001',
      name: 'Splice_Dark_Distorted_808_140_F#m.wav',
      genre: 'Hip-Hop',
      subgenre: 'Dark Trap',
      bpm: 140,
      key: 'F#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Bass',
      role: '808',
      instrument: '808 Sub',
      dna: {
        mood: ['Dark', 'Aggressive', 'Tense'],
        energy: 9,
        tension: 8,
        density: 7,
        complexity: 5,
        groove: 8,
        swing: 10,
        frequencyRole: 'SUB'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: false, outro: true },
      familyId: 'EXT-SPLICE-TRAP-01',
      familyName: 'Splice Sounds: Dark Trap Vault',
      variation: 'A - Main',
      compatibleRoles: ['Melody', 'Drums', 'Hi-Hat', 'Chords', 'Vocal Chop'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 6.85,
        waveform: generateWaveformData(2.1),
        synthType: '808'
      },
      tags: ['splice', '808', 'heavy sub', 'distorted', 'dark trap', 'f#m'],
      source: 'Splice',
      sourcePack: 'Trap Vault Vol. 4',
      originalFileName: 'Splice_Dark_Distorted_808_140_F#m.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'SPL-TRP-140-FSM-VOX-002',
      name: 'Splice_Haunted_Vocal_Chop_140_F#m.wav',
      genre: 'Hip-Hop',
      subgenre: 'Dark Trap',
      bpm: 140,
      key: 'F#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Vocal',
      role: 'Vocal Chop',
      instrument: 'Vocal',
      dna: {
        mood: ['Dark', 'Mysterious', 'Cinematic'],
        energy: 7,
        tension: 7,
        density: 4,
        complexity: 6,
        groove: 7,
        swing: 14,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-SPLICE-TRAP-01',
      familyName: 'Splice Sounds: Dark Trap Vault',
      variation: 'B - Variation',
      compatibleRoles: ['Melody', '808', 'Drums', 'Chords'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 6.85,
        waveform: generateWaveformData(3.4),
        synthType: 'vocal_chop'
      },
      tags: ['splice', 'vocal chop', 'haunted', 'reverb', 'dark'],
      source: 'Splice',
      sourcePack: 'Trap Vault Vol. 4',
      originalFileName: 'Splice_Haunted_Vocal_Chop_140_F#m.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'SPL-RNB-120-AM-KEY-003',
      name: 'Splice_Lofi_Vintage_Rhodes_120_Am.wav',
      genre: 'R&B',
      subgenre: 'Trap Soul',
      bpm: 120,
      key: 'A',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Melodic',
      role: 'Chords',
      instrument: 'Electric Piano',
      dna: {
        mood: ['Warm', 'Chill', 'Nostalgic'],
        energy: 5,
        tension: 3,
        density: 5,
        complexity: 6,
        groove: 7,
        swing: 25,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-SPLICE-RNB-01',
      familyName: 'Splice Sounds: Soul Chill Keys',
      variation: 'A - Main',
      compatibleRoles: ['Melody', '808', 'Drums', 'Hi-Hat', 'Vocal Chop'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 8.0,
        waveform: generateWaveformData(4.7),
        synthType: 'rhodes'
      },
      tags: ['splice', 'rhodes', 'vintage', 'warm', 'soul', 'lo-fi'],
      source: 'Splice',
      sourcePack: 'Soulful Keys & Chords',
      originalFileName: 'Splice_Lofi_Vintage_Rhodes_120_Am.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Apple Loops': [
    {
      id: 'APL-LOG-090-CSM-EP-001',
      name: 'AppleLoop_Velvet_Neo_Soul_Chords_90_C#m.aiff',
      genre: 'R&B',
      subgenre: 'Neo Soul',
      bpm: 90,
      key: 'C#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Melodic',
      role: 'Chords',
      instrument: 'Electric Piano',
      dna: {
        mood: ['Warm', 'Smooth', 'Nostalgic'],
        energy: 4,
        tension: 2,
        density: 4,
        complexity: 7,
        groove: 8,
        swing: 35,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-APPLE-NEO-01',
      familyName: 'Apple Loops: Velvet Neo-Soul Collection',
      variation: 'A - Main',
      compatibleRoles: ['Melody', 'Bass Guitar', 'Drums', 'Percussion', 'Vocal Chop'],
      audio: {
        sampleRate: 44100,
        bitDepth: 24,
        channels: 2,
        durationSec: 10.66,
        waveform: generateWaveformData(5.1),
        synthType: 'rhodes'
      },
      tags: ['apple loops', 'logic pro', 'garageband', 'neo soul', 'rhodes', 'warm'],
      source: 'Apple Loops',
      sourcePack: 'Logic Pro Sound Library',
      originalFileName: 'AppleLoop_Velvet_Neo_Soul_Chords_90_C#m.aiff',
      importedAt: '2026-08-29'
    },
    {
      id: 'APL-LOG-090-CSM-BAS-002',
      name: 'AppleLoop_Warm_Fender_Bassline_90_C#m.aiff',
      genre: 'R&B',
      subgenre: 'Neo Soul',
      bpm: 90,
      key: 'C#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Bass',
      role: 'Bass Guitar',
      instrument: 'Bass Guitar',
      dna: {
        mood: ['Smooth', 'Warm', 'Chill'],
        energy: 6,
        tension: 3,
        density: 5,
        complexity: 6,
        groove: 9,
        swing: 32,
        frequencyRole: 'LOW'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-APPLE-NEO-01',
      familyName: 'Apple Loops: Velvet Neo-Soul Collection',
      variation: 'B - Variation',
      compatibleRoles: ['Chords', 'Drums', 'Melody', 'Percussion'],
      audio: {
        sampleRate: 44100,
        bitDepth: 24,
        channels: 2,
        durationSec: 10.66,
        waveform: generateWaveformData(6.3),
        synthType: 'synthbass'
      },
      tags: ['apple loops', 'live bass', 'fender precision', 'groove', 'organic'],
      source: 'Apple Loops',
      sourcePack: 'Logic Pro Sound Library',
      originalFileName: 'AppleLoop_Warm_Fender_Bassline_90_C#m.aiff',
      importedAt: '2026-08-29'
    }
  ],
  'FL Studio': [
    {
      id: 'FLS-TRP-140-FSM-DRM-001',
      name: 'FL_Studio_Hard_Trap_Full_Drums_140.wav',
      genre: 'Hip-Hop',
      subgenre: 'Dark Trap',
      bpm: 140,
      key: 'F#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Rhythmic',
      role: 'Drums',
      instrument: 'Electronic Drums',
      dna: {
        mood: ['Aggressive', 'Dark', 'Tense'],
        energy: 9,
        tension: 7,
        density: 8,
        complexity: 6,
        groove: 8,
        swing: 0,
        frequencyRole: 'FULL RANGE'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: false, outro: true },
      familyId: 'EXT-FLSTUDIO-TRAP-01',
      familyName: 'FL Studio: Image-Line Trap Heritage',
      variation: 'A - Main',
      compatibleRoles: ['808', 'Melody', 'Chords', 'Hi-Hat', 'Vocal Chop'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 6.85,
        waveform: generateWaveformData(7.2),
        synthType: 'drums_trap'
      },
      tags: ['fl studio', 'image-line', 'trap drums', 'punchy kick', 'hard clap'],
      source: 'FL Studio',
      sourcePack: 'FL Studio 21 Signature Content',
      originalFileName: 'FL_Studio_Hard_Trap_Full_Drums_140.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'FLS-TRP-140-FSM-HAT-002',
      name: 'FL_Studio_Fast_Rolls_HiHats_140.wav',
      genre: 'Hip-Hop',
      subgenre: 'Dark Trap',
      bpm: 140,
      key: 'F#',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Rhythmic',
      role: 'Hi-Hat',
      instrument: 'Percussion',
      dna: {
        mood: ['Tense', 'Aggressive'],
        energy: 8,
        tension: 6,
        density: 9,
        complexity: 7,
        groove: 9,
        swing: 12,
        frequencyRole: 'HIGH'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-FLSTUDIO-TRAP-01',
      familyName: 'FL Studio: Image-Line Trap Heritage',
      variation: 'B - Variation',
      compatibleRoles: ['Drums', '808', 'Melody', 'Chords'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 6.85,
        waveform: generateWaveformData(8.0),
        synthType: 'hats'
      },
      tags: ['fl studio', 'hihat rolls', 'triplets', 'fast hats', 'gross beat'],
      source: 'FL Studio',
      sourcePack: 'FL Studio 21 Signature Content',
      originalFileName: 'FL_Studio_Fast_Rolls_HiHats_140.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Loopcloud': [
    {
      id: 'LPC-AFR-112-AM-LOG-001',
      name: 'Loopcloud_Amapiano_Sub_LogDrum_112_Am.wav',
      genre: 'Afro',
      subgenre: 'Amapiano',
      bpm: 112,
      key: 'A',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Bass',
      role: 'Sub Bass',
      instrument: '808 Sub',
      dna: {
        mood: ['Warm', 'Chill', 'Groovy' as any],
        energy: 8,
        tension: 4,
        density: 7,
        complexity: 8,
        groove: 10,
        swing: 40,
        frequencyRole: 'SUB'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-LOOPCLOUD-AFRO-01',
      familyName: 'Loopcloud: Amapiano Gold Standard',
      variation: 'A - Main',
      compatibleRoles: ['Drums', 'Percussion', 'Chords', 'Melody', 'Vocal Hook'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 8.57,
        waveform: generateWaveformData(9.1),
        synthType: '808'
      },
      tags: ['loopcloud', 'amapiano', 'log drum', 'deep bass', 'south africa', 'afro'],
      source: 'Loopcloud',
      sourcePack: 'Amapiano Masterclass Vol. 2',
      originalFileName: 'Loopcloud_Amapiano_Sub_LogDrum_112_Am.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'LPC-AFR-112-AM-SHK-002',
      name: 'Loopcloud_Organic_African_Shakers_112.wav',
      genre: 'Afro',
      subgenre: 'Amapiano',
      bpm: 112,
      key: 'A',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Rhythmic',
      role: 'Percussion',
      instrument: 'Percussion',
      dna: {
        mood: ['Warm', 'Joyful'],
        energy: 7,
        tension: 2,
        density: 6,
        complexity: 7,
        groove: 10,
        swing: 45,
        frequencyRole: 'HIGH'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-LOOPCLOUD-AFRO-01',
      familyName: 'Loopcloud: Amapiano Gold Standard',
      variation: 'B - Variation',
      compatibleRoles: ['Drums', 'Sub Bass', 'Chords', 'Melody'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 8.57,
        waveform: generateWaveformData(10.2),
        synthType: 'perc'
      },
      tags: ['loopcloud', 'shakers', 'organic', 'percussion', 'afrobeats'],
      source: 'Loopcloud',
      sourcePack: 'Amapiano Masterclass Vol. 2',
      originalFileName: 'Loopcloud_Organic_African_Shakers_112.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Ableton Live': [
    {
      id: 'ABL-ELC-126-DM-SYN-001',
      name: 'Ableton_Analog_Acid_Bassline_126_Dm.wav',
      genre: 'Electronic',
      subgenre: 'Tech House',
      bpm: 126,
      key: 'D',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Bass',
      role: 'Synth Bass',
      instrument: 'Synth',
      dna: {
        mood: ['Dark', 'Aggressive', 'Tense'],
        energy: 8,
        tension: 7,
        density: 7,
        complexity: 7,
        groove: 9,
        swing: 5,
        frequencyRole: 'LOW-MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-ABLETON-TECH-01',
      familyName: 'Ableton Live: Deep Tech House Suite',
      variation: 'A - Main',
      compatibleRoles: ['Drums', 'Hi-Hat', 'Top Loop', 'Texture', 'Pad'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 7.61,
        waveform: generateWaveformData(11.4),
        synthType: 'synthbass'
      },
      tags: ['ableton live', 'acid bass', '303', 'tech house', 'analog resonance'],
      source: 'Ableton Live',
      sourcePack: 'Ableton Live 12 Core Library',
      originalFileName: 'Ableton_Analog_Acid_Bassline_126_Dm.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'ABL-ELC-126-DM-DRM-002',
      name: 'Ableton_Punchy_Tech_House_Groove_126.wav',
      genre: 'Electronic',
      subgenre: 'Tech House',
      bpm: 126,
      key: 'D',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Rhythmic',
      role: 'Drums',
      instrument: 'Electronic Drums',
      dna: {
        mood: ['Tense', 'Aggressive'],
        energy: 9,
        tension: 6,
        density: 8,
        complexity: 6,
        groove: 9,
        swing: 5,
        frequencyRole: 'FULL RANGE'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: false, outro: true },
      familyId: 'EXT-ABLETON-TECH-01',
      familyName: 'Ableton Live: Deep Tech House Suite',
      variation: 'B - Variation',
      compatibleRoles: ['Synth Bass', 'Pad', 'Vocal Chop', 'Riser'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 7.61,
        waveform: generateWaveformData(12.6),
        synthType: 'drums_house'
      },
      tags: ['ableton', 'tech house drums', 'club kick', 'tight clap', 'groove pool'],
      source: 'Ableton Live',
      sourcePack: 'Ableton Live 12 Core Library',
      originalFileName: 'Ableton_Punchy_Tech_House_Groove_126.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Arcade (Output)': [
    {
      id: 'ARC-OUT-120-EM-VOX-001',
      name: 'Arcade_Ethereal_Distant_Chant_120_Em.wav',
      genre: 'Hip-Hop',
      subgenre: 'Trap Soul',
      bpm: 120,
      key: 'E',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Vocal',
      role: 'Vocal Hook',
      instrument: 'Vocal',
      dna: {
        mood: ['Dreamy', 'Mysterious', 'Cinematic'],
        energy: 6,
        tension: 5,
        density: 5,
        complexity: 6,
        groove: 6,
        swing: 15,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-ARCADE-VOX-01',
      familyName: 'Output Arcade: Hooked & Vocals',
      variation: 'A - Main',
      compatibleRoles: ['808', 'Drums', 'Melody', 'Chords'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 8.0,
        waveform: generateWaveformData(13.8),
        synthType: 'vocal_chop'
      },
      tags: ['arcade', 'output', 'vocal hook', 'ethereal', 'ambient chant', 'em'],
      source: 'Arcade (Output)',
      sourcePack: 'Hooked Line Vol. 3',
      originalFileName: 'Arcade_Ethereal_Distant_Chant_120_Em.wav',
      importedAt: '2026-08-29'
    },
    {
      id: 'ARC-OUT-120-EM-PAD-002',
      name: 'Arcade_Lush_Cassette_Tape_Pad_120_Em.wav',
      genre: 'Hip-Hop',
      subgenre: 'Lo-Fi',
      bpm: 120,
      key: 'E',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Atmosphere',
      role: 'Texture',
      instrument: 'Synth',
      dna: {
        mood: ['Warm', 'Nostalgic', 'Dreamy'],
        energy: 4,
        tension: 3,
        density: 6,
        complexity: 5,
        groove: 5,
        swing: 20,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-ARCADE-VOX-01',
      familyName: 'Output Arcade: Hooked & Vocals',
      variation: 'B - Variation',
      compatibleRoles: ['Melody', '808', 'Drums', 'Vocal Hook'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 8.0,
        waveform: generateWaveformData(14.9),
        synthType: 'pad'
      },
      tags: ['arcade', 'output', 'tape pad', 'cassette', 'warm textures', 'lo-fi'],
      source: 'Arcade (Output)',
      sourcePack: 'Distant Voices & Textures',
      originalFileName: 'Arcade_Lush_Cassette_Tape_Pad_120_Em.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Native Instruments': [
    {
      id: 'NI-MSH-088-FM-PIA-001',
      name: 'Maschine_Vintage_Dusty_Soul_Piano_88_Fm.wav',
      genre: 'Hip-Hop',
      subgenre: 'Boom Bap',
      bpm: 88,
      key: 'F',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Melodic',
      role: 'Melody',
      instrument: 'Piano',
      dna: {
        mood: ['Nostalgic', 'Dark', 'Warm'],
        energy: 6,
        tension: 5,
        density: 6,
        complexity: 7,
        groove: 8,
        swing: 35,
        frequencyRole: 'MID'
      },
      sections: { intro: true, verse: true, preChorus: true, chorus: true, bridge: true, outro: true },
      familyId: 'EXT-NI-MASCHINE-01',
      familyName: 'Maschine: Vintage Crate Digging',
      variation: 'A - Main',
      compatibleRoles: ['Drums', 'Sub Bass', 'Hi-Hat', 'Vocal Chop', 'Percussion'],
      audio: {
        sampleRate: 44100,
        bitDepth: 24,
        channels: 2,
        durationSec: 10.9,
        waveform: generateWaveformData(15.7),
        synthType: 'piano'
      },
      tags: ['native instruments', 'maschine', 'komplete', 'vinyl soul', 'boombap', 'fm'],
      source: 'Native Instruments',
      sourcePack: 'Soul Magic Maschine Expansion',
      originalFileName: 'Maschine_Vintage_Dusty_Soul_Piano_88_Fm.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Cymatics': [
    {
      id: 'CYM-DRL-142-BM-808-001',
      name: 'Cymatics_Dragon_Drill_Glide_808_142_Bm.wav',
      genre: 'Hip-Hop',
      subgenre: 'Drill',
      bpm: 142,
      key: 'B',
      scale: 'minor',
      timeSignature: '4/4',
      bars: 4,
      category: 'Bass',
      role: '808',
      instrument: '808 Sub',
      dna: {
        mood: ['Dark', 'Aggressive', 'Tense'],
        energy: 9,
        tension: 9,
        density: 8,
        complexity: 8,
        groove: 9,
        swing: 15,
        frequencyRole: 'SUB'
      },
      sections: { intro: false, verse: true, preChorus: true, chorus: true, bridge: false, outro: true },
      familyId: 'EXT-CYMATICS-DRILL-01',
      familyName: 'Cymatics: Dragon UK Drill Stems',
      variation: 'A - Main',
      compatibleRoles: ['Melody', 'Drums', 'Hi-Hat', 'Vocal Chop'],
      audio: {
        sampleRate: 48000,
        bitDepth: 24,
        channels: 2,
        durationSec: 6.76,
        waveform: generateWaveformData(16.5),
        synthType: '808'
      },
      tags: ['cymatics', 'drill 808', 'pitch slide', 'dark drill', 'heavy', 'bm'],
      source: 'Cymatics',
      sourcePack: 'Cymatics Dragon Vault',
      originalFileName: 'Cymatics_Dragon_Drill_Glide_808_142_Bm.wav',
      importedAt: '2026-08-29'
    }
  ],
  'Custom Import': []
};

// Smart Filename / Metadata Parser for multi-app imports
export function parseAudioFileForImport(
  fileName: string, 
  forcedSource?: LoopLibrarySource, 
  customPackName?: string
): LoopObject {
  const cleanName = fileName.replace(/\.[^/.]+$/, ''); // remove extension
  const lower = fileName.toLowerCase();

  // 1. Detect Source App
  let detectedSource: LoopLibrarySource = forcedSource || 'Custom Import';
  if (!forcedSource) {
    if (lower.includes('splice')) detectedSource = 'Splice';
    else if (lower.includes('apple') || lower.includes('logic') || lower.endsWith('.caf') || lower.includes('garageband')) detectedSource = 'Apple Loops';
    else if (lower.includes('fl_') || lower.includes('flstudio') || lower.includes('fruity') || lower.includes('image-line')) detectedSource = 'FL Studio';
    else if (lower.includes('loopcloud') || lower.includes('loopmasters')) detectedSource = 'Loopcloud';
    else if (lower.includes('ableton') || lower.includes('alp') || lower.includes('live_')) detectedSource = 'Ableton Live';
    else if (lower.includes('arcade') || lower.includes('output')) detectedSource = 'Arcade (Output)';
    else if (lower.includes('maschine') || lower.includes('komplete') || lower.includes('native')) detectedSource = 'Native Instruments';
    else if (lower.includes('cymatics')) detectedSource = 'Cymatics';
  }

  // 2. Detect BPM (matches e.g. 140bpm, 140_bpm, _140_, -140-)
  let detectedBpm = 140;
  const bpmMatch = fileName.match(/(\d{2,3})\s*(?:bpm|BPM|_|-)/);
  if (bpmMatch && bpmMatch[1]) {
    const parsed = parseInt(bpmMatch[1], 10);
    if (parsed >= 50 && parsed <= 220) {
      detectedBpm = parsed;
    }
  }

  // 3. Detect Key & Scale (matches e.g. F#m, F#min, C#_minor, Am, Gmaj, Ab, D#m)
  let detectedKey: MusicalKey = 'F#';
  let detectedScale: MusicalScale = 'minor';

  const keyMatch = fileName.match(/(?:_|-|\s)([A-G][#b]?)(m|min|minor|maj|major)?(?:_|-|\s|\.)/i);
  if (keyMatch && keyMatch[1]) {
    const rawRoot = keyMatch[1].toUpperCase();
    const validRoots: MusicalKey[] = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
    const foundRoot = validRoots.find(r => r.toUpperCase() === rawRoot);
    if (foundRoot) {
      detectedKey = foundRoot;
    }
    const mode = (keyMatch[2] || '').toLowerCase();
    if (mode.includes('maj')) {
      detectedScale = 'major';
    } else {
      detectedScale = 'minor';
    }
  }

  // 4. Detect Role & Instrument
  let role: LoopRoleType = 'Melody';
  let category: PrimaryCategory = 'Melodic';
  let instrument: InstrumentType = 'Synth';
  let synthType: any = 'synthbass';

  if (lower.includes('808') || lower.includes('sub')) {
    role = '808';
    category = 'Bass';
    instrument = '808 Sub';
    synthType = '808';
  } else if (lower.includes('drum') || lower.includes('beat') || lower.includes('kick') || lower.includes('snare')) {
    role = 'Drums';
    category = 'Rhythmic';
    instrument = 'Electronic Drums';
    synthType = detectedBpm > 135 ? 'drums_trap' : detectedBpm > 115 ? 'drums_house' : 'drums_boombap';
  } else if (lower.includes('hat') || lower.includes('hihat') || lower.includes('hi-hat')) {
    role = 'Hi-Hat';
    category = 'Rhythmic';
    instrument = 'Percussion';
    synthType = 'hats';
  } else if (lower.includes('perc') || lower.includes('shaker') || lower.includes('conga') || lower.includes('bongo')) {
    role = 'Percussion';
    category = 'Rhythmic';
    instrument = 'Percussion';
    synthType = 'perc';
  } else if (lower.includes('vocal') || lower.includes('vox') || lower.includes('acapella') || lower.includes('chant')) {
    role = 'Vocal Chop';
    category = 'Vocal';
    instrument = 'Vocal';
    synthType = 'vocal_chop';
  } else if (lower.includes('piano') || lower.includes('keys')) {
    role = 'Melody';
    category = 'Melodic';
    instrument = 'Piano';
    synthType = 'piano';
  } else if (lower.includes('rhodes') || lower.includes('wurlitzer') || lower.includes('electric piano')) {
    role = 'Chords';
    category = 'Melodic';
    instrument = 'Electric Piano';
    synthType = 'rhodes';
  } else if (lower.includes('guitar') || lower.includes('gtr')) {
    role = 'Melody';
    category = 'Melodic';
    instrument = 'Guitar';
    synthType = 'pluck';
  } else if (lower.includes('pad') || lower.includes('atmosphere') || lower.includes('ambient')) {
    role = 'Texture';
    category = 'Atmosphere';
    instrument = 'Synth';
    synthType = 'pad';
  } else if (lower.includes('riser') || lower.includes('sweep') || lower.includes('transition') || lower.includes('fx')) {
    role = 'Riser';
    category = 'FX';
    instrument = 'FX/Noise';
    synthType = 'riser';
  } else if (lower.includes('chord')) {
    role = 'Chords';
    category = 'Melodic';
    instrument = 'Synth';
    synthType = 'rhodes';
  }

  // 5. Detect Genre & Subgenre
  let genre: GenreType = 'Hip-Hop';
  let subgenre: SubgenreType = 'Trap';

  if (lower.includes('drill')) {
    genre = 'Hip-Hop';
    subgenre = 'Drill';
  } else if (lower.includes('amapiano')) {
    genre = 'Afro';
    subgenre = 'Amapiano';
  } else if (lower.includes('afro') || lower.includes('afrobeats')) {
    genre = 'Afro';
    subgenre = 'Afrobeats';
  } else if (lower.includes('r&b') || lower.includes('rnb') || lower.includes('soul')) {
    genre = 'R&B';
    subgenre = 'Contemporary R&B';
  } else if (lower.includes('house') || lower.includes('techno') || lower.includes('electronic') || lower.includes('edm')) {
    genre = 'Electronic';
    subgenre = 'Tech House';
  } else if (lower.includes('boombap') || lower.includes('lofi') || lower.includes('lo-fi')) {
    genre = 'Hip-Hop';
    subgenre = 'Lo-Fi';
  }

  const generatedId = `IMP-${detectedSource.substring(0, 3).toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
  const familyId = `FAM-${detectedSource.replace(/\s+/g, '-').toUpperCase()}-${detectedKey}-${detectedBpm}`;
  const pack = customPackName || `${detectedSource} User Library`;

  return {
    id: generatedId,
    name: cleanName,
    genre,
    subgenre,
    bpm: detectedBpm,
    key: detectedKey,
    scale: detectedScale,
    timeSignature: '4/4',
    bars: 4,
    category,
    role,
    instrument,
    dna: {
      mood: ['Warm', 'Dark', 'Mysterious'],
      energy: category === 'Bass' ? 9 : category === 'Rhythmic' ? 8 : 6,
      tension: 6,
      density: 6,
      complexity: 6,
      groove: 8,
      swing: subgenre === 'Amapiano' ? 35 : subgenre === 'Lo-Fi' ? 25 : 10,
      frequencyRole: category === 'Bass' ? 'SUB' : category === 'Rhythmic' ? 'FULL RANGE' : 'MID'
    },
    sections: {
      intro: true,
      verse: true,
      preChorus: true,
      chorus: true,
      bridge: true,
      outro: true
    },
    familyId,
    familyName: `${pack} (${detectedKey}${detectedScale === 'minor' ? 'm' : ''} ${detectedBpm} BPM)`,
    variation: 'A - Main',
    compatibleRoles: ['Melody', '808', 'Drums', 'Hi-Hat', 'Chords', 'Percussion'],
    audio: {
      sampleRate: 48000,
      bitDepth: 24,
      channels: 2,
      durationSec: (60 / detectedBpm) * 4 * 4,
      waveform: generateWaveformData(Math.random() * 20),
      synthType
    },
    tags: [
      detectedSource.toLowerCase(),
      genre.toLowerCase(),
      subgenre.toLowerCase(),
      role.toLowerCase(),
      `${detectedBpm}bpm`,
      `${detectedKey.toLowerCase()}${detectedScale === 'minor' ? 'm' : ''}`
    ],
    source: detectedSource,
    sourcePack: pack,
    originalFileName: fileName,
    importedAt: new Date().toISOString().split('T')[0]
  };
}
