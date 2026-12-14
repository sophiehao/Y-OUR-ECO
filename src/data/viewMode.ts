import { useSyncExternalStore } from 'react';

/**
 * Desktop or mobile layout. Switched from Profile ("Mobile view") and from the
 * computer icon on mobile Home; remembered in this browser.
 */
export type ViewMode = 'desktop' | 'mobile';

const KEY = 'yourEco.view';
const listeners = new Set<() => void>();

function read(): ViewMode {
  try {
    return localStorage.getItem(KEY) === 'mobile' ? 'mobile' : 'desktop';
  } catch {
    return 'desktop';
  }
}

let mode: ViewMode = read();

export function setViewMode(next: ViewMode) {
  mode = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: the switch still works until reload */
  }
  listeners.forEach((l) => l());
}

export function useViewMode(): ViewMode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => mode,
  );
}
