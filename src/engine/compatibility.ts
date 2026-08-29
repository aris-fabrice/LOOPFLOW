import { 
  LoopObject, 
  ProjectContext, 
  CompatibilityScoreBreakdown, 
  CompatibilityTier, 
  MusicalKey, 
  MusicalScale,
  FlowScoreMetrics
} from '../types/loop';

// Chromatic scale note index mapping
const NOTE_MAP: Record<MusicalKey, number> = {
  'C': 0, 'C#': 1, 'Db': 1,
  'D': 2, 'D#': 3, 'Eb': 3,
  'E': 4,
  'F': 5, 'F#': 6, 'Gb': 6,
  'G': 7, 'G#': 8, 'Ab': 8,
  'A': 9, 'A#': 10, 'Bb': 10,
  'B': 11
};

// Camelot representation for Circle of Fifths matching
// Minor scales (A-wheel) & Major scales (B-wheel)
function getCamelotPosition(key: MusicalKey, scale: MusicalScale): { number: number; letter: 'A' | 'B' } {
  const noteIndex = NOTE_MAP[key] ?? 0;
  
  if (scale === 'minor') {
    // Relative minor to Camelot A
    // Abm = 1A (8), Ebm = 2A (3), Bbm = 3A (10), Fm = 4A (5), Cm = 5A (0), Gm = 6A (7), Dm = 7A (2), Am = 8A (9), Em = 9A (4), Bm = 10A (11), F#m = 11A (6), C#m = 12A (1)
    const minorCamelotMap: Record<number, number> = {
      8: 1, 3: 2, 10: 3, 5: 4, 0: 5, 7: 6, 2: 7, 9: 8, 4: 9, 11: 10, 6: 11, 1: 12
    };
    return { number: minorCamelotMap[noteIndex] ?? 1, letter: 'A' };
  } else {
    // Major to Camelot B
    // B = 1B, F# = 2B, Db = 3B, Ab = 4B, Eb = 5B, Bb = 6B, F = 7B, C = 8B, G = 9B, D = 10B, A = 11B, E = 12B
    const majorCamelotMap: Record<number, number> = {
      11: 1, 6: 2, 1: 3, 8: 4, 3: 5, 10: 6, 5: 7, 0: 8, 7: 9, 2: 10, 9: 11, 4: 12
    };
    return { number: majorCamelotMap[noteIndex] ?? 1, letter: 'B' };
  }
}

/**
 * Calculates musical key harmonic compatibility
 */
export function calculateKeyCompatibility(
  projKey: MusicalKey,
  projScale: MusicalScale,
  loopKey: MusicalKey,
  loopScale: MusicalScale
): { score: number; relationship: string; transposeSteps?: number } {
  const pNote = NOTE_MAP[projKey] ?? 0;
  const lNote = NOTE_MAP[loopKey] ?? 0;
  const pCamelot = getCamelotPosition(projKey, projScale);
  const lCamelot = getCamelotPosition(loopKey, loopScale);

  // Exact Match
  if (pNote === lNote && projScale === loopScale) {
    return { score: 20, relationship: 'Identique (Tonalité Native)' };
  }

  // Relative Major / Minor (e.g. F# minor <-> A major, same Camelot number: 11A and 11B)
  if (pCamelot.number === lCamelot.number && pCamelot.letter !== lCamelot.letter) {
    return { score: 19, relationship: `Relative ${loopScale === 'major' ? 'Majeure' : 'Mineure'} Harmonique` };
  }

  // Circle of Fifths +/- 1 hour (e.g. 11A with 10A or 12A)
  const diff = Math.abs(pCamelot.number - lCamelot.number);
  const circularDiff = Math.min(diff, 12 - diff);

  if (pCamelot.letter === lCamelot.letter && circularDiff === 1) {
    return { score: 17, relationship: 'Quinte / Quarte Voisine (Cercle des Quintes)' };
  }

  if (pCamelot.letter !== lCamelot.letter && circularDiff === 1) {
    return { score: 15, relationship: 'Modulation Harmonique Compatible' };
  }

  // Calculate transpose distance
  let semitoneDiff = (lNote - pNote) % 12;
  if (semitoneDiff > 6) semitoneDiff -= 12;
  if (semitoneDiff < -6) semitoneDiff += 12;

  if (Math.abs(semitoneDiff) <= 2) {
    return { 
      score: 11, 
      relationship: `Transposition légère (${semitoneDiff > 0 ? '+' : ''}${semitoneDiff} demi-tons)`,
      transposeSteps: -semitoneDiff
    };
  }

  return { 
    score: 4, 
    relationship: `Tonalité Dissonante (${semitoneDiff > 0 ? '+' : ''}${semitoneDiff} st)`,
    transposeSteps: -semitoneDiff
  };
}

