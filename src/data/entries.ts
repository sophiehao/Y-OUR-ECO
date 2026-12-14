/**
 * Sample Memories and Reflections for the home garden, transcribed from the
 * Figma tooltips and preview cards (Home > Micro Interactions, Preview).
 * Sample only: what each entry type holds is still to be decided.
 *
 * Logs come from LOGS (logs.ts). Each plant in the garden shows one entry of
 * its kind; while there are more plants than sample entries they repeat.
 * The extra memories and reflections (sampleEntries.ts) are written examples
 * so every plant counted in the legend has an entry of its own.
 */
import fireflyFieldPhoto from '../assets/photos/memory-fireflies-field.png';
import { LOGS, SAMPLE_LOG_COUNT, type LogEntry } from './logs';
import { entriesChanged, loadSaved, save } from './entryStore';
import { ECOSYSTEM_CONFIG } from '../components/ecosystem/config';
import { EXTRA_MEMORIES, EXTRA_REFLECTIONS } from './sampleEntries';
import type { CSSProperties } from 'react';

export interface MemoryEntry {
  id: string;
  prompt: string;
  date: string;
  time: string;
  /** Empty when the memory has no written text. */
  body: string;
  photo?: string;
  /** Crop of the photo inside its 130px-high frame. */
  photoCrop?: Pick<CSSProperties, 'width' | 'height' | 'left' | 'top'>;
}

export interface ReflectionEntry {
  id: string;
  prompt: string;
  date: string;
  time: string;
  /** Written reflection, e.g. on conservation in your yard or area. */
  body?: string;
  photo?: string;
}

export const MEMORIES: MemoryEntry[] = [
  {
    id: 'reminded-of-home',
    prompt: 'What did you see today that reminded you of home?',
    date: '5/15/2026',
    time: '8:15 PM EST',
    body: 'Today, I spotted a mesmerizing field of fireflies in my backyard for the first time in ages. Their soft glow danced in the twilight, illuminating the darkening sky. I watched as they flickered in and out, creating a magical scene that felt almost otherworldly. It reminded me of childhood summers spent chasing these tiny lights, filled with wonder and joy.',
    photo: fireflyFieldPhoto,
    photoCrop: { width: '100%', height: '305.23%', left: '0.06%', top: '-80.15%' },
  },
  {
    id: 'stepped-outside',
    prompt: 'When was the last time you stepped outside?',
    date: '3/26/2026',
    time: '5:23 PM EST',
    body: '',
  },
  ...EXTRA_MEMORIES,
];

export const REFLECTIONS: ReflectionEntry[] = [
  {
    id: 'new-colors-today',
    prompt: 'What new colors did you see today in your garden?',
    date: '2/15/2026',
    time: '10:30 AM EST',
    body: 'Today, I noticed a few new pops of color in my garden! The bright purple of the New England asters stood out, along with some soft yellow blanket flowers and tiny white blossoms near the edges of the garden.',
  },
  {
    id: 'colors-since-last-week',
    prompt: 'What new colors do you see in your garden compared to last week?',
    date: '2/12/2026',
    time: '10:30 AM EST',
  },
  ...EXTRA_REFLECTIONS,
];

/* ---------- memories and reflections you add ----------
 * From the greeting cards. Kept in this browser (entryStore.ts) and added to
 * MEMORIES / REFLECTIONS, so the garden, sidebar and galleries include them. */

const MEMORY_KEY = 'yourEco.addedMemories';
const REFLECTION_KEY = 'yourEco.addedReflections';
const SAMPLE_MEMORY_COUNT = MEMORIES.length;
const SAMPLE_REFLECTION_COUNT = REFLECTIONS.length;
MEMORIES.push(...loadSaved<MemoryEntry>(MEMORY_KEY));
REFLECTIONS.push(...loadSaved<ReflectionEntry>(REFLECTION_KEY));

/** Add a memory, or update it if one with this id was already added. */
export function saveMemory(m: MemoryEntry) {
  const i = MEMORIES.findIndex((x, n) => n >= SAMPLE_MEMORY_COUNT && x.id === m.id);
  if (i >= 0) MEMORIES[i] = m;
  else MEMORIES.push(m);
  save(MEMORY_KEY, MEMORIES.slice(SAMPLE_MEMORY_COUNT));
  entriesChanged();
}
/** Add a reflection, or update it if one with this id was already added. */
export function saveReflection(r: ReflectionEntry) {
  const i = REFLECTIONS.findIndex((x, n) => n >= SAMPLE_REFLECTION_COUNT && x.id === r.id);
  if (i >= 0) REFLECTIONS[i] = r;
  else REFLECTIONS.push(r);
  save(REFLECTION_KEY, REFLECTIONS.slice(SAMPLE_REFLECTION_COUNT));
  entriesChanged();
}

