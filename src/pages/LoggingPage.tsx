import { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import { deleteLog, LOGS, updateLog, type LogEntry } from '../data/logs';
import { Binder } from '../components/binder/Binder';
import { PageModal } from '../components/page-modal/PageModal';
import { LogGrid } from '../components/log-grid/LogGrid';
import { LogToolbar, type LogView } from '../components/toolbar/LogToolbar';
import { NewLogForm, type NewLogDraft } from '../components/new-log/NewLogForm';
import { saveNewLog } from '../data/newLog';
import { takeEntryTarget } from '../components/navigation/openOnArrival';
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

/** React 18 has no typed `inert` prop. */
const INERT = { inert: '' } as object;

/** How long the outgoing view takes to fade (matches .view[data-leaving]). */
const EXIT_MS = 200;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Set by Home's "Log new sighting" button so the form opens when this page mounts.
let pendingNewLog = false;
export function openNewLogOnArrival() {
  pendingNewLog = true;
}

/** The logging page (binoculars in the nav): every logged sighting, by folder. */
export function LoggingPage() {
  // `selected` follows the toggle at once; `shown` switches once the
  // outgoing view has faded out, and the incoming one animates in.
  const [selected, setSelected] = useState<LogView>(readView);
  const [shown, setShown] = useState<LogView>(selected);
  const switchTimer = useRef<number>();

  const setView = useCallback((next: LogView) => {
    setSelected(next);
    try {
      sessionStorage.setItem(VIEW_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice just isn't remembered.
    }
    window.clearTimeout(switchTimer.current);
    switchTimer.current = window.setTimeout(
      () => setShown(next),
      prefersReducedMotion() ? 0 : EXIT_MS,
    );
  }, []);
  useEffect(() => () => window.clearTimeout(switchTimer.current), []);
  const leaving = selected !== shown;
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

  const [creating, setCreating] = useState(false);
  const newLogTrigger = useRef<HTMLElement | null>(null);
  const openNewLog = useCallback(() => {
    newLogTrigger.current = document.activeElement as HTMLElement | null;
    setCreating(true);
  }, []);
  const closeNewLog = useCallback(() => {
    setCreating(false);
    newLogTrigger.current?.focus({ preventScroll: true });
  }, []);
  // Submitting saves the log (binder, garden, profile and map all update),
  // then opens its new page.
  const submitNewLog = useCallback(
    async (draft: NewLogDraft) => {
      const log = await saveNewLog(draft);
      setCreating(false);
      setOpenLog(log);
    },
    [],
  );
  // "View log" on Home: open that log's page.
  useEffect(() => {
    const target = takeEntryTarget(['log']);
    const log = target && LOGS.find((l) => l.id === target.id);
    if (log) setOpenLog(log);
  }, []);
  useEffect(() => {
    if (!pendingNewLog) return;
    pendingNewLog = false;
    setCreating(true);
  }, []);

  return (
    <>
      <main>
        <h1 className={styles.srOnly}>Your logs</h1>
        {/* Under the wordmark (Figma "Log home" 728:3904). */}
        <p className={styles.subtitle}>Log and track species you’ve spotted.</p>
        <LogToolbar
          view={selected}
          onViewChange={setView}
          onNewLog={openNewLog}
          actionsHidden={creating}
        />
        <div
          key={shown}
          className={styles.view}
          data-view={shown}
          data-leaving={leaving || undefined}
          data-covered={creating || undefined}
          {...(creating ? INERT : {})}
        >
          {shown === 'default' ? (
            <Binder frozen={openLog !== null || leaving || creating} onOpenLog={handleOpen} />
          ) : (
            <LogGrid onOpenLog={handleOpen} />
          )}
        </div>
      </main>

      {creating && <NewLogForm onSubmit={submitNewLog} onClose={closeNewLog} />}

      {openLog && (
        <PageModal
          log={openLog}
          category={CATEGORIES.find((c) => c.id === openLog.category)!}
          onClose={handleClose}
          onSave={(patch) => updateLog(openLog.id, patch)}
          onDelete={() => {
            deleteLog(openLog.id);
            handleClose();
          }}
        />
      )}
    </>
  );
}