/**
 * Calculates complete 10-criteria Compatibility Score (0 - 100)
 */
export function calculateCompatibility(
  loop: LoopObject,
  project: ProjectContext
): CompatibilityScoreBreakdown {
  const notes: string[] = [];

  // 1. BPM Score (Max 15)
  const bpmDiff = Math.abs(loop.bpm - project.bpm);
  let bpmScore = 15;
  let stretchRecommended = false;

  if (bpmDiff === 0) {
    bpmScore = 15;
    notes.push('Tempo natif identique (100% sync)');
  } else if (bpmDiff <= 2) {
    bpmScore = 14;
    notes.push(`Écart tempo minime (±${bpmDiff} BPM)`);
  } else if (bpmDiff <= 5) {
    bpmScore = 12;
    stretchRecommended = true;
    notes.push(`Time-stretch léger conseillé (±${bpmDiff} BPM)`);
  } else if (bpmDiff <= 12) {
    bpmScore = 8;
    stretchRecommended = true;
    notes.push(`Time-stretch requis (±${bpmDiff} BPM)`);
  } else {
    bpmScore = 2;
    stretchRecommended = true;
    notes.push(`Tempo éloigné (${loop.bpm} vs ${project.bpm} BPM)`);
  }

  // 2. Key Score (Max 20)
  const keyComp = calculateKeyCompatibility(project.key, project.scale, loop.key, loop.scale);
  const keyScore = keyComp.score;
  notes.push(`${keyComp.relationship} [${loop.key}${loop.scale === 'minor' ? 'm' : ''}]`);

  // 3. Genre & Subgenre Score (Max 15)
  let genreScore = 5;
  if (loop.subgenre === project.subgenre) {
    genreScore = 15;
    notes.push(`Sous-genre exact : ${loop.subgenre}`);
  } else if (loop.genre === project.genre) {
    genreScore = 12;
    notes.push(`Même univers de production (${loop.genre})`);
  } else {
    // Compatible crossover genres (e.g. Hip-Hop + Afro, R&B + Hip-Hop)
    const compatiblePairs: Record<string, string[]> = {
      'Hip-Hop': ['Afro', 'R&B', 'Electronic'],
      'Afro': ['Hip-Hop', 'Pop', 'R&B'],
      'R&B': ['Hip-Hop', 'Afro', 'Pop'],
      'Electronic': ['Pop', 'Hip-Hop']
    };
    if (compatiblePairs[project.genre]?.includes(loop.genre)) {
      genreScore = 9;
      notes.push(`Crossover stylistique intéressant (${project.genre} + ${loop.genre})`);
    } else {
      genreScore = 3;
      notes.push(`Contraste de genre (${loop.genre})`);
    }
  }

  // 4. Role & Frequency clash prevention (Max 10)
  let roleScore = 10;
  const activeTracks = project.tracks.filter(t => t.loop !== null);
  const loopFreq = loop.dna?.frequencyRole || 'MID';
  const hasMatchingRole = activeTracks.some(t => t.role === loop.role);
  const hasSubBass = activeTracks.some(t => (t.loop?.dna?.frequencyRole || 'MID') === 'SUB');
  
  if (loopFreq === 'SUB' && hasSubBass) {
    roleScore = 3;
    notes.push('⚠️ Risque de conflit de fréquences Sub (Basse/808 en double)');
  } else if (hasMatchingRole) {
    roleScore = 6;
    notes.push(`Rôle ${loop.role} déjà présent dans l'arrangement`);
  } else {
    roleScore = 10;
    notes.push(`Rôle ${loop.role} complète l'espace sonore`);
  }

  // 5. Mood Score (Max 10)
  let moodScore = 5;
  const loopMoods = Array.isArray(loop.dna?.mood) ? loop.dna.mood : [];
  const projectMood = (project.mood || '').toLowerCase();
  const moodOverlap = loopMoods.some(m => typeof m === 'string' && m.toLowerCase() === projectMood);
  if (moodOverlap) {
    moodScore = 10;
    notes.push(`Mood aligné (${project.mood})`);
  } else {
    // Compatible moods
    const darkMoods = ['dark', 'mysterious', 'aggressive', 'tense', 'cold'];
    const chillMoods = ['chill', 'dreamy', 'smooth', 'warm', 'relaxed'];
    const pDark = darkMoods.includes(projectMood);
    const lDark = loopMoods.some(m => typeof m === 'string' && darkMoods.includes(m.toLowerCase()));
    
    if (pDark === lDark) {
      moodScore = 8;
      notes.push(`Ambiance harmonique compatible`);
    } else {
      moodScore = 4;
      notes.push(`Teinte émotionnelle différente`);
    }
  }

  // 6. Energy Score (Max 10)
  const loopEnergy = loop.dna?.energy ?? 5;
  const targetEnergy = project.targetEnergy ?? 5;
  const energyDiff = Math.abs(loopEnergy - targetEnergy);
  let energyScore = 10;
  if (energyDiff <= 1) {
    energyScore = 10;
  } else if (energyDiff <= 2) {
    energyScore = 8;
  } else if (energyDiff <= 4) {
    energyScore = 5;
  } else {
    energyScore = 2;
    notes.push(`Énergie contrastée (${loopEnergy}/10 vs ${targetEnergy}/10)`);
  }

  // 7. Groove & Swing Score (Max 5)
  let grooveScore = 5;
  const activeGrooveAverage = activeTracks.length > 0
    ? activeTracks.reduce((acc, t) => acc + (t.loop?.dna?.groove ?? 7), 0) / activeTracks.length
    : 7;
  const loopGroove = loop.dna?.groove ?? 7;
  const grooveDiff = Math.abs(loopGroove - activeGrooveAverage);
  if (grooveDiff <= 1.5) {
    grooveScore = 5;
  } else if (grooveDiff <= 3) {
    grooveScore = 3;
  } else {
    grooveScore = 1;
    notes.push('Groove/Pocket rythmique décalé');
  }

  // 8. Density Score (Max 5)
  let densityScore = 5;
  const loopDensity = loop.dna?.density ?? 5;
  const currentTotalDensity = activeTracks.reduce((acc, t) => acc + (t.loop?.dna?.density ?? 0), 0);
  if (currentTotalDensity + loopDensity > 28) {
    densityScore = 2;
    notes.push('⚠️ Arrangement dense : risque de surchage sonore');
  } else {
    densityScore = 5;
  }

  // 9. Structure & Section Suitability (Max 5)
  let structureScore = 5;
  const sectionKey = project.activeSection ? (project.activeSection.toLowerCase().replace('-', '') as keyof typeof loop.sections) : undefined;
  if (!loop.sections || (sectionKey && loop.sections[sectionKey] !== false)) {
    structureScore = 5;
    notes.push(`Adapté à la section ${project.activeSection}`);
  } else {
    structureScore = 2;
    notes.push(`Moins courant pour la section ${project.activeSection}`);
  }

  // 10. Family Synergy Bonus (Max 5)
  let familyScore = 0;
  const activeFamily = activeTracks.find(t => t.loop?.familyId === loop.familyId);
  if (activeFamily) {
    familyScore = 5;
    notes.push(`✨ Famille commune (${loop.familyName})`);
  } else {
    familyScore = 3;
  }

  const totalScore = Math.min(
    100,
    Math.round(
      bpmScore +
      keyScore +
      genreScore +
      roleScore +
      moodScore +
      energyScore +
      grooveScore +
      densityScore +
      structureScore +
      familyScore
    )
  );

  let tier: CompatibilityTier = 'INCOMPATIBLE';
  if (totalScore >= 90) tier = 'PERFECT';
  else if (totalScore >= 80) tier = 'STRONG';
  else if (totalScore >= 70) tier = 'GOOD';
  else if (totalScore >= 60) tier = 'EXPERIMENTAL';
  else tier = 'INCOMPATIBLE';

  return {
    bpmScore,
    keyScore,
    genreScore,
    roleScore,
    moodScore,
    energyScore,
    grooveScore,
    densityScore,
    structureScore,
    familyScore,
    totalScore,
    tier,
    notes,
    keyRelationship: keyComp.relationship,
    bpmDifference: loop.bpm - project.bpm,
    stretchRecommended,
    transposeSteps: keyComp.transposeSteps
  };
}