/**
 * The sample garden has a fixed number of plants of each kind (config.ts),
 * shared out over the sample entries. Each entry you add grows one more plant
 * of its kind, after those.
 */
const BASE_PLANTS = {
  log: ECOSYSTEM_CONFIG.nLogs,
  memory: ECOSYSTEM_CONFIG.nMems,
  reflection: ECOSYSTEM_CONFIG.nRefs,
};
function kindLists(kind: GardenEntry['kind']) {
  if (kind === 'log') return { all: LOGS as GardenEntry['entry'][], sample: SAMPLE_LOG_COUNT };
  if (kind === 'memory') return { all: MEMORIES as GardenEntry['entry'][], sample: SAMPLE_MEMORY_COUNT };
  return { all: REFLECTIONS as GardenEntry['entry'][], sample: SAMPLE_REFLECTION_COUNT };
}
/** How many entries of each kind you've added: one extra plant each. */
export function addedCounts() {
  return {
    log: LOGS.length - SAMPLE_LOG_COUNT,
    memory: MEMORIES.length - SAMPLE_MEMORY_COUNT,
    reflection: REFLECTIONS.length - SAMPLE_REFLECTION_COUNT,
  };
}
/** Plants of each kind in the garden right now. */
export function plantCounts() {
  const a = addedCounts();
  return { log: BASE_PLANTS.log + a.log, memory: BASE_PLANTS.memory + a.memory, reflection: BASE_PLANTS.reflection + a.reflection };
}
/** Which plant shows entry i of a kind (its first plant, for sample entries).
 *  There can be more sample entries than sample plants; those share a plant. */
function plantForEntry(kind: GardenEntry['kind'], i: number) {
  const { sample } = kindLists(kind);
  return i < sample ? i % BASE_PLANTS[kind] : BASE_PLANTS[kind] + (i - sample);
}

export type GardenEntry =
  | { kind: 'log'; entry: LogEntry }
  | { kind: 'memory'; entry: MemoryEntry }
  | { kind: 'reflection'; entry: ReflectionEntry };

/** The entry shown by the nth plant of a kind. */
export function entryForPlant(kind: GardenEntry['kind'], ordinal: number): GardenEntry {
  const { all, sample } = kindLists(kind);
  // Plants past the sample garden belong to the entries you added, in order.
  const i = ordinal >= BASE_PLANTS[kind] ? sample + (ordinal - BASE_PLANTS[kind]) : sample ? ordinal % sample : 0;
  return { kind, entry: all[Math.min(i, all.length - 1)] } as GardenEntry;
}

/** One row of the sidebar: an entry and the first plant that shows it. */
export interface ListedEntry {
  item: GardenEntry;
  plant: { kind: GardenEntry['kind']; ordinal: number };
  /** Searchable text. */
  text: string;
}

/** "3/26/2026" + "5:42 PM EST" -> a sortable timestamp (time zone ignored). */
export function timestamp(date: string, time: string) {
  const [m, d, y] = date.split('/').map(Number);
  const t = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  let h = t ? Number(t[1]) % 12 : 0;
  if (t && t[3].toUpperCase() === 'PM') h += 12;
  return new Date(y, m - 1, d, h, t ? Number(t[2]) : 0).getTime();
}

/**
 * Every entry, newest first. Plant n of a kind shows entry n % count, so
 * entry i is first shown by plant i of its kind.
 */
export function entriesNewestFirst(): ListedEntry[] {
  const rows: ListedEntry[] = [
    ...LOGS.map((entry, i) => ({
      item: { kind: 'log' as const, entry },
      plant: { kind: 'log' as const, ordinal: plantForEntry('log', i) },
      text: [entry.commonName, entry.scientificName, entry.location, entry.observations].join(' '),
    })),
    ...MEMORIES.map((entry, i) => ({
      item: { kind: 'memory' as const, entry },
      plant: { kind: 'memory' as const, ordinal: plantForEntry('memory', i) },
      text: [entry.prompt, entry.body].join(' '),
    })),
    ...REFLECTIONS.map((entry, i) => ({
      item: { kind: 'reflection' as const, entry },
      plant: { kind: 'reflection' as const, ordinal: plantForEntry('reflection', i) },
      text: [entry.prompt, entry.body ?? ''].join(' '),
    })),
  ];
  return rows
    .map((r) => ({ r, t: timestamp(r.item.entry.date, r.item.entry.time) }))
    .sort((a, b) => b.t - a.t)
    .map(({ r }) => r);
}
