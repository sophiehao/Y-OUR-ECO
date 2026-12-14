/**
 * The Support page's editable habitat profile, and the advice written for it:
 * native plant picks and habitat tips that change with your goals, location
 * and habitat type. SAMPLE CONTENT: general native-gardening guidance, not
 * checked against a regional plant database yet.
 */
import { useSyncExternalStore } from 'react';
import { findPlace } from './places';
import purpleConeflower from '../assets/photos/purple-coneflower.png';
import newEnglandAster from '../assets/photos/new-england-aster-bloom.png';
import blackEyedSusan from '../assets/photos/black-eyed-susan.png';
import blanketFlower from '../assets/photos/blanket-flower.png';
import fireMoss from '../assets/photos/fire-moss.png';
import butterflyMilkweedPhoto from '../assets/photos/plants/butterfly-milkweed.jpg';
import wildBergamotPhoto from '../assets/photos/plants/wild-bergamot.jpg';
import eveningPrimrosePhoto from '../assets/photos/plants/evening-primrose.jpg';
import serviceberryPhoto from '../assets/photos/plants/serviceberry.jpg';
import coralHoneysucklePhoto from '../assets/photos/plants/coral-honeysuckle.jpg';
import elderberryPhoto from '../assets/photos/plants/elderberry.jpg';
import littleBluestemPhoto from '../assets/photos/plants/little-bluestem.jpg';
import wildGingerPhoto from '../assets/photos/plants/wild-ginger.jpg';
import christmasFernPhoto from '../assets/photos/plants/christmas-fern.jpg';
import blueFlagIrisPhoto from '../assets/photos/plants/blue-flag-iris.jpg';
import pickerelweedPhoto from '../assets/photos/plants/pickerelweed.jpg';
import foxSedgePhoto from '../assets/photos/plants/fox-sedge.jpg';
import californiaPoppyPhoto from '../assets/photos/plants/california-poppy.jpg';
import showyMilkweedPhoto from '../assets/photos/plants/showy-milkweed.jpg';
import toyonPhoto from '../assets/photos/plants/toyon.jpg';
import douglasAsterPhoto from '../assets/photos/plants/douglas-aster.jpg';

// ---- The profile at the top ("You want to make your yard a …") ----

export const HABITAT_GOALS = [
  'Pollinator Habitat',
  'Bird Habitat',
  'Butterfly Habitat',
  'Firefly Habitat',
  'Frog & Toad Habitat',
  'Moss & Lichen Habitat',
] as const;
export type HabitatGoal = (typeof HABITAT_GOALS)[number];

export const HABITAT_TYPES = ['Garden', 'Lawn', 'Balcony', 'Meadow', 'Woodland', 'Pond'] as const;
export type HabitatType = (typeof HABITAT_TYPES)[number];

export interface HabitatProfile {
  goals: [HabitatGoal, HabitatGoal];
  location: string;
  habitatType: HabitatType;
}

/** As in the Figma frame (728:4061). */
export const DEFAULT_HABITAT: HabitatProfile = {
  goals: ['Pollinator Habitat', 'Bird Habitat'],
  location: 'Pittsburgh, PA',
  habitatType: 'Garden',
};

const KEY = 'yourEco.habitat';
const listeners = new Set<() => void>();

function load(): HabitatProfile {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<HabitatProfile> | null;
    if (!saved) return DEFAULT_HABITAT;
    const goals = saved.goals?.filter((g): g is HabitatGoal => HABITAT_GOALS.includes(g as HabitatGoal));
    return {
      goals: goals?.length === 2 ? [goals[0], goals[1]] : DEFAULT_HABITAT.goals,
      location: saved.location || DEFAULT_HABITAT.location,
      habitatType: HABITAT_TYPES.includes(saved.habitatType as HabitatType)
        ? (saved.habitatType as HabitatType)
        : DEFAULT_HABITAT.habitatType,
    };
  } catch {
    return DEFAULT_HABITAT;
  }
}
let current = load();

export function useHabitatProfile(): HabitatProfile {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => current,
  );
}

export function saveHabitatProfile(next: HabitatProfile) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* kept until the page reloads */
  }
  listeners.forEach((fn) => fn());
}

