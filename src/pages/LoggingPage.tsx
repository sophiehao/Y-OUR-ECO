import { useCallback, useRef, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import type { LogEntry } from '../data/logs';
import { Binder } from '../components/binder/Binder';
import { PageModal } from '../components/page-modal/PageModal';
import { LogGrid } from '../components/log-grid/LogGrid';
import { LogToolbar, type LogView } from '../components/toolbar/LogToolbar';
import styles from './LoggingPage.module.css';

/** Remembers Default vs Grid for the tab's session, e.g. across nav switches. */
const VIEW_KEY = 'your-eco:log-view';
const readView = (): LogView => {
  try {
    return sessionStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'default';
  } catch {
    return 'default';
  }
};

/** The logging page (binoculars in the nav): every logged sighting, by folder. */
export function LoggingPage() {
  const [view, setViewState] = useState<LogView>(readView);
  const setView = useCallback((next: LogView) => {
    setViewState(next);
    try {
      sessionStorage.setItem(VIEW_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice just isn't remembered.
    }
  }, []);
  const [openLog, setOpenLog] = useState<LogEntry | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const handleOpen = useCallback((log: LogEntry, from: HTMLElement) => {
    trigger.current = from;
    setOpenLog(log);
  }, []);

  const handleClose = useCallback(() => {
    setOpenLog(null);
    trigger.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <main>
        <h1 className={styles.srOnly}>Your logs</h1>
        <LogToolbar view={view} onViewChange={setView} />
        {view === 'default' ? (
          <Binder frozen={openLog !== null} onOpenLog={handleOpen} />
        ) : (
          <LogGrid onOpenLog={handleOpen} />
        )}
      </main>

      {openLog && (
        <PageModal
          log={openLog}
          category={CATEGORIES.find((c) => c.id === openLog.category)!}
          onClose={handleClose}
        />
      )}
    </>
  );
}
