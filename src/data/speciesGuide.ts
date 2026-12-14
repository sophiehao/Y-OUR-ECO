import type { FolderChoice } from './folderMenu';
import { LOGS } from './logs';

/** A species the new-log form can suggest, with its scientific name and folder. */
export interface GuideSpecies {
  common: string;
  scientific: string;
  category: FolderChoice;
}

/** Common species for each folder (scientific names are genus-level where a
 *  common name covers several species). */
const COMMON: GuideSpecies[] = [
  { common: 'Common Eastern Firefly', scientific: 'Photinus pyralis', category: 'fireflies' },
  { common: 'Synchronous Firefly', scientific: 'Photinus carolinus', category: 'fireflies' },
  { common: 'Common Eastern Bumble Bee', scientific: 'Bombus impatiens', category: 'bees' },
  { common: 'Western Honey Bee', scientific: 'Apis mellifera', category: 'bees' },
  { common: 'Leafcutter Bee', scientific: 'Megachile', category: 'bees' },
  { common: 'Fall Field Cricket', scientific: 'Gryllus pennsylvanicus', category: 'crickets' },
  { common: 'Common True Katydid', scientific: 'Pterophylla camellifolia', category: 'crickets' },
  { common: 'Monarch', scientific: 'Danaus plexippus', category: 'butterflies' },
  { common: 'Eastern Tiger Swallowtail', scientific: 'Papilio glaucus', category: 'butterflies' },
  { common: 'Mourning Cloak', scientific: 'Nymphalis antiopa', category: 'butterflies' },
  { common: 'Luna Moth', scientific: 'Actias luna', category: 'moths' },
  { common: 'Rosy Maple Moth', scientific: 'Dryocampa rubicunda', category: 'moths' },
  { common: 'Polyphemus Moth', scientific: 'Antheraea polyphemus', category: 'moths' },
  { common: 'Spring Peeper', scientific: 'Pseudacris crucifer', category: 'frogs' },
  { common: 'American Bullfrog', scientific: 'Lithobates catesbeianus', category: 'frogs' },
  { common: 'American Toad', scientific: 'Anaxyrus americanus', category: 'frogs' },
  { common: 'Woodhouse’s Toad', scientific: 'Anaxyrus woodhousii', category: 'frogs' },
  { common: 'Northern Cardinal', scientific: 'Cardinalis cardinalis', category: 'birds' },
  { common: 'Black-capped Chickadee', scientific: 'Poecile atricapillus', category: 'birds' },
  { common: 'Blue Jay', scientific: 'Cyanocitta cristata', category: 'birds' },
  { common: 'American Goldfinch', scientific: 'Spinus tristis', category: 'birds' },
  { common: 'Purple Coneflower', scientific: 'Echinacea purpurea', category: 'flowers' },
  { common: 'Black-eyed Susan', scientific: 'Rudbeckia hirta', category: 'flowers' },
  { common: 'Wild Bergamot', scientific: 'Monarda fistulosa', category: 'flowers' },
  { common: 'California Poppy', scientific: 'Eschscholzia californica', category: 'flowers' },
  { common: 'Haircap Moss', scientific: 'Polytrichum commune', category: 'moss' },
  { common: 'British Soldier Lichen', scientific: 'Cladonia cristatella', category: 'moss' },
  { common: 'Sheet Moss', scientific: 'Hypnum', category: 'moss' },
  { common: 'Eastern Box Turtle', scientific: 'Terrapene carolina', category: 'custom' },
  { common: 'Red Fox', scientific: 'Vulpes vulpes', category: 'custom' },
  { common: 'Common Garter Snake', scientific: 'Thamnophis sirtalis', category: 'custom' },
  { common: 'Garden Snail', scientific: 'Cornu aspersum', category: 'custom' },
];

/** Everything you've logged, plus the common species above (no repeats). */
export const SPECIES_GUIDE: GuideSpecies[] = (() => {
  const seen = new Set<string>();
  const out: GuideSpecies[] = [];
  const add = (s: GuideSpecies) => {
    const key = s.common.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(s);
  };
  LOGS.forEach((l) => add({ common: l.commonName, scientific: l.scientificName, category: l.category }));
  COMMON.forEach(add);
  return out;
})();
