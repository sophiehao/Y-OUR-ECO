/**
 * Sample sightings for the Data map: every user's logs, not just yours.
 *
 * SAMPLE DATA ONLY. There is no backend yet, so these are generated from a fixed
 * seed (the same "random" sightings every time) across 46 US cities, from
 * Jan 2023 to today. Your own logs from logs.ts are added on top, marked as yours.
 *
 * Positions are design pixels on the US map outline (1343 × 830), placed by
 * fitting real latitude/longitude to the stylised outline.
 */
import { LOGS, SAMPLE_LOG_COUNT } from './logs';
import type { FolderChoice } from './folderMenu';

/** The slider's span: Jan 1 2023 to Dec 31 2026, counted in days. */
export const START_DAY = Date.UTC(2023, 0, 1) / 864e5;
export const END_DAY = Date.UTC(2026, 11, 31) / 864e5;
/** Sample sightings stop at "today". */
const LAST_SIGHTING_DAY = Date.UTC(2026, 11, 12) / 864e5;

export const dayToDate = (day: number) => new Date(day * 864e5);
export const dateToDay = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 864e5;

/** [place, x, y, how busy it is 1–10]. */
const CITIES: [string, number, number, number][] = [
  ['Seattle, WA', 116, 44, 7],
  ['Portland, OR', 88, 106, 8],
  ['Eugene, OR', 60, 149, 4],
  ['San Francisco, CA', 31, 348, 9],
  ['Sacramento, CA', 59, 330, 4],
  ['Los Angeles, CA', 89, 495, 8],
  ['San Diego, CA', 114, 544, 6],
  ['Phoenix, AZ', 241, 545, 5],
  ['Tucson, AZ', 253, 587, 4],
  ['Las Vegas, NV', 180, 445, 3],
  ['Salt Lake City, UT', 280, 312, 5],
  ['Boise, ID', 205, 202, 3],
  ['Missoula, MT', 266, 110, 3],
  ['Denver, CO', 439, 366, 7],
  ['Albuquerque, NM', 362, 511, 3],
  ['Austin, TX', 635, 685, 8],
  ['Houston, TX', 705, 703, 6],
  ['Dallas, TX', 658, 605, 5],
  ['Oklahoma City, OK', 637, 517, 3],
  ['Kansas City, MO', 719, 399, 4],
  ['Omaha, NE', 682, 328, 3],
  ['Rapid City, SD', 501, 229, 2],
  ['Fargo, ND', 668, 145, 2],
  ['Minneapolis, MN', 745, 206, 7],
  ['Madison, WI', 839, 264, 5],
  ['Chicago, IL', 885, 300, 9],
  ['St. Louis, MO', 838, 411, 4],
  ['Nashville, TN', 935, 490, 5],
  ['Atlanta, GA', 1014, 565, 7],
  ['New Orleans, LA', 852, 688, 5],
  ['Tampa, FL', 1083, 739, 4],
  ['Miami, FL', 1137, 796, 5],
  ['Charlotte, NC', 1090, 506, 4],
  ['Asheville, NC', 1047, 498, 5],
  ['Raleigh, NC', 1134, 482, 6],
  ['Washington, DC', 1158, 371, 8],
  ['Baltimore, MD', 1167, 356, 5],
  ['Philadelphia, PA', 1199, 328, 8],
  ['New York, NY', 1222, 297, 10],
  ['Boston, MA', 1274, 230, 8],
  ['Burlington, VT', 1200, 172, 4],
  ['Portland, ME', 1279, 179, 4],
  ['Pittsburgh, PA', 1079, 334, 9],
  ['Cleveland, OH', 1027, 309, 4],
  ['Detroit, MI', 986, 287, 4],
  ['Columbus, OH', 1010, 360, 4],
];

const SPECIES: Record<FolderChoice, string[]> = {
  fireflies: ['Common Eastern Firefly', 'Little Gray Firefly', 'Spring Treetop Flasher', 'Big Dipper Firefly', 'Synchronous Firefly'],
  bees: ['Blue Orchard Mason Bee', 'Squash Bee', 'Common Eastern Bumble Bee', 'Western Honey Bee', 'Leafcutter Bee'],
  crickets: ['Snowy Tree Cricket', 'Striped Ground Cricket', 'Fall Field Cricket', 'Common True Katydid'],
  butterflies: ['Painted Lady', 'Pearl Crescent', 'Monarch', 'Eastern Tiger Swallowtail', 'Mourning Cloak'],
  moths: ['Isabella Tiger Moth', 'White-lined Sphinx', 'Luna Moth', 'Rosy Maple Moth', 'Polyphemus Moth'],
  frogs: ['Pacific Treefrog', 'Wood Frog', 'Woodhouse’s Toad', 'Spring Peeper', 'American Bullfrog', 'American Toad'],
  birds: ['American Robin', 'House Finch', 'Northern Cardinal', 'Black-capped Chickadee', 'Blue Jay', 'American Goldfinch'],
  flowers: ['Blanket Flower', 'New England Aster', 'Purple Coneflower', 'Black-eyed Susan', 'Wild Bergamot', 'California Poppy'],
  moss: ['Fire Moss', 'Gray Reindeer Lichen', 'Sheet Moss', 'British Soldier Lichen', 'Haircap Moss'],
  custom: ['Eastern Box Turtle', 'Red Fox', 'Common Garter Snake', 'Garden Snail'],
};
const ALL_SPECIES = (Object.keys(SPECIES) as FolderChoice[]).flatMap((category) =>
  SPECIES[category].map((name) => ({ name, category })),
);

/** The design's four dot fills (colour + opacity), as CSS hooks. */
/** How strong a circle is: 1 faintest to 4 strongest, all in the one map green. */
export type SpotTone = 'faint' | 'light' | 'medium' | 'strong';