// ---- Region, from where the location sits on the US map ----

type Region = 'east' | 'central' | 'west' | 'south';

/** Unknown places count as the East (the default, Pittsburgh). */
export function regionOf(location: string): Region {
  const p = findPlace(location);
  if (!p) return 'east';
  if (p.y > 0.66 && p.x > 0.4) return 'south';
  if (p.x < 0.34) return 'west';
  if (p.x < 0.62) return 'central';
  return 'east';
}

// ---- Native plant recommendations ----

export interface PlantPick {
  id: string;
  commonName: string;
  scientificName: string;
  timeToFlower: string;
  attracts: string;
  /** Not every plant has a photo yet: those show a paper tile with a flower icon. */
  photo?: string;
  /** Who took the photo, and its licence (Wikimedia Commons; see assets/photos/plants/CREDITS.md). */
  photoCredit?: string;
  goals: HabitatGoal[];
  regions: Region[];
  /** Fits a pot on a balcony. */
  container?: boolean;
  /** Likes wet soil (ponds) / shade (woodland). */
  wet?: boolean;
  shade?: boolean;
}

const ALL: Region[] = ['east', 'central', 'west', 'south'];

const PLANTS: PlantPick[] = [
  {
    id: 'purple-coneflower',
    commonName: 'Purple Coneflower',
    scientificName: 'Echinacea purpurea',
    timeToFlower: '2-3 years to flower',
    attracts: 'Attracts bees, butterflies, goldfinches',
    photo: purpleConeflower,
    goals: ['Pollinator Habitat', 'Bird Habitat', 'Butterfly Habitat'],
    regions: ['east', 'central', 'south'],
    container: true,
  },
  {
    id: 'new-england-aster',
    commonName: 'New England Aster',
    scientificName: 'Symphyotrichum novae-angliae',
    timeToFlower: '1-2  years to flower',
    attracts: 'Attracts bees, butterflies',
    photo: newEnglandAster,
    goals: ['Pollinator Habitat', 'Butterfly Habitat'],
    regions: ['east', 'central'],
  },
  {
    id: 'black-eyed-susan',
    commonName: 'Black-Eyed Susan',
    scientificName: 'Rudbeckia hirta',
    timeToFlower: '1-2  years to flower',
    attracts: 'Attracts bees, butterflies, goldfinches',
    photo: blackEyedSusan,
    goals: ['Pollinator Habitat', 'Bird Habitat', 'Butterfly Habitat'],
    regions: ALL,
    container: true,
  },
  {
    id: 'blanket-flower',
    commonName: 'Blanket Flower',
    scientificName: 'Gaillardia aristata',
    timeToFlower: '1 year to flower',
    attracts: 'Attracts bees, butterflies',
    photo: blanketFlower,
    goals: ['Pollinator Habitat', 'Butterfly Habitat'],
    regions: ['central', 'west', 'south'],
    container: true,
  },
  {
    id: 'butterfly-milkweed',
    commonName: 'Butterfly Milkweed',
    scientificName: 'Asclepias tuberosa',
    timeToFlower: '2-3 years to flower',
    attracts: 'Feeds monarch caterpillars; attracts bees',
    photo: butterflyMilkweedPhoto,
    photoCredit: 'Photo: Eric Hunt (CC BY-SA 4.0, Wikimedia Commons)',
    goals: ['Butterfly Habitat', 'Pollinator Habitat'],
    regions: ['east', 'central', 'south'],
    container: true,
  },
  {
    id: 'wild-bergamot',
    commonName: 'Wild Bergamot',
    scientificName: 'Monarda fistulosa',
    timeToFlower: '1-2 years to flower',
    attracts: 'Attracts bumblebees, hummingbirds, moths',
    photo: wildBergamotPhoto,
    photoCredit: 'Photo: Eric Hunt (CC BY-SA 4.0, Wikimedia Commons)',
    goals: ['Pollinator Habitat', 'Bird Habitat'],
    regions: ['east', 'central', 'west'],
    container: true,
  },
  {
    id: 'evening-primrose',
    commonName: 'Evening Primrose',
    scientificName: 'Oenothera biennis',
    timeToFlower: '2 years to flower',
    attracts: 'Opens at dusk for sphinx moths; seeds for birds',
    photo: eveningPrimrosePhoto,
    photoCredit: 'Photo: Christian Ferrer (CC BY-SA 4.0, Wikimedia Commons)',
    goals: ['Butterfly Habitat', 'Firefly Habitat', 'Bird Habitat'],
    regions: ALL,
  },
  {
    id: 'serviceberry',
    commonName: 'Serviceberry',
    scientificName: 'Amelanchier canadensis',
    timeToFlower: '3-5 years to fruit',
    attracts: 'Berries for robins, waxwings, bluebirds',
    photo: serviceberryPhoto,
    photoCredit: 'Photo: Rasbak (CC BY-SA 3.0, Wikimedia Commons)',
    goals: ['Bird Habitat', 'Pollinator Habitat'],
    regions: ['east', 'central'],
    shade: true,
  },
  {
    id: 'coral-honeysuckle',
    commonName: 'Coral Honeysuckle',
    scientificName: 'Lonicera sempervirens',
    timeToFlower: '1-2 years to flower',
    attracts: 'Attracts hummingbirds, bees',
    photo: coralHoneysucklePhoto,
    photoCredit: 'Photo: Eric Hunt (CC BY-SA 4.0, Wikimedia Commons)',
    goals: ['Bird Habitat', 'Pollinator Habitat'],
    regions: ['east', 'south'],
    container: true,
  },
  {
    id: 'elderberry',
    commonName: 'American Elderberry',
    scientificName: 'Sambucus canadensis',
    timeToFlower: '2-3 years to fruit',
    attracts: 'Berries for over 40 kinds of birds',
    photo: elderberryPhoto,
    photoCredit: 'Photo: Tysto (CC BY 2.5, Wikimedia Commons)',
    goals: ['Bird Habitat'],
    regions: ALL,
    wet: true,
  },
  {
    id: 'little-bluestem',
    commonName: 'Little Bluestem',
    scientificName: 'Schizachyrium scoparium',
    timeToFlower: 'Full size in 2 years',
    attracts: 'Shelter for firefly larvae; seeds for sparrows',
    photo: littleBluestemPhoto,
    photoCredit: 'Photo: Eugene van der Pijll (Public domain, Wikimedia Commons)',
    goals: ['Firefly Habitat', 'Bird Habitat'],
    regions: ALL,
    container: true,
  },
  {
    id: 'wild-ginger',
    commonName: 'Wild Ginger',
    scientificName: 'Asarum canadense',
    timeToFlower: 'Spreads in 2 years',
    attracts: 'Moist, shady ground for fireflies and toads',
    photo: wildGingerPhoto,
    photoCredit: 'Photo: Fritzflohrreynolds (CC BY-SA 3.0, Wikimedia Commons)',
    goals: ['Firefly Habitat', 'Frog & Toad Habitat', 'Moss & Lichen Habitat'],
    regions: ['east', 'central'],
    shade: true,
  },
  {
    id: 'christmas-fern',
    commonName: 'Christmas Fern',
    scientificName: 'Polystichum acrostichoides',
    timeToFlower: 'Fronds in 1 year',
    attracts: 'Year-round cover for toads, beetles, fireflies',
    photo: christmasFernPhoto,
    photoCredit: 'Photo: Wasp32 (CC BY 4.0, Wikimedia Commons)',
    goals: ['Firefly Habitat', 'Frog & Toad Habitat', 'Moss & Lichen Habitat'],
    regions: ['east', 'central', 'south'],
    shade: true,
    container: true,
  },
  {
    id: 'blue-flag-iris',
    commonName: 'Blue Flag Iris',
    scientificName: 'Iris versicolor',
    timeToFlower: '2 years to flower',
    attracts: 'Pond edges for frogs; attracts bees',
    photo: blueFlagIrisPhoto,
    photoCredit: 'Photo: D. Gordon E. Robertson (CC BY-SA 3.0, Wikimedia Commons)',
    goals: ['Frog & Toad Habitat', 'Pollinator Habitat'],
    regions: ['east', 'central'],
    wet: true,
  },
  {
    id: 'pickerelweed',
    commonName: 'Pickerelweed',
    scientificName: 'Pontederia cordata',
    timeToFlower: '1 year to flower',
    attracts: 'Shallow-water cover for tadpoles; attracts bees',
    photo: pickerelweedPhoto,
    photoCredit: 'Photo: Cephas (CC BY-SA 3.0, Wikimedia Commons)',
    goals: ['Frog & Toad Habitat', 'Pollinator Habitat'],
    regions: ['east', 'south', 'central'],
    wet: true,
    container: true,
  },
  {
    id: 'fox-sedge',
    commonName: 'Fox Sedge',
    scientificName: 'Carex vulpinoidea',
    timeToFlower: 'Full size in 1 year',
    attracts: 'Damp cover for frogs and firefly larvae',
    photo: foxSedgePhoto,
    photoCredit: 'Photo: Robert H. Mohlenbrock (Public domain, Wikimedia Commons)',
    goals: ['Frog & Toad Habitat', 'Firefly Habitat'],
    regions: ALL,
    wet: true,
  },
  {
    id: 'fire-moss',
    commonName: 'Fire Moss',
    scientificName: 'Ceratodon purpureus',
    timeToFlower: 'Spreads in 1 year',
    attracts: 'Holds moisture for tiny insects and lichens',
    photo: fireMoss,
    goals: ['Moss & Lichen Habitat'],
    regions: ALL,
    container: true,
    shade: true,
  },
  {
    id: 'california-poppy',
    commonName: 'California Poppy',
    scientificName: 'Eschscholzia californica',
    timeToFlower: 'Flowers in its first year',
    attracts: 'Attracts native bees, beetles',
    photo: californiaPoppyPhoto,
    photoCredit: 'Photo: Kaldari (CC0, Wikimedia Commons)',
    goals: ['Pollinator Habitat', 'Butterfly Habitat'],
    regions: ['west'],
    container: true,
  },
  {
    id: 'showy-milkweed',
    commonName: 'Showy Milkweed',
    scientificName: 'Asclepias speciosa',
    timeToFlower: '2-3 years to flower',
    attracts: 'Feeds monarch caterpillars; attracts bees',
    photo: showyMilkweedPhoto,
    photoCredit: 'Photo: vicki watkins from USA (CC BY 2.0, Wikimedia Commons)',
    goals: ['Butterfly Habitat', 'Pollinator Habitat'],
    regions: ['west', 'central'],
  },
  {
    id: 'toyon',
    commonName: 'Toyon',
    scientificName: 'Heteromeles arbutifolia',
    timeToFlower: '3-4 years to fruit',
    attracts: 'Winter berries for robins, cedar waxwings',
    photo: toyonPhoto,
    photoCredit: 'Photo: The Fun Chronicles (CC0, Wikimedia Commons)',
    goals: ['Bird Habitat'],
    regions: ['west'],
  },
  {
    id: 'douglas-aster',
    commonName: 'Douglas Aster',
    scientificName: 'Symphyotrichum subspicatum',
    timeToFlower: '1-2 years to flower',
    attracts: 'Late-season food for bees, butterflies',
    photo: douglasAsterPhoto,
    photoCredit: 'Photo: Jan Smith (CC BY 4.0, Wikimedia Commons)',
    goals: ['Pollinator Habitat', 'Butterfly Habitat'],
    regions: ['west'],
  },
];

