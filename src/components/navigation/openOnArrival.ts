import type { GardenEntry } from '../../data/entries';

/** An entry to open once its page appears: a log, memory or reflection, by id. */
export interface EntryTarget {
  kind: GardenEntry['kind'];
  id: string;
}

let pending: EntryTarget | null = null;

/** Remember which entry to open; the page that shows it opens it when it mounts. */
export function openEntryOnArrival(target: EntryTarget) {
  pending = target;
}

/** The waiting entry, if it's one of these kinds (and forget it, so it opens once). */
export function takeEntryTarget(kinds: GardenEntry['kind'][]): EntryTarget | null {
  if (!pending || !kinds.includes(pending.kind)) return null;
  const t = pending;
  pending = null;
  return t;
}

let pendingArticle: string | null = null;

/** Remember a news article to open; Support opens its News tab at it when it mounts. */
export function openArticleOnArrival(id: string) {
  pendingArticle = id;
}

/** The waiting article's id, if any. */
export function peekArticle(): string | null {
  return pendingArticle;
}
/** Forget it once it's open, so it opens only once. */
export function clearArticle() {
  pendingArticle = null;
}
