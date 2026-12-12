import { useCallback, useState } from 'react';
import { Navigation } from './components/navigation/Navigation';
import { useNavSection } from './components/navigation/useNavSection';
import { openEntryOnArrival, type EntryTarget } from './components/navigation/openOnArrival';
import { Stage } from './components/stage/Stage';
import { HomePage } from './pages/HomePage';
import { LoggingPage, openNewLogOnArrival } from './pages/LoggingPage';
import { SupportPage } from './pages/SupportPage';
import { DataPage } from './pages/DataPage';
import { ProfilePage } from './pages/ProfilePage';
import styles from './App.module.css';
import backgroundImage from './assets/ui/background.png';

/** Shared shell: background and navigation, plus the selected section's page. */
export function App() {
  const [section, selectSection] = useNavSection();
  // Home's greeting cards: shown when the app loads, and again from the cards button.
  const [nudgesOpen, setNudgesOpen] = useState(true);
  const openNudges = () => {
    selectSection('home');
    setNudgesOpen(true);
  };
  const closeNudges = useCallback(() => setNudgesOpen(false), []);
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
    </Stage>
  );
}
