export type GenreType = 
  | 'Hip-Hop' 
  | 'Afro' 
  | 'R&B' 
  | 'Electronic' 
  | 'Pop' 
  | 'World';

export type SubgenreType = 
  | 'Trap' 
  | 'Dark Trap' 
  | 'Drill' 
  | 'Boom Bap' 
  | 'Lo-Fi' 
  | 'West Coast'
  | 'Afrobeats' 
  | 'Amapiano' 
  | 'Afro Trap' 
  | 'Afro R&B'
  | 'Contemporary R&B' 
  | 'Neo Soul' 
  | 'Trap Soul'
  | 'House' 
  | 'Tech House' 
  | 'Drum & Bass';

export type MusicalKey = 
  | 'C' | 'C#' | 'Db' | 'D' | 'D#' | 'Eb' | 'E' | 'F' | 'F#' | 'Gb' | 'G' | 'G#' | 'Ab' | 'A' | 'A#' | 'Bb' | 'B';

export type MusicalScale = 'minor' | 'major';

export type LoopRoleType = 
  | 'Melody' 
  | 'Chords' 
  | 'Counter-Melody' 
  | 'Lead' 
  | 'Pad' 
  | 'Arpeggio' 
  | 'Drums' 
  | 'Kick' 
  | 'Snare' 
  | 'Hi-Hat' 
  | 'Percussion' 
  | 'Top Loop' 
  | '808' 
  | 'Sub Bass' 
  | 'Bass Guitar' 
  | 'Synth Bass' 
  | 'Vocal Hook' 
  | 'Vocal Chop' 
  | 'Phrase' 
  | 'Texture' 
  | 'Ambience' 
  | 'Riser' 
  | 'Impact' 
  | 'FX' 
  | 'Transition';

export type PrimaryCategory = 'Melodic' | 'Rhythmic' | 'Bass' | 'Vocal' | 'Atmosphere' | 'FX';

export type InstrumentType = 
  | 'Piano' 
  | 'Electric Piano' 
  | 'Synth' 
  | 'Pluck' 
  | 'Guitar' 
  | 'Bass Guitar' 
  | 'Bell' 
  | 'Strings' 
  | 'Brass' 
  | 'Flute' 
  | '808 Sub' 
  | 'Acoustic Drums' 
  | 'Electronic Drums' 
  | 'Percussion' 
  | 'Vocal' 
  | 'FX/Noise';

export type MoodType = 
  | 'Dark' 
  | 'Mysterious' 
  | 'Aggressive' 
  | 'Tense' 
  | 'Cold' 
  | 'Happy' 
  | 'Bright' 
  | 'Joyful' 
  | 'Uplifting' 
  | 'Sad' 
  | 'Melancholic' 
  | 'Romantic' 
  | 'Nostalgic' 
  | 'Cinematic' 
  | 'Epic' 
  | 'Dreamy' 
  | 'Smooth' 
  | 'Warm' 
  | 'Chill';

export type FrequencyRole = 'SUB' | 'LOW' | 'LOW-MID' | 'MID' | 'HIGH-MID' | 'HIGH' | 'FULL RANGE';

export type SectionType = 'Intro' | 'Verse' | 'Pre-Chorus' | 'Chorus' | 'Bridge' | 'Breakdown' | 'Outro';

export type VariationType = 
  | 'A - Main' 
  | 'B - Variation' 
  | 'C - Alternative' 
  | 'D - Simplified' 
  | 'E - Full' 
  | 'F - Fill' 
  | 'G - Transition' 
  | 'H - Ending';

export interface MusicalDNA {
  mood: MoodType[];
  energy: number; // 1 - 10
  tension: number; // 1 - 10
  density: number; // 1 - 10
  complexity: number; // 1 - 10
  groove: number; // 1 - 10
  swing: number; // 0 - 100%
  frequencyRole: FrequencyRole;
}

export interface SectionSuitability {
  intro: boolean;
  verse: boolean;
  preChorus: boolean;
  chorus: boolean;
  bridge: boolean;
  outro: boolean;
}

