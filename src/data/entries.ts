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
import { LOGS, type LogEntry } from './logs';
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

export interface ColorSwatch {
  color: string;
  /** Diameter and top-left in px inside the 390×206 colour area. */
  size: number;
  left: number;
  top: number;
}

export interface ReflectionEntry {
  id: string;
  prompt: string;
  date: string;
  time: string;
  /** Written reflection, e.g. on conservation in your yard or area. */
  body?: string;
  colors: ColorSwatch[];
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
    colors: [
      { color: '#F6AC00', size: 45, left: 94, top: 101 },
      { color: '#309763', size: 45, left: 178, top: 16 },
      { color: '#4CB351', size: 92, left: 143, top: 68 },
      { color: '#74CAFF', size: 31, left: 127, top: 146 },
      { color: '#D589CE', size: 31, left: 230, top: 70 },
      { color: '#FBB749', size: 14, left: 216, top: 61 },
      { color: '#C98466', size: 26, left: 239, top: 105 },
    ],
  },
  {
    id: 'colors-since-last-week',
    prompt: 'What new colors do you see in your garden compared to last week?',
    date: '2/12/2026',
    time: '10:30 AM EST',
    colors: [],
  },
  ...EXTRA_REFLECTIONS,
];

export type GardenEntry =
  | { kind: 'log'; entry: LogEntry }
  | { kind: 'memory'; entry: MemoryEntry }
  | { kind: 'reflection'; entry: ReflectionEntry };

/** The entry shown by the nth plant of a kind. */
export function entryForPlant(kind: GardenEntry['kind'], ordinal: number): GardenEntry {
  if (kind === 'log') return { kind, entry: LOGS[ordinal % LOGS.length] };
  if (kind === 'memory') return { kind, entry: MEMORIES[ordinal % MEMORIES.length] };
  return { kind, entry: REFLECTIONS[ordinal % REFLECTIONS.length] };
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
      plant: { kind: 'log' as const, ordinal: i },
      text: [entry.commonName, entry.scientificName, entry.location, entry.observations].join(' '),
    })),
    ...MEMORIES.map((entry, i) => ({
      item: { kind: 'memory' as const, entry },
      plant: { kind: 'memory' as const, ordinal: i },
      text: [entry.prompt, entry.body].join(' '),
    })),
    ...REFLECTIONS.map((entry, i) => ({
      item: { kind: 'reflection' as const, entry },
      plant: { kind: 'reflection' as const, ordinal: i },
      text: [entry.prompt, entry.body ?? ''].join(' '),
    })),
  ];
  return rows
    .map((r) => ({ r, t: timestamp(r.item.entry.date, r.item.entry.time) }))
    .sort((a, b) => b.t - a.t)
    .map(({ r }) => r);
}