/** Up to 9 plants, 3 to a sheet: what fits your goals, region and space, best first. */
export function plantPages(profile: HabitatProfile): PlantPick[][] {
  const region = regionOf(profile.location);
  const type = profile.habitatType;
  let picks = PLANTS.filter((p) => p.regions.includes(region) && p.goals.some((g) => profile.goals.includes(g)));
  if (type === 'Balcony') picks = picks.filter((p) => p.container);
  // Plants for your first goal come first, then the second's; then what suits
  // the space (wet for ponds, shade for woods).
  const score = (p: PlantPick) =>
    (p.goals.includes(profile.goals[0]) ? 2 : 0) +
    (type === 'Pond' && p.wet ? 3 : 0) +
    (type === 'Woodland' && p.shade ? 3 : 0);
  picks = picks
    .map((p, i) => ({ p, i }))
    .sort((a, b) => score(b.p) - score(a.p) || a.i - b.i)
    .map(({ p }) => p)
    .slice(0, 9);
  const pages: PlantPick[][] = [];
  for (let i = 0; i < picks.length; i += 3) pages.push(picks.slice(i, i + 3));
  return pages;
}

// ---- Habitat tips ----

export interface HabitatTip {
  title: string;
  details: string[];
}

export interface TipPage {
  id: string;
  /** "You want to see more of:" or "Tips for your:" */
  heading: string;
  tags: string[];
  tips: HabitatTip[];
  avoid: string[];
}

