/**
 * LOOPFLOW Web Audio Synthesizer & Multi-Track Production Engine
 * Generates pristine real-time musical loops synchronized to project master clock.
 */

import { LoopObject, TrackSlot } from '../types/loop';

// Chromatic note to frequency table (A4 = 440Hz)
const NOTE_FREQS: Record<string, number> = {
  'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
};

export class LoopFlowAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isPlaying: boolean = false;
  private bpm: number = 140;
  private startTime: number = 0;
  private currentStep: number = 0;
  private schedulerTimer: number | null = null;
  private lookahead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // sec
  private nextStepTime: number = 0.0;
  private totalSteps: number = 64; // 4 bars of 16th notes (4 * 16 = 64)
  private activeTracks: TrackSlot[] = [];
  private previewLoop: LoopObject | null = null;
  private previewSoloOnly: boolean = false;

  // Listeners for UI state
  private onStepChangeCallbacks: ((step: number, totalSteps: number) => void)[] = [];
  private onPlayStateChangeCallbacks: ((isPlaying: boolean) => void)[] = [];

  constructor() {
    // Lazy AudioContext initialization on first user gesture
  }

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;
      
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setBpm(newBpm: number) {
    this.bpm = Math.max(40, Math.min(220, newBpm));
  }

  public getBpm(): number {
    return this.bpm;
  }

  public setTracks(tracks: TrackSlot[]) {
    this.activeTracks = tracks;
  }

  public setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }

  public onStepChange(cb: (step: number, totalSteps: number) => void) {
    this.onStepChangeCallbacks.push(cb);
  }

  public onPlayStateChange(cb: (isPlaying: boolean) => void) {
    this.onPlayStateChangeCallbacks.push(cb);
  }

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(32);
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public isEnginePlaying(): boolean {
    return this.isPlaying;
  }

  public play() {
    this.init();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextStepTime = this.ctx!.currentTime + 0.05;
    this.startTime = this.ctx!.currentTime;
    
    this.onPlayStateChangeCallbacks.forEach(cb => cb(true));
    this.runScheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.currentStep = 0;
    this.previewLoop = null;
    this.previewSoloOnly = false;
    this.onPlayStateChangeCallbacks.forEach(cb => cb(false));
    this.onStepChangeCallbacks.forEach(cb => cb(0, this.totalSteps));
  }

  public pause() {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.onPlayStateChangeCallbacks.forEach(cb => cb(false));
  }

  /**
   * Preview a candidate loop standalone or with the project
   */
  public startPreview(loop: LoopObject, soloOnly: boolean = true) {
    this.init();
    this.previewLoop = loop;
    this.previewSoloOnly = soloOnly;
    if (!this.isPlaying) {
      this.play();
    }
  }

  public stopPreview() {
    this.previewLoop = null;
    this.previewSoloOnly = false;
  }

  public getPreviewLoop(): LoopObject | null {
    return this.previewLoop;
  }

  private runScheduler() {
    if (!this.isPlaying || !this.ctx) return;

    while (this.nextStepTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.advanceStep();
    }

    this.schedulerTimer = window.setTimeout(() => this.runScheduler(), this.lookahead);
  }

  private advanceStep() {
    const secondsPerBeat = 60.0 / this.bpm;
    const secondsPerStep = secondsPerBeat / 4.0; // 16th notes
    this.nextStepTime += secondsPerStep;
    this.currentStep = (this.currentStep + 1) % this.totalSteps;
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;

    // Trigger UI position update
    setTimeout(() => {
      if (this.isPlaying) {
        this.onStepChangeCallbacks.forEach(cb => cb(step, this.totalSteps));
      }
    }, Math.max(0, (time - this.ctx.currentTime) * 1000));

    // Case 1: Preview Solo Loop only
    if (this.previewLoop && this.previewSoloOnly) {
      this.synthesizeLoopStep(this.previewLoop, step, time, 1.0, 0);
      return;
    }

    // Case 2: Multi-track Project Playback
    const hasSolo = this.activeTracks.some(t => t.isSolo && t.loop);

    this.activeTracks.forEach(track => {
      if (!track.loop || track.isMuted) return;
      if (hasSolo && !track.isSolo) return;

      this.synthesizeLoopStep(track.loop, step, time, track.volume, track.pan);
    });

    // If previewing WITH project, overlay candidate loop
    if (this.previewLoop && !this.previewSoloOnly) {
      this.synthesizeLoopStep(this.previewLoop, step, time, 0.95, 0);
    }
  }

  /**
   * Procedural real-time loop synthesizer
   */
  private synthesizeLoopStep(loop: LoopObject, step: number, time: number, trackVol: number, pan: number) {
    if (!this.ctx || !this.masterGain) return;

    const synthType = loop.audio.synthType || this.inferSynthType(loop);
    const key = loop.key;
    const scale = loop.scale;
    const barStep = step % 16; // 16 steps per bar
    const bar = Math.floor(step / 16); // 0 to 3

    // Create track level gain & panner
    const trackGain = this.ctx.createGain();
    trackGain.gain.setValueAtTime(trackVol * 0.7, time);

    let outputNode: AudioNode = trackGain;
    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, time);
      trackGain.connect(panner);
      outputNode = panner;
    }
    outputNode.connect(this.masterGain);

    // Instrument Synthesizers
    switch (synthType) {
      case 'piano':
      case 'rhodes':
        this.playPianoChord(key, scale, barStep, bar, time, trackGain);
        break;

      case 'pluck':
      case 'lead':
        this.playPluckMelody(key, scale, barStep, bar, time, trackGain);
        break;

      case 'pad':
        this.playAmbientPad(key, scale, barStep, time, trackGain);
        break;

      case '808':
      case 'sub':
        this.play808Bass(key, scale, barStep, bar, time, trackGain);
        break;

      case 'synthbass':
        this.playSynthBass(key, scale, barStep, bar, time, trackGain);
        break;

      case 'drums_trap':
        this.playTrapDrums(barStep, bar, time, trackGain);
        break;

      case 'drums_drill':
        this.playDrillDrums(barStep, bar, time, trackGain);
        break;

      case 'drums_afro':
        this.playAfroDrums(barStep, bar, time, trackGain);
        break;

      case 'drums_boombap':
        this.playBoomBapDrums(barStep, bar, time, trackGain);
        break;

      case 'drums_house':
        this.playHouseDrums(barStep, bar, time, trackGain);
        break;

      case 'hats':
        this.playHiHats(barStep, bar, time, trackGain);
        break;

      case 'perc':
        this.playPercussion(barStep, bar, time, trackGain);
        break;

      case 'vocal_chop':
        this.playVocalChop(key, barStep, time, trackGain);
        break;

      case 'riser':
        if (step >= 48) this.playRiser(step - 48, time, trackGain);
        break;

      case 'impact':
        if (step === 0) this.playImpact(time, trackGain);
        break;

      case 'texture':
        if (barStep === 0) this.playTexture(time, trackGain);
        break;
    }
  }

  private inferSynthType(loop: LoopObject): string {
    const role = loop.role.toLowerCase();
    const inst = loop.instrument.toLowerCase();
    const genre = loop.subgenre.toLowerCase();

    if (role.includes('808') || inst.includes('808')) return '808';
    if (role.includes('bass') || inst.includes('bass')) return 'synthbass';
    if (role.includes('drum') || role.includes('kick') || role.includes('snare')) {
      if (genre.includes('drill')) return 'drums_drill';
      if (genre.includes('afro') || genre.includes('amapiano')) return 'drums_afro';
      if (genre.includes('boom') || genre.includes('lo-fi')) return 'drums_boombap';
      if (genre.includes('house') || genre.includes('techno')) return 'drums_house';
      return 'drums_trap';
    }
    if (role.includes('hat')) return 'hats';
    if (role.includes('perc')) return 'perc';
    if (role.includes('pad')) return 'pad';
    if (role.includes('lead') || role.includes('pluck') || role.includes('bell') || role.includes('arpeggio')) return 'pluck';
    if (role.includes('vocal')) return 'vocal_chop';
    if (role.includes('riser')) return 'riser';
    if (role.includes('impact')) return 'impact';
    if (role.includes('texture') || role.includes('ambience')) return 'texture';
    return 'piano';
  }

  // --- SYNTHESIZER IMPLEMENTATIONS ---

  private playPianoChord(key: string, scale: string, barStep: number, bar: number, time: number, dest: GainNode) {
    if (barStep !== 0 && barStep !== 6 && barStep !== 12) return;
    if (!this.ctx) return;

    // Harmonic chord progressions (i - VI - III - VII in minor, I - V - vi - IV in major)
    const chords = scale === 'minor'
      ? [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 21]]
      : [[0, 4, 7, 11], [7, 11, 14, 18], [9, 12, 16, 19], [5, 9, 12, 16]];

    const chord = chords[bar % chords.length];
    const baseFreq = NOTE_FREQS[`${key}3`] || 185.0;

    chord.forEach((semi, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();

      const freq = baseFreq * Math.pow(2, semi / 12);
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, time);
      filter.frequency.exponentialRampToValueAtTime(600, time + 0.9);

      const noteDuration = barStep === 12 ? 0.45 : 0.85;
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.22, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(time);
      osc.stop(time + noteDuration);
    });
  }

  private playPluckMelody(key: string, scale: string, barStep: number, bar: number, time: number, dest: GainNode) {
    // Melodic arpeggio patterns on 16th notes
    const activeSteps = [0, 3, 6, 8, 10, 13, 14];
    if (!activeSteps.includes(barStep)) return;
    if (!this.ctx) return;

    const baseFreq = NOTE_FREQS[`${key}4`] || 369.99;
    const scaleIntervals = scale === 'minor' ? [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17] : [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17];
    const noteIdx = (barStep * 2 + bar * 3) % scaleIntervals.length;
    const freq = baseFreq * Math.pow(2, scaleIntervals[noteIdx] / 12);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3800, time);
    filter.frequency.exponentialRampToValueAtTime(300, time + 0.22);
    filter.Q.setValueAtTime(4, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.18, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.28);
  }

  private playAmbientPad(key: string, scale: string, barStep: number, time: number, dest: GainNode) {
    if (barStep !== 0) return;
    if (!this.ctx) return;

    const baseFreq = NOTE_FREQS[`${key}3`] || 185.0;
    const notes = [0, 7, scale === 'minor' ? 15 : 16];

    notes.forEach((semi) => {
      const osc = this.ctx!.createOscillator();
      const osc2 = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();

      const freq = baseFreq * Math.pow(2, semi / 12);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 1.004, time); // warm detune

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, time);
      filter.frequency.linearRampToValueAtTime(1400, time + 1.2);
      filter.frequency.linearRampToValueAtTime(700, time + 2.4);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.12, time + 0.5);
      gain.gain.linearRampToValueAtTime(0.001, time + 2.4);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(time);
      osc2.start(time);
      osc.stop(time + 2.5);
      osc2.stop(time + 2.5);
    });
  }

  private play808Bass(key: string, scale: string, barStep: number, bar: number, time: number, dest: GainNode) {
    // Trap 808 pattern with pitch slide
    const hitSteps = [0, 6, 10, 14];
    if (!hitSteps.includes(barStep)) return;
    if (!this.ctx) return;

    const baseFreq = NOTE_FREQS[`${key}2`] || 92.50;
    const semitone = (barStep === 10 ? 3 : (barStep === 14 ? 5 : 0));
    const freq = (baseFreq / 2) * Math.pow(2, semitone / 12);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const shaper = this.ctx.createWaveShaper();

    // Soft saturation curve for 808 grit
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; ++i) {
      const x = (i * 2) / 256 - 1;
      curve[i] = (Math.PI + 5) * x / (Math.PI + 5 * Math.abs(x));
    }
    shaper.curve = curve;

    osc.type = 'sine';
    // Initial pitch drop attack for kick punch
    osc.frequency.setValueAtTime(freq * 1.8, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.04);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.38, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.55);

    osc.connect(shaper);
    shaper.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.6);
  }

  private playSynthBass(key: string, scale: string, barStep: number, bar: number, time: number, dest: GainNode) {
    const hits = [0, 3, 6, 8, 12, 14];
    if (!hits.includes(barStep)) return;
    if (!this.ctx) return;

    const baseFreq = NOTE_FREQS[`${key}2`] || 92.50;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + 0.18);
    filter.Q.setValueAtTime(6, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playTrapDrums(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;

    // Kick on 0, 8, 11 (in 3rd bar)
    if (barStep === 0 || barStep === 8 || (bar === 2 && barStep === 11)) {
      this.playSyntheticKick(time, dest);
    }
    // Trap Clap/Snare on step 4 & 12 (beat 2 & 4 in half-time)
    if (barStep === 4 || barStep === 12) {
      this.playTrapClap(time, dest);
    }
    // Trap Hi-Hats: rolling 16ths with 32nd triplet rolls at bar ends
    if (barStep % 2 === 0 || (barStep >= 12 && bar === 3)) {
      this.playSyntheticHat(time, dest, barStep >= 12 ? 0.04 : 0.07);
    }
  }

  private playDrillDrums(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    // Drill Kick syncopation (0, 6, 12, 15)
    if (barStep === 0 || barStep === 6 || barStep === 12 || (barStep === 15 && bar % 2 === 1)) {
      this.playSyntheticKick(time, dest);
    }
    // Drill Snare on 6 & 14
    if (barStep === 6 || barStep === 14) {
      this.playTrapSnare(time, dest);
    }
    // Drill stutter hi-hats
    if (barStep % 3 === 0 || barStep % 2 === 0) {
      this.playSyntheticHat(time, dest, 0.04);
    }
  }

  private playAfroDrums(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    // Afrobeat 4/4 Kick on every quarter note
    if (barStep === 0 || barStep === 4 || barStep === 8 || barStep === 12) {
      this.playSyntheticKick(time, dest);
    }
    // Syncopated rimshot/clave (3, 6, 10, 12, 14)
    if ([3, 6, 10, 12, 14].includes(barStep)) {
      this.playRimshot(time, dest);
    }
    // Shaker groove on 16th triplets
    this.playSyntheticHat(time, dest, 0.035, 0.12);
  }

  private playBoomBapDrums(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    if (barStep === 0 || barStep === 10 || (bar === 1 && barStep === 8)) {
      this.playSyntheticKick(time, dest);
    }
    if (barStep === 4 || barStep === 12) {
      this.playFatSnare(time, dest);
    }
    if (barStep % 2 === 0) {
      this.playSyntheticHat(time, dest, 0.06);
    }
  }

  private playHouseDrums(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    // 4-on-the-floor
    if (barStep === 0 || barStep === 4 || barStep === 8 || barStep === 12) {
      this.playSyntheticKick(time, dest);
    }
    // Clap on 4 & 12
    if (barStep === 4 || barStep === 12) {
      this.playTrapClap(time, dest);
    }
    // Open hat on 2, 6, 10, 14
    if (barStep === 2 || barStep === 6 || barStep === 10 || barStep === 14) {
      this.playOpenHat(time, dest);
    }
  }

  private playHiHats(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    const isRoll = barStep >= 12 && bar % 2 === 1;
    this.playSyntheticHat(time, dest, isRoll ? 0.03 : 0.06, isRoll ? 0.22 : 0.15);
  }

  private playPercussion(barStep: number, bar: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    if ([2, 7, 11, 15].includes(barStep)) {
      this.playBongoHit(time, dest, barStep === 7 || barStep === 15);
    }
  }

  private playVocalChop(key: string, barStep: number, time: number, dest: GainNode) {
    if (![0, 6, 12].includes(barStep)) return;
    if (!this.ctx) return;

    const baseFreq = NOTE_FREQS[`${key}4`] || 369.99;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter1 = this.ctx.createBiquadFilter();
    const filter2 = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq * (barStep === 6 ? 1.25 : 1.0), time);

    // Formant filter for vocal "ah/oh" sound
    filter1.type = 'bandpass';
    filter1.frequency.setValueAtTime(800, time);
    filter1.Q.setValueAtTime(6, time);

    filter2.type = 'bandpass';
    filter2.frequency.setValueAtTime(1400, time);
    filter2.Q.setValueAtTime(4, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.2, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    osc.connect(filter1);
    osc.connect(filter2);
    filter1.connect(gain);
    filter2.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.3);
  }

  private playRiser(stepProgress: number, time: number, dest: GainNode) {
    if (!this.ctx) return;
    const noise = this.createNoiseBufferNode();
    if (!noise) return;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'bandpass';
    const startFreq = 200 + stepProgress * 200;
    filter.frequency.setValueAtTime(startFreq, time);
    filter.Q.setValueAtTime(5, time);

    gain.gain.setValueAtTime(0.01 + stepProgress * 0.015, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 0.16);
  }

  private playImpact(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, time);
    osc.frequency.exponentialRampToValueAtTime(30, time + 1.2);

    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 1.4);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 1.5);
  }

  private playTexture(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const noise = this.createNoiseBufferNode();
    if (!noise) return;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, time);
    filter.Q.setValueAtTime(1.5, time);

    gain.gain.setValueAtTime(0.03, time);
    gain.gain.linearRampToValueAtTime(0.001, time + 2.0);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 2.1);
  }

  // --- DRUM SOUND GENERATORS ---

  private playSyntheticKick(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

    gain.gain.setValueAtTime(0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.3);
  }

  private playTrapClap(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const noise = this.createNoiseBufferNode();
    if (!noise) return;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, time);
    filter.Q.setValueAtTime(2.5, time);

    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 0.2);
  }

  private playTrapSnare(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const noise = this.createNoiseBufferNode();
    const noiseGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.08);

    oscGain.gain.setValueAtTime(0.25, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    osc.connect(oscGain);
    oscGain.connect(dest);

    if (noise) {
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1500, time);
      noiseGain.gain.setValueAtTime(0.28, time);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(dest);
      noise.start(time);
      noise.stop(time + 0.18);
    }

    osc.start(time);
    osc.stop(time + 0.15);
  }

  private playFatSnare(time: number, dest: GainNode) {
    this.playTrapSnare(time, dest);
  }

  private playSyntheticHat(time: number, dest: GainNode, decay: number = 0.06, vol: number = 0.18) {
    if (!this.ctx) return;
    const noise = this.createNoiseBufferNode();
    if (!noise) return;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + decay + 0.02);
  }

  private playOpenHat(time: number, dest: GainNode) {
    this.playSyntheticHat(time, dest, 0.28, 0.22);
  }

  private playRimshot(time: number, dest: GainNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, time);
    osc.frequency.exponentialRampToValueAtTime(250, time + 0.04);

    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.07);
  }

  private playBongoHit(time: number, dest: GainNode, high: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const f = high ? 420 : 280;
    osc.frequency.setValueAtTime(f, time);
    osc.frequency.exponentialRampToValueAtTime(f * 0.7, time + 0.08);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.12);
  }

  private createNoiseBufferNode(): AudioBufferSourceNode | null {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    return whiteNoise;
  }
}

// Global Singleton Audio Engine Instance
export const audioEngine = new LoopFlowAudioEngine();