export interface LoopAudioFormat {
  sampleRate: number; // e.g. 48000
  bitDepth: number; // e.g. 24
  channels: 1 | 2;
  durationSec: number;
  waveform: number[]; // normalized 0-1 for drawing
  synthType?: 'piano' | 'rhodes' | 'pluck' | 'pad' | 'lead' | '808' | 'sub' | 'synthbass' | 'drums_trap' | 'drums_drill' | 'drums_boombap' | 'drums_afro' | 'drums_house' | 'hats' | 'perc' | 'vocal_chop' | 'riser' | 'impact' | 'texture';
  notes?: number[]; // MIDI notes for synth playback
}

export type LoopLibrarySource = 
  | 'LoopFlow Core'
  | 'Splice'
  | 'Loopcloud'
  | 'Apple Loops'
  | 'FL Studio'
  | 'Ableton Live'
  | 'Arcade (Output)'
  | 'Native Instruments'
  | 'Cymatics'
  | 'Custom Import';

export interface LoopObject {
  id: string; // e.g. "LF-TRP-DARK-140-FSM-MEL-001"
  name: string;
  genre: GenreType;
  subgenre: SubgenreType;
  bpm: number;
  key: MusicalKey;
  scale: MusicalScale;
  timeSignature: string; // "4/4"
  bars: number; // 2, 4, 8
  
  category: PrimaryCategory;
  role: LoopRoleType;
  instrument: InstrumentType;
  
  dna: MusicalDNA;
  sections: SectionSuitability;
  
  familyId: string; // e.g. "LF-TRAP-001"
  familyName: string; // e.g. "Dark Nights 140 F#m"
  variation: VariationType;
  
  compatibleRoles: LoopRoleType[];
  incompatibleRoles?: LoopRoleType[];
  
  audio: LoopAudioFormat;
  tags: string[];
  isLocked?: boolean;

  // External App Library Provenance & Origin
  source?: LoopLibrarySource;
  sourcePack?: string;
  sourceAppVersion?: string;
  importedAt?: string;
  originalFileName?: string;
}

export type CompatibilityTier = 'PERFECT' | 'STRONG' | 'GOOD' | 'EXPERIMENTAL' | 'INCOMPATIBLE';

export interface CompatibilityScoreBreakdown {
  bpmScore: number; // max 15
  keyScore: number; // max 20
  genreScore: number; // max 15
  roleScore: number; // max 10
  moodScore: number; // max 10
  energyScore: number; // max 10
  grooveScore: number; // max 5
  densityScore: number; // max 5
  structureScore: number; // max 5
  familyScore: number; // max 5
  totalScore: number; // max 100
  tier: CompatibilityTier;
  notes: string[];
  keyRelationship: string; // "Identical", "Relative Major", "Circle of Fifths +/-1", "Dissonant"
  bpmDifference: number; // e.g. 0, +2, -15
  stretchRecommended?: boolean;
  transposeSteps?: number; // semitones +/-
}

export interface TrackSlot {
  id: string;
  role: LoopRoleType;
  category?: PrimaryCategory;
  name: string;
  loop: LoopObject | null;
  volume: number; // 0 - 1
  pan: number; // -1 to 1
  isMuted: boolean;
  isSolo: boolean;
  isLocked: boolean;
  color?: string;
}

export interface ProjectContext {
  id: string;
  name: string;
  bpm: number;
  key: MusicalKey;
  scale: MusicalScale;
  genre: GenreType;
  subgenre: SubgenreType;
  mood: MoodType;
  targetEnergy: number;
  timeSignature: string;
  activeSection: SectionType;
  tracks: TrackSlot[];
}

export interface SongArrangementBlock {
  id: string;
  section: SectionType;
  bars: number;
  energyLevel: number;
  trackLoops: Record<string, LoopObject | null>; // trackId -> loop variation
}

export interface SongArrangement {
  id: string;
  name: string;
  blocks: SongArrangementBlock[];
  totalBars: number;
}

export type DAWTarget = 
  | 'Logic Pro' 
  | 'FL Studio' 
  | 'Ableton Live' 
  | 'Cubase' 
  | 'Studio One' 
  | 'Pro Tools' 
  | 'Bitwig' 
  | 'Reaper'
  | 'Standalone (Direct WAV)';

export interface FlowScoreMetrics {
  harmonyScore: number; // 0-100
  rhythmScore: number; // 0-100
  genreScore: number; // 0-100
  energyScore: number; // 0-100
  densityScore: number; // 0-100
  frequencyScore: number; // 0-100
  structureScore: number; // 0-100
  overallFlowScore: number; // 0-100
}