const GOAL_TIPS: Record<HabitatGoal, Omit<TipPage, 'id' | 'heading'>> = {
  'Pollinator Habitat': {
    tags: ['Butterflies', 'Bees'],
    tips: [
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
    ],
    avoid: [
      'Chemical pesticides since it harms bees and butterflies directly on plants. They’re also poisonous to other species in your yard.',
      'Removing fallen leaves since it destroys their overwintering habitat. They won’t have a place for shelter when it’s colder.',
    ],
  },
  'Bird Habitat': {
    tags: ['Birds'],
    tips: [
      {
        title: 'Plant in layers',
        details: [
          'Mix ground cover, shrubs and a small tree if there’s room',
          'Different birds feed and nest at different heights',
        ],
      },
      {
        title: 'Leave seed heads standing',
        details: ['Wait until spring to cut back coneflowers and grasses', 'Goldfinches and sparrows feed on them all winter'],
      },
    ],
    avoid: [
      'Letting cats roam outdoors since they are one of the biggest threats to songbirds, especially fledglings in early summer.',
      'Bare, reflective windows near feeders. Add decals or screens so birds can see the glass.',
    ],
  },
  'Butterfly Habitat': {
    tags: ['Butterflies', 'Moths'],
    tips: [
      {
        title: 'Grow host plants, not just flowers',
        details: [
          'Caterpillars need specific plants, like milkweed for monarchs',
          'Expect a few chewed leaves: it means the plant is working',
        ],
      },
      {
        title: 'Make a sunny resting spot',
        details: ['Flat stones in full sun let butterflies warm up', 'Put them near flowers, out of the wind'],
      },
    ],
    avoid: [
      'Planting butterfly bush since it’s invasive in many states and feeds adults without supporting any caterpillars.',
      'Bright outdoor lights all night. They draw moths away from feeding and mating.',
    ],
  },
  'Firefly Habitat': {
    tags: ['Fireflies'],
    tips: [
      {
        title: 'Turn the lights down at night',
        details: ['Fireflies flash to find each other in the dark', 'Use motion sensors or warm, low lights pointed down'],
      },
      {
        title: 'Let part of the lawn grow tall',
        details: ['Adults rest in long grass during the day', 'Larvae live in damp soil and leaf litter'],
      },
    ],
    avoid: [
      'Lawn treatments and grub killers since firefly larvae live in the soil and eat the same snails and worms.',
      'Mowing short all summer. Leave a strip uncut where fireflies can shelter.',
    ],
  },
  'Frog & Toad Habitat': {
    tags: ['Frogs & toads'],
    tips: [
      {
        title: 'Add a small, fish-free pond',
        details: ['Give it a shallow, sloping edge so frogs can climb out', 'Fish eat tadpoles, so keep it to plants'],
      },
      {
        title: 'Build a cool hiding spot',
        details: ['A pile of logs or an upturned clay pot in shade works', 'Keep it near water and out of the midday sun'],
      },
    ],
    avoid: [
      'Fertilizers and weed killers near water. Frogs breathe through their skin and absorb them easily.',
      'Steep-sided water features that frogs and toads can fall into but can’t climb out of.',
    ],
  },
  'Moss & Lichen Habitat': {
    tags: ['Moss & lichen'],
    tips: [
      {
        title: 'Keep a shady, damp corner',
        details: ['Moss grows best on compacted, slightly acidic soil', 'Mist it in dry spells while it settles in'],
      },
      {
        title: 'Leave old wood and stones in place',
        details: ['Lichens can take years to grow on bark and rock', 'Fallen branches make homes for both'],
      },
    ],
    avoid: [
      'Pressure-washing stones, fences and tree trunks. It strips off lichens that took decades to grow.',
      'Moss killers on lawns and paths. Moss holds water and shelters tiny insects.',
    ],
  },
};

