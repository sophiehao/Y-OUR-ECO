import { useEffect, useRef } from 'react';
import type { Category } from '../../data/categories';
import type { LogEntry } from '../../data/logs';
import { LogPage } from '../log-page/LogPage';
import styles from './PageModal.module.css';
import closeIcon from '../../assets/icons/x.svg';

interface PageModalProps {
  log: LogEntry;
  category: Category;
  onClose: () => void;
  /** Save edits made on the page. */
  onSave?: (patch: Partial<LogEntry>) => void;
  /** Delete this log (then the page closes). */
  onDelete?: () => void;
}

/** A single log page shown on its own. Closes on outside click, × or Escape. */
export function PageModal({ log, category, onClose, onSave, onDelete }: PageModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      // Keep keyboard focus inside the dialog.
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, input, textarea, [tabindex="0"]');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={`${log.commonName} log`}
      >
        <LogPage log={log} category={category} headingLevel="h2" onSave={onSave} onDelete={onDelete} />
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <img src={closeIcon} alt="" width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
