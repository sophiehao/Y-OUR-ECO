import { useCallback, useEffect, useState } from 'react';
import { Navigation } from './components/navigation/Navigation';
import { useNavSection } from './components/navigation/useNavSection';
import { openEntryOnArrival, type EntryTarget } from './components/navigation/openOnArrival';
import { Stage } from './components/stage/Stage';
import { HomePage } from './pages/HomePage';
import { LoggingPage, openNewLogOnArrival } from './pages/LoggingPage';
import { SupportPage } from './pages/SupportPage';
import { DataPage } from './pages/DataPage';
import { ProfilePage } from './pages/ProfilePage';
import { Nudges } from './components/nudges/Nudges';
import { REFLECTIONS } from './data/entries';
import styles from './App.module.css';
import backgroundImage from './assets/ui/background.png';

/** The reflection that answers the greeting card's "new visitors" question. */
const VISITORS_REFLECTION_ID =
  REFLECTIONS.find((r) => r.prompt.startsWith('Did you notice any new visitors'))?.id ?? REFLECTIONS[0].id;

/** Shared shell: background and navigation, plus the selected section's page. */
export function App() {
  const [section, selectSection] = useNavSection();
  // Greeting cards: shown when the app opens on Home, and from the cards button on any page.
  const [nudgesOpen, setNudgesOpen] = useState(() => section === 'home');
  // The cards button opens them over whichever page you're on.
  const openNudges = () => setNudgesOpen(true);
  const closeNudges = useCallback(() => setNudgesOpen(false), []);
  // Escape closes them on any page (Home also handles it, in its own order).
  useEffect(() => {
    if (!nudgesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNudgesOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nudgesOpen]);
  // Home's "Log new sighting" button: go to Logging with the new-log form open.
  const logNewSighting = () => {
    openNewLogOnArrival();
    selectSection('logging');
  };
  // "View log / memory / reflection": open that entry where it lives. Logs open on the
  // Logging page; memories and reflections in Support's past memories / reflections.
  const viewEntry = (target: EntryTarget) => {
    openEntryOnArrival(target);
    selectSection(target.kind === 'log' ? 'logging' : 'community');
  };

  return (
    <Stage>
      <div className={styles.background} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>

      <Navigation current={section} onSelect={selectSection} onCheckIn={openNudges} />

      {section === 'home' ? (
        <HomePage nudgesOpen={nudgesOpen} onCloseNudges={closeNudges} onLogNewSighting={logNewSighting} onViewEntry={viewEntry} />
      ) : section === 'logging' ? (
        <LoggingPage />
      ) : section === 'community' ? (
        <SupportPage />
      ) : section === 'map' ? (
        <DataPage />
      ) : (
        <ProfilePage />
      )}

      {nudgesOpen && (
        <Nudges
          onClose={closeNudges}
          onViewReflection={(id) => {
            closeNudges();
            viewEntry({ kind: 'reflection', id: id ?? VISITORS_REFLECTION_ID });
          }}
        />
      )}
    </Stage>
  );
}
