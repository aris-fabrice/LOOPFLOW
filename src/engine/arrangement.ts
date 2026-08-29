import { LoopObject, SectionType, SongArrangement, SongArrangementBlock } from '../types/loop';

export interface ArrangementTemplate {
  name: string;
  description: string;
  totalBars: number;
  sections: { section: SectionType; bars: number; targetEnergy: number }[];
}

export const SONG_TEMPLATES: ArrangementTemplate[] = [
  {
    name: 'Modern Trap / Hip-Hop (Standard)',
    description: 'Structure classique Trap avec montée en tension Verse -> Pre -> Chorus percutant',
    totalBars: 88,
    sections: [
      { section: 'Intro', bars: 4, targetEnergy: 3 },
      { section: 'Verse', bars: 16, targetEnergy: 6 },
      { section: 'Pre-Chorus', bars: 8, targetEnergy: 7 },
      { section: 'Chorus', bars: 16, targetEnergy: 9 },
      { section: 'Verse', bars: 16, targetEnergy: 6 },
      { section: 'Chorus', bars: 16, targetEnergy: 10 },
      { section: 'Bridge', bars: 8, targetEnergy: 5 },
      { section: 'Outro', bars: 4, targetEnergy: 2 },
    ]
  },
  {
    name: 'UK Drill / Dark Trap (Fast Flow)',
    description: 'Arrangement dynamique et resserré avec drop direct et transitions courtes',
    totalBars: 64,
    sections: [
      { section: 'Intro', bars: 4, targetEnergy: 4 },
      { section: 'Chorus', bars: 16, targetEnergy: 10 },
      { section: 'Verse', bars: 16, targetEnergy: 7 },
      { section: 'Chorus', bars: 16, targetEnergy: 10 },
      { section: 'Breakdown', bars: 8, targetEnergy: 4 },
      { section: 'Outro', bars: 4, targetEnergy: 2 },
    ]
  },
  {
    name: 'Amapiano / Afrobeats (Groove Journey)',
    description: 'Progression d’énergie en vagues avec log-drums et percussions polyrythmiques',
    totalBars: 96,
    sections: [
      { section: 'Intro', bars: 8, targetEnergy: 4 },
      { section: 'Verse', bars: 16, targetEnergy: 6 },
      { section: 'Chorus', bars: 16, targetEnergy: 8 },
      { section: 'Verse', bars: 16, targetEnergy: 7 },
      { section: 'Chorus', bars: 24, targetEnergy: 9 },
      { section: 'Breakdown', bars: 8, targetEnergy: 5 },
      { section: 'Outro', bars: 8, targetEnergy: 3 },
    ]
  }
];

/**
 * Builds full Song Arrangement matching section energy & variations
 */
export function buildSongArrangement(
  template: ArrangementTemplate,
  activeLoops: Record<string, LoopObject>,
  allLoops: LoopObject[]
): SongArrangement {
  const blocks: SongArrangementBlock[] = template.sections.map((sec, idx) => {
    const trackLoops: Record<string, LoopObject | null> = {};

    Object.entries(activeLoops).forEach(([role, baseLoop]) => {
      // Logic for what instruments play during which section
      let shouldPlay = true;

      if (sec.section === 'Intro') {
        shouldPlay = ['Melody', 'Texture', 'Pad', 'Chords'].includes(role);
      } else if (sec.section === 'Verse') {
        shouldPlay = ['Melody', 'Drums', '808', 'Percussion', 'Hi-Hat'].includes(role);
      } else if (sec.section === 'Pre-Chorus') {
        shouldPlay = ['Chords', 'Pad', 'Percussion', 'Hi-Hat', 'Riser', 'Vocal Hook'].includes(role);
      } else if (sec.section === 'Chorus') {
        shouldPlay = true; // All elements
      } else if (sec.section === 'Bridge' || sec.section === 'Breakdown') {
        shouldPlay = ['Melody', 'Pad', 'Sub Bass', 'Vocal Chop', 'Texture'].includes(role);
      } else if (sec.section === 'Outro') {
        shouldPlay = ['Melody', 'Texture', 'Pad', 'Impact'].includes(role);
      }

      if (shouldPlay) {
        // Pick smart variation if available in the same family
        const familyVariants = allLoops.filter(
          l => l.familyId === baseLoop.familyId && l.role === baseLoop.role
        );
        
        let selectedVariant = baseLoop;
        if (sec.section === 'Chorus' && familyVariants.some(v => v.variation.includes('Full') || v.variation.includes('Main'))) {
          selectedVariant = familyVariants.find(v => v.variation.includes('Full')) || baseLoop;
        } else if (sec.section === 'Verse' && familyVariants.some(v => v.variation.includes('Variation') || v.variation.includes('B'))) {
          selectedVariant = familyVariants.find(v => v.variation.includes('Variation')) || baseLoop;
        } else if (sec.section === 'Bridge' && familyVariants.some(v => v.variation.includes('Simplified') || v.variation.includes('D'))) {
          selectedVariant = familyVariants.find(v => v.variation.includes('Simplified')) || baseLoop;
        }

        trackLoops[role] = selectedVariant;
      } else {
        trackLoops[role] = null;
      }
    });

    return {
      id: `block-${idx}-${sec.section}`,
      section: sec.section,
      bars: sec.bars,
      energyLevel: sec.targetEnergy,
      trackLoops
    };
  });

  return {
    id: `arr-${Date.now()}`,
    name: `${template.name} Arrangement`,
    blocks,
    totalBars: template.totalBars
  };
}
