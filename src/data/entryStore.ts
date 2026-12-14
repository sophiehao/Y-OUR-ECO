/**
 * What you add (logs, memories, reflections) is kept in this browser until
 * there's a backend: saved to localStorage, and announced so every view that
 * shows entries re-renders (useEntriesVersion).
 */
import { useSyncExternalStore } from 'react';

let version = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Tell every view showing entries that something was added. */
export function entriesChanged() {
  version++;
  listeners.forEach((fn) => fn());
}

/** Re-render when an entry is added; the number changes each time. */
export function useEntriesVersion() {
  return useSyncExternalStore(subscribe, () => version);
}

/** Saved entries of one kind (empty if storage is unavailable). */
export function loadSaved<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

/** Save entries of one kind. Storage can be full (big photos) or off; then they
 *  still show until the page reloads. */
export function save<T>(key: string, items: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* not kept after reload */
  }
}

/** A photo file as a data URL, so it can be saved with the entry. Shrunk to at
 *  most 1200px on its long side (JPEG), so a few photos don't fill the
 *  browser's storage. */
export function readPhoto(file: File, maxSide = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * k);
      canvas.height = Math.round(img.naturalHeight * k);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that photo'));
    };
    img.src = url;
  });
}

/** Today as "12/13/2026" and now as "6:42 PM EST", like the sample entries. */
export function nowStamp(d = new Date()) {
  const date = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  let h = d.getHours() % 12;
  if (h === 0) h = 12;
  const zone =
    new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
      .formatToParts(d)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  const time = `${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}${zone ? ` ${zone}` : ''}`;
  return { date, time };
}
