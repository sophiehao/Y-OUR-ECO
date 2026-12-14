import { LOGS } from './logs';
import { entriesChanged, useEntriesVersion } from './entryStore';

/**
 * The signed-in person's profile. SAMPLE ONLY: there are no accounts yet, so
 * these values come from the Profile frame in Figma (1026:5881).
 */
export const PROFILE = {
  name: 'Sophie Hao',
  profileId: '432928DF32',
  /** Shown as "Joined" and as "Started" in Your activity. */
  joined: '9/25/25',
  /** Days in a row with a new entry. Needs real activity data to work out. */
  streakDays: 2,
};

const streakDays = PROFILE.streakDays;

/** Your name and photo, as you set them with "Edit" (kept in this browser). */
export interface ProfileEdits {
  name: string;
  /** A data URL, or empty for the grey placeholder. */
  photo: string;
}
const EDITS_KEY = 'yourEco.profile';

function loadEdits(): ProfileEdits {
  try {
    const saved = JSON.parse(localStorage.getItem(EDITS_KEY) ?? 'null') as Partial<ProfileEdits> | null;
    return { name: saved?.name || PROFILE.name, photo: saved?.photo ?? '' };
  } catch {
    return { name: PROFILE.name, photo: '' };
  }
}
let edits = loadEdits();

/** The current name and photo; re-renders when they change. */
export function useProfileEdits(): ProfileEdits {
  useEntriesVersion();
  return edits;
}

export function saveProfileEdits(next: ProfileEdits) {
  edits = { name: next.name.trim() || PROFILE.name, photo: next.photo };
  try {
    localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
  } catch {
    /* storage full or off: kept until the page reloads */
  }
  entriesChanged();
}

/** "Your activity" numbers (worked out fresh, so added logs count), shown on the Logging binder and on Profile.
 *  Logs, places and species are counted from your logs (logs.ts). */
export function activityStats() {
  return {
    totalLogs: String(LOGS.length),
    streak: `${streakDays} ${streakDays === 1 ? 'day' : 'days'}`,
    places: String(new Set(LOGS.map((l) => l.location).filter(Boolean)).size),
    species: String(new Set(LOGS.map((l) => l.commonName)).size),
    started: PROFILE.joined,
  };
}
