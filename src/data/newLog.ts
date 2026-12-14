/**
 * Turns a filled-in "Create new log" form into a log page and saves it.
 */
import type { NewLogDraft } from '../components/new-log/NewLogForm';
import { addLog, LOGS, type CategoryId, type LogEntry, type MapView } from './logs';
import { findPlace } from './places';
import { SPECIES_GUIDE } from './speciesGuide';
import { readPhoto } from './entryStore';

/** The map image's size in a log page's 320 × 239 map frame (as on most sample logs). */
const CROP_W = 2.3705;
const CROP_H = 1.8066;
const FRAME = { w: 320, h: 239 };
/** The location marker is 45px square. */
const PIN = 45;

/** A map frame centred on the place, with the marker on it. */
export function mapFor(location: string): MapView {
  const place = findPlace(location) ?? { x: 0.78, y: 0.39 }; // unknown places: the default (Pittsburgh) view
  const w = FRAME.w * CROP_W;
  const h = FRAME.h * CROP_H;
  const left = FRAME.w / 2 - place.x * w;
  const top = FRAME.h / 2 - place.y * h;
  return {
    crop: {
      width: `${CROP_W * 100}%`,
      height: `${CROP_H * 100}%`,
      left: `${(left / FRAME.w) * 100}%`,
      top: `${(top / FRAME.h) * 100}%`,
    },
    pin: { x: FRAME.w / 2 - PIN / 2, y: FRAME.h / 2 - PIN / 2 },
  };
}

/** "12/18/26" → "12/18/2026" (the sample logs' format); today if blank or unreadable. */
export function fullDate(text: string) {
  const m = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (!m) {
    const d = new Date();
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }
  const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return `${Number(m[1])}/${Number(m[2])}/${y}`;
}

/** Save the form as a new log; returns it so its page can open. */
export async function saveNewLog(draft: NewLogDraft): Promise<LogEntry> {
  const custom = draft.category === 'custom';
  // "Custom (other)" has no folder yet: borrow the species' usual folder for its icon.
  const guess = SPECIES_GUIDE.find((g) => g.common.toLowerCase() === draft.commonName.toLowerCase());
  const guessed = guess?.category;
  const category: CategoryId =
    draft.category !== 'custom' ? draft.category : guessed && guessed !== 'custom' ? guessed : 'fireflies';
  // New pages go to the front of their folder.
  const inFolder = LOGS.filter((l) => l.category === category);
  const page = inFolder.length ? Math.min(...inFolder.map((l) => l.page)) - 1 : 1;

  const log: LogEntry = {
    id: `added-${Date.now()}`,
    category,
    custom: custom || undefined,
    page,
    commonName: draft.commonName,
    scientificName: draft.scientificName,
    date: fullDate(draft.date),
    time: draft.time,
    photo: draft.photo ? await readPhoto(draft.photo) : '',
    caption: draft.caption,
    location: draft.location,
    map: mapFor(draft.location),
    quantity: draft.quantity,
    temperature: draft.temperature,
    habitat: draft.habitat,
    weather: draft.weather,
    observations: draft.observations,
    behavior: draft.behavior,
  };
  addLog(log);
  return log;
}
