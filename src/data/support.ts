/**
 * Sample content for the Support page (Figma "Support" 728:4061), transcribed
 * from the design. Sample only: the habitat profile, species count,
 * recommendations and tips will come from the person's profile and area.
 */
import purpleConeflower from '../assets/photos/purple-coneflower.png';
import newEnglandAster from '../assets/photos/new-england-aster-bloom.png';
import blackEyedSusan from '../assets/photos/black-eyed-susan.png';

export const HABITAT_PROFILE = {
  /** The habitats the person wants to create. */
  goals: ['Pollinator Habitat', 'Bird Habitat'],
  location: 'Pittsburgh, PA',
  habitatType: 'Garden',
  speciesFound: 12,
  speciesPossible: 245,
  /** "You want to see more of:" */
  wantMoreOf: ['Butterflies', 'Bees'],
};

export interface PlantRecommendation {
  id: string;
  commonName: string;
  scientificName: string;
  timeToFlower: string;
  attracts: string;
  photo: string;
}

export const PLANT_RECOMMENDATIONS: PlantRecommendation[] = [
  {
    id: 'purple-coneflower',
    commonName: 'Purple Coneflower',
    scientificName: 'Echinacea purpurea',
    timeToFlower: '2-3 years to flower',
    attracts: 'Attracts bees, butterflies, goldfinches',
    photo: purpleConeflower,
  },
  {
    id: 'new-england-aster',
    commonName: 'New England Aster',
    scientificName: 'Symphyotrichum novae-angliae',
    timeToFlower: '1-2  years to flower',
    attracts: 'Attracts bees, butterflies',
    photo: newEnglandAster,
  },
  {
    id: 'black-eyed-susan',
    commonName: 'Black-Eyed Susan',
    scientificName: 'Rudbeckia hirta',
    timeToFlower: '1-2  years to flower',
    attracts: 'Attracts bees, butterflies, goldfinches',
    photo: blackEyedSusan,
  },
];

export interface HabitatTip {
  title: string;
  details: string[];
}

export const HABITAT_TIPS: HabitatTip[] = [
  {
    title: 'Plant flowers in clusters',
    details: [
      'Usually group 3 to 5 or more plants of the same species together',
      'Large patches make flowers easier for pollinators to locate',
    ],
  },
  {
    title: 'Provide a shallow water source',
    details: ['Put pebbles or stones in a shallow dish', 'Refill regularly with fresh water to prevent disease'],
  },
];

export const HABITAT_AVOID: string[] = [
  'Chemical pesticides since it harms bees and butterflies directly on plants. They’re also poisonous to other species in your yard.',
  'Removing fallen leaves since it destroys their overwintering habitat. They won’t have a place for shelter when it’s colder.',
];
