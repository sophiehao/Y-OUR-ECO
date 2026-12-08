import { Navigation, type NavSection } from './components/navigation/Navigation';
import { useNavSection } from './components/navigation/useNavSection';
import { Stage } from './components/stage/Stage';
import { HomePage } from './pages/HomePage';
import { LoggingPage } from './pages/LoggingPage';
import styles from './App.module.css';
import backgroundImage from './assets/ui/background.png';

const TITLES: Record<NavSection, string> = {
  home: 'Home',
  logging: 'Logging',
  community: 'Community',
  map: 'Map',
  profile: 'Profile',
};

/** Shared shell: background and navigation, plus the selected section's page. */
export function App() {
  const [section, selectSection] = useNavSection();

  return (
    <Stage>
      <div className={styles.background} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>

      <Navigation current={section} onSelect={selectSection} />

      {section === 'home' ? (
        <HomePage />
      ) : section === 'logging' ? (
        <LoggingPage />
      ) : (
        // Only Home and Logging are designed so far.
        <main className={styles.placeholder}>
          <h1>{TITLES[section]}</h1>
          <p>This page hasn't been built yet.</p>
        </main>
      )}
    </Stage>
  );
}