/**
 * Calculates overall Project Flow Score health matrix
 */
export function calculateProjectFlowScore(project: ProjectContext): FlowScoreMetrics {
  const activeTracks = project.tracks.filter(t => t.loop !== null);
  if (activeTracks.length === 0) {
    return {
      harmonyScore: 100,
      rhythmScore: 100,
      genreScore: 100,
      energyScore: 100,
      densityScore: 100,
      frequencyScore: 100,
      structureScore: 100,
      overallFlowScore: 100
    };
  }

  // Harmonic Cohesion
  const keyMatches = activeTracks.map(t => calculateKeyCompatibility(project.key, project.scale, t.loop!.key, t.loop!.scale).score);
  const harmonyScore = Math.round((keyMatches.reduce((a, b) => a + b, 0) / (keyMatches.length * 20)) * 100);

  // Rhythmic Cohesion (BPM & Groove stability)
  const bpmMatches = activeTracks.map(t => Math.max(0, 100 - Math.abs(t.loop!.bpm - project.bpm) * 5));
  const rhythmScore = Math.round(bpmMatches.reduce((a, b) => a + b, 0) / bpmMatches.length);

  // Genre Cohesion
  const genreMatches = activeTracks.map(t => t.loop!.genre === project.genre ? 100 : (t.loop!.subgenre === project.subgenre ? 100 : 75));
  const genreScore = Math.round(genreMatches.reduce((a, b) => a + b, 0) / genreMatches.length);

  // Frequency Space (no double subs, clear highs and lows)
  const freqCounts: Record<string, number> = {};
  activeTracks.forEach(t => {
    const f = t.loop?.dna?.frequencyRole || 'MID';
    freqCounts[f] = (freqCounts[f] || 0) + 1;
  });
  let freqPenalties = 0;
  if ((freqCounts['SUB'] || 0) > 1) freqPenalties += 25;
  if ((freqCounts['LOW'] || 0) > 2) freqPenalties += 15;
  const frequencyScore = Math.max(40, 100 - freqPenalties);

  // Density Balance
  const totalDensity = activeTracks.reduce((acc, t) => acc + (t.loop?.dna?.density ?? 5), 0);
  const densityScore = totalDensity > 28 ? Math.max(50, 100 - (totalDensity - 28) * 6) : 95;

  // Energy
  const energyAvg = activeTracks.reduce((acc, t) => acc + (t.loop?.dna?.energy ?? 5), 0) / activeTracks.length;
  const energyScore = Math.max(60, 100 - Math.round(Math.abs(energyAvg - (project.targetEnergy ?? 5)) * 6));

  // Structure
  const structureScore = 94;

  const overallFlowScore = Math.round(
    harmonyScore * 0.25 +
    rhythmScore * 0.20 +
    genreScore * 0.15 +
    frequencyScore * 0.15 +
    densityScore * 0.10 +
    energyScore * 0.10 +
    structureScore * 0.05
  );

  return {
    harmonyScore,
    rhythmScore,
    genreScore,
    energyScore,
    densityScore,
    frequencyScore,
    structureScore,
    overallFlowScore
  };
}
