import { LOGS } from './logs';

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
