import { LoopObject, ProjectContext, LoopRoleType, CompatibilityTier } from '../types/loop';
import { calculateCompatibility } from './compatibility';

export interface ScoredLoop {
  loop: LoopObject;
  score: number;
  tier: CompatibilityTier;
  notes: string[];
  keyRelationship: string;
}

export interface RecommendationResult {
  role: LoopRoleType;
  perfectMatches: ScoredLoop[];
  strongMatches: ScoredLoop[];
  goodMatches: ScoredLoop[];
  experimentalMatches: ScoredLoop[];
  notRecommended: ScoredLoop[];
}

/**
 * Gets ranked recommendations for missing project roles or all candidates
 */
export function getRecommendedLoopsForProject(
  allLoops: LoopObject[],
  project: ProjectContext,
  filterRole?: LoopRoleType
): ScoredLoop[] {
  return allLoops
    .filter(loop => !filterRole || loop.role === filterRole)
    .map(loop => {
      const comp = calculateCompatibility(loop, project);
      return {
        loop,
        score: comp.totalScore,
        tier: comp.tier,
        notes: comp.notes,
        keyRelationship: comp.keyRelationship
      };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * Finds alternative replacement loops for a specific track slot
 */
export function getReplacementLoops(
  allLoops: LoopObject[],
  currentLoop: LoopObject,
  project: ProjectContext
): ScoredLoop[] {
  return allLoops
    .filter(l => l.id !== currentLoop.id && l.role === currentLoop.role)
    .map(loop => {
      const comp = calculateCompatibility(loop, project);
      return {
        loop,
        score: comp.totalScore,
        tier: comp.tier,
        notes: comp.notes,
        keyRelationship: comp.keyRelationship
      };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * Mutates a loop (same BPM, genre, groove, energy, but different musical movement/variation)
 */
export function getMutations(
  allLoops: LoopObject[],
  currentLoop: LoopObject,
  project: ProjectContext
): LoopObject[] {
  // First search same family variations
  const familyVariations = allLoops.filter(
    l => l.familyId === currentLoop.familyId && l.id !== currentLoop.id
  );
  if (familyVariations.length > 0) {
    return familyVariations;
  }

  // Second search same role, same genre, close energy/groove
  return allLoops.filter(
    l => l.id !== currentLoop.id &&
         l.role === currentLoop.role &&
         l.genre === currentLoop.genre &&
         Math.abs((l.dna?.energy ?? 5) - (currentLoop.dna?.energy ?? 5)) <= 2 &&
         Math.abs((l.dna?.groove ?? 7) - (currentLoop.dna?.groove ?? 7)) <= 2
  );
}

/**
 * Automated "One Click Beat" generator (⚡ BUILD BEAT)
 */
export function generateOneClickBeat(
  allLoops: LoopObject[],
  project: ProjectContext
): Record<string, LoopObject> {
  const selected: Record<string, LoopObject> = {};
  const neededRoles: LoopRoleType[] = ['Melody', 'Chords', 'Drums', '808', 'Percussion', 'FX'];

  // Step 1: Find best melody
  const melodies = getRecommendedLoopsForProject(allLoops, project, 'Melody');
  if (melodies.length > 0) {
    selected['Melody'] = melodies[0].loop;
  }

  // Step 2: Progressively select matching roles that maximize family/cohesion
  neededRoles.slice(1).forEach(role => {
    const candidates = getRecommendedLoopsForProject(allLoops, project, role);
    if (candidates.length > 0) {
      // Prioritize same family as melody if available
      const melodyFamily = selected['Melody']?.familyId;
      const sameFamily = candidates.find(c => c.loop.familyId === melodyFamily);
      selected[role] = sameFamily ? sameFamily.loop : candidates[0].loop;
    }
  });

  return selected;
}