const TYPE_TIPS: Record<HabitatType, Omit<TipPage, 'id' | 'heading' | 'tags'>> = {
  Garden: {
    tips: [
      {
        title: 'Leave some bare, sunny ground',
        details: ['Most native bees nest in the soil, not in hives', 'Skip the mulch in one small patch'],
      },
      {
        title: 'Plan for blooms in every season',
        details: ['Pick early, mid and late flowers', 'Asters and goldenrods feed insects into fall'],
      },
    ],
    avoid: [
      'Cleaning up every stem in fall. Hollow stems are where many bees spend the winter.',
      'Non-native ornamentals in every bed. Local insects often can’t use them.',
    ],
  },
  Lawn: {
    tips: [
      {
        title: 'Turn a strip into a meadow',
        details: ['Start with a border 3 to 6 feet wide', 'Mow it once a year in late winter'],
      },
      {
        title: 'Let clover and violets bloom',
        details: ['They feed early bees when little else is open', 'Mow higher, around 3 to 4 inches'],
      },
    ],
    avoid: [
      'Weed-and-feed products. They kill the flowers pollinators need.',
      'Mowing every week in spring. Try “No Mow May” to let early flowers bloom.',
    ],
  },
  Balcony: {
    tips: [
      {
        title: 'Use deep pots for native plants',
        details: ['Many natives have long roots: pick pots 12 inches deep or more', 'Group pots together so they hold moisture'],
      },
      {
        title: 'Add a small water dish',
        details: ['A saucer with pebbles is enough for bees', 'Shade it in summer so it doesn’t get too hot'],
      },
    ],
    avoid: [
      'Treated potting mixes with added insecticides. Check the bag before you buy.',
      'Letting pots dry out in heat waves. Water early in the morning.',
    ],
  },
  Meadow: {
    tips: [
      {
        title: 'Mix grasses with wildflowers',
        details: ['Grasses hold up flower stems and shelter insects', 'Aim for about half grasses, half flowers'],
      },
      {
        title: 'Mow once a year, late',
        details: ['Wait until late winter so seeds feed birds', 'Leave a few patches uncut each year'],
      },
    ],
    avoid: [
      'Seed mixes with non-native or invasive species. Look for local ecotype seed.',
      'Mowing in nesting season (spring to midsummer).',
    ],
  },
  Woodland: {
    tips: [
      {
        title: 'Keep the leaf litter',
        details: ['Rake leaves under shrubs instead of bagging them', 'Fireflies, toads and moths live in it'],
      },
      {
        title: 'Plant the woodland edge',
        details: ['Shrubs and spring flowers grow where shade meets sun', 'It’s the busiest spot for birds'],
      },
    ],
    avoid: [
      'Clearing all fallen logs. They hold water and shelter salamanders and beetles.',
      'English ivy and other invasive ground covers that smother native plants.',
    ],
  },
  Pond: {
    tips: [
      {
        title: 'Plant in three zones',
        details: ['Deep water, shallow edges and damp banks', 'Each zone shelters different species'],
      },
      {
        title: 'Cover part of the surface',
        details: ['Aim for about a third covered by plants', 'It shades the water and keeps it clear'],
      },
    ],
    avoid: [
      'Adding fish if you want frogs. Fish eat eggs and tadpoles.',
      'Algae treatments and chemicals. Use plants and shade to keep water clear.',
    ],
  },
};

/** One sheet per goal, then one for your habitat type. */
export function tipPages(profile: HabitatProfile): TipPage[] {
  const goals = profile.goals[0] === profile.goals[1] ? [profile.goals[0]] : profile.goals;
  return [
    ...goals.map((g) => ({ id: g, heading: 'You want to see more of:', ...GOAL_TIPS[g] })),
    {
      id: `type-${profile.habitatType}`,
      heading: 'Tips for your:',
      tags: [profile.habitatType],
      ...TYPE_TIPS[profile.habitatType],
    },
  ];
}
