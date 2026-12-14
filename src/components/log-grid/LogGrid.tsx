import type { CSSProperties, KeyboardEvent } from 'react';
import { CATEGORIES } from '../../data/categories';
import { logsByCategory, type LogEntry } from '../../data/logs';
import { useEntriesVersion } from '../../data/entryStore';
import { LogPage } from '../log-page/LogPage';
import styles from './LogGrid.module.css';

interface LogGridProps {
  onOpenLog: (log: LogEntry, trigger: HTMLElement) => void;
}

/** React 18 has no typed `inert` prop; this keeps the miniature page out of the tab order. */
const INERT = { inert: "" } as object;

const allEntries = () =>
  CATEGORIES.flatMap((category) => logsByCategory(category.id).map((log) => ({ log, category })));

/**
 * Grid view ("Grid view 1"): every log page at a glance, folder by folder.
 * Clicking a page opens it in the page modal ("Grid view 2").
 */
export function LogGrid({ onOpenLog }: LogGridProps) {
  useEntriesVersion();
  const ENTRIES = allEntries();
  const handleKey = (log: LogEntry) => (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpenLog(log, event.currentTarget);
    }
  };

  return (
    <div className={styles.scroller}>
      <ul className={styles.grid} aria-label="All logs">
        {ENTRIES.map(({ log, category }, i) => (
          <li key={log.id} className={styles.cell} style={{ '--i': i } as CSSProperties}>
            {/* A div, not a <button>: the page inside has its own Edit button. */}
            <div
              role="button"
              tabIndex={0}
              className={styles.card}
              aria-label={`Open ${log.commonName} log`}
              onClick={(e) => onOpenLog(log, e.currentTarget)}
              onKeyDown={handleKey(log)}
            >
              <div className={styles.page} {...INERT}>
                <LogPage log={log} category={category} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