/** One circle on the map: one species seen in one place. */
export interface MapSpot {
  id: string;
  place: string;
  species: string;
  category: FolderChoice;
  /** Centre, in map pixels. */
  x: number;
  y: number;
  tone: SpotTone;
  /** Days of every user's sightings, sorted. */
  days: number[];
  /** Days of your own sightings, sorted. */
  yourDays: number[];
}

// A small seeded random number generator, so the sample never changes.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261212);

/** A random day, with more sightings in summer than in winter. */
function randomDay() {
  for (;;) {
    const day = START_DAY + Math.floor(rand() * (LAST_SIGHTING_DAY - START_DAY + 1));
    const month = dayToDate(day).getUTCMonth();
    const season = Math.sin(((month + 0.5) / 12) * Math.PI) ** 2; // peaks in late June
    if (rand() < 0.25 + 0.75 * season) return day;
  }
}

function buildSpots(): MapSpot[] {
  const spots: MapSpot[] = [];
  const byKey = new Map<string, MapSpot>();

  for (const [place, cx, cy, busy] of CITIES) {
    // Busier places log more species, and more sightings of each.
    const speciesCount = Math.min(ALL_SPECIES.length, 1 + Math.round(busy * 0.55 + rand() * 1.5));
    const pool = [...ALL_SPECIES].sort(() => rand() - 0.5).slice(0, speciesCount);
    const total = Math.round(busy ** 1.5 * 22);
    const weights = pool.map((_, i) => 1 / (i + 1) ** 1.3);
    const weightSum = weights.reduce((a, b) => a + b, 0);
    // Busier places spread their circles wider, so they read as dense clusters.
    const spread = 10 + busy * 4;

    pool.forEach((sp, i) => {
      const angle = rand() * Math.PI * 2;
      const dist = i === 0 ? rand() * 8 : spread * Math.sqrt(rand());
      const n = Math.max(1, Math.round((total * weights[i]) / weightSum));
      const days = Array.from({ length: n }, randomDay).sort((a, b) => a - b);
      const r = rand();
      const big = i < 3;
      // Big circles stay faint so the clusters show through; small ones are stronger,
      // and overlapping circles build up where sightings are dense.
      const tone: SpotTone = big
        ? r < 0.5 ? 'faint' : 'light'
        : r < 0.3 ? 'light' : r < 0.7 ? 'medium' : 'strong';
      const spot: MapSpot = {
        id: `${place}|${sp.name}`,
        place,
        species: sp.name,
        category: sp.category,
        x: Math.round(cx + Math.cos(angle) * dist),
        y: Math.round(cy + Math.sin(angle) * dist),
        tone,
        days,
        yourDays: [],
      };
      spots.push(spot);
      byKey.set(spot.id, spot);
    });
  }

  // Your own sightings: your logs, plus some extra sample ones (mostly around Pittsburgh).
  const addYours = (place: string, species: string, category: FolderChoice, day: number) => {
    const city = CITIES.find((c) => c[0] === place);
    if (!city) return;
    let spot = byKey.get(`${place}|${species}`);
    if (!spot) {
      const angle = rand() * Math.PI * 2;
      const dist = (10 + city[3] * 4) * Math.sqrt(rand());
      spot = {
        id: `${place}|${species}`,
        place,
        species,
        category,
        x: Math.round(city[1] + Math.cos(angle) * dist),
        y: Math.round(city[2] + Math.sin(angle) * dist),
        tone: rand() < 0.5 ? 'medium' : 'strong',
        days: [],
        yourDays: [],
      };
      spots.push(spot);
      byKey.set(spot.id, spot);
    }
    spot.days.push(day);
    spot.yourDays.push(day);
  };
  const logDay = (date: string) => {
    const [m, d, y] = date.split('/').map(Number);
    return dateToDay(y, m, d);
  };
  for (const log of LOGS.slice(0, SAMPLE_LOG_COUNT)) addYours(log.location, log.commonName, log.category, logDay(log.date));
  const trips = ['Pittsburgh, PA', 'Pittsburgh, PA', 'Pittsburgh, PA', 'Pittsburgh, PA', 'Philadelphia, PA', 'New York, NY', 'Boston, MA', 'Baltimore, MD', 'Minneapolis, MN'];
  for (let i = 0; i < 70; i++) {
    const place = trips[Math.floor(rand() * trips.length)];
    const pick = ALL_SPECIES[Math.floor(rand() * ALL_SPECIES.length)];
    addYours(place, pick.name, pick.category, randomDay());
  }

  // Logs you've added, after the sample ones so the rest of the map stays put.
  for (const log of LOGS.slice(SAMPLE_LOG_COUNT)) {
    if (log.date) addYours(log.location, log.commonName, log.custom ? 'custom' : log.category, logDay(log.date));
  }

  for (const s of spots) {
    s.days.sort((a, b) => a - b);
    s.yourDays.sort((a, b) => a - b);
  }
  // Big circles first, so small ones sit on top and stay hoverable.
  return spots.sort((a, b) => b.days.length - a.days.length);
}

let built = { count: -1, spots: [] as MapSpot[] };
/** Every circle on the map; rebuilt when you add a log. */
export function mapSpots(): MapSpot[] {
  if (built.count !== LOGS.length) built = { count: LOGS.length, spots: buildSpots() };
  return built.spots;
}

/** How many of the sorted days fall between from and to (inclusive). */
export function countBetween(days: number[], from: number, to: number) {
  const lower = (v: number) => {
    let lo = 0;
    let hi = days.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (days[mid] < v) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  return lower(to + 1) - lower(from);
}
