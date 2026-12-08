import { useCallback, useEffect, useState } from 'react';
import type { NavSection } from './Navigation';

const SECTIONS: NavSection[] = ['home', 'logging', 'community', 'map', 'profile'];
/** The logging page is the only one built so far, so it is the fallback. */
const DEFAULT_SECTION: NavSection = 'logging';

const fromHash = (): NavSection => {
  const id = window.location.hash.slice(1);
  return (SECTIONS as string[]).includes(id) ? (id as NavSection) : DEFAULT_SECTION;
};

/**
 * Which nav item is selected. Kept in the URL hash (#home, #logging, …) so
 * the selection survives a reload and the browser's back button works.
 */
export function useNavSection() {
  const [section, setSection] = useState<NavSection>(fromHash);

  useEffect(() => {
    const onHashChange = () => setSection(fromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const select = useCallback((next: NavSection) => {
    setSection(next);
    if (window.location.hash !== `#${next}`) window.location.hash = next;
  }, []);

  return [section, select] as const;
}
