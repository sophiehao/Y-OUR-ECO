import { useCallback, useEffect, useState } from 'react';
import { ActivitySheet } from '../components/binder/ActivityCard';
import { setViewMode } from '../data/viewMode';
import { MobileLogForm } from './MobileLogForm';
import { PromptSheet } from './PromptSheet';
import styles from './Mobile.module.css';
import desktopIcon from '../assets/icons/desktop-24.svg';
import plusLight from '../assets/icons/plus-lightest-20.svg';
import penIcon from '../assets/icons/pen-20.svg';
import brainIcon from '../assets/icons/brain-20.svg';

type Screen = 'home' | 'log';
type Sheet = 'memory' | 'reflection' | null;

/** React 18 doesn't know `inert` yet. */
const INERT = { inert: '' } as object;

const TOASTS = { log: 'Log added!', memory: 'Memory added!', reflection: 'Reflection added!' };

/**
 * The phone layout (Figma 728:4103 and its flows), shown when "Mobile view" is on.
 * Home has the three entry buttons and your activity; the computer icon goes back
 * to the desktop site.
 */
export function MobileApp() {
  const [screen, setScreen] = useState<Screen>('home');
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);

  const say = (kind: keyof typeof TOASTS) => setToast({ text: TOASTS[kind], key: Date.now() });
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const closeSheet = useCallback(() => setSheet(null), []);
  const closeLog = useCallback(() => setScreen('home'), []);

  // Each screen starts at the top.
  useEffect(() => {
    document.getElementById('mobile-scroll')?.scrollTo({ top: 0 });
  }, [screen]);

  return (
    <div id="mobile-scroll" className={styles.screen}>
      <div className={styles.phone}>
        {screen === 'log' ? (
          <MobileLogForm
            onClose={closeLog}
            onSaved={() => {
              setScreen('home');
              say('log');
            }}
          />
        ) : (
          <main className={styles.home}>
            <header className={styles.header}>
              <p className={styles.wordmark}>Y(OUR) ECO</p>
              <button
                type="button"
                className={styles.desktopButton}
                onClick={() => setViewMode('desktop')}
                aria-label="Switch to desktop view"
              >
                <img src={desktopIcon} alt="" width={24} height={24} />
              </button>
            </header>

            {toast && (
              <p key={toast.key} className={styles.toast} role="status">
                {toast.text}
              </p>
            )}

            <div className={styles.homeContent} {...(sheet ? INERT : {})}>
              <div className={styles.homeButtons}>
                <button type="button" className={styles.logButton} onClick={() => setScreen('log')}>
                  <img src={plusLight} alt="" width={20} height={20} />
                  Log new sighting
                </button>
                <button type="button" className={styles.promptButton} onClick={() => setSheet('reflection')}>
                  <img src={penIcon} alt="" width={20} height={20} />
                  Answer today’s reflection
                </button>
                <button type="button" className={styles.promptButton} onClick={() => setSheet('memory')}>
                  <img src={brainIcon} alt="" width={20} height={20} />
                  Answer today’s memory
                </button>
              </div>
              <ActivitySheet size="mobile" />
            </div>

            {sheet && (
              <PromptSheet
                key={sheet}
                kind={sheet}
                onClose={closeSheet}
                onSaved={() => {
                  setSheet(null);
                  say(sheet);
                }}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
