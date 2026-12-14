import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FocusEvent, PointerEvent } from 'react';
import { CATEGORIES } from '../../data/categories';
import { logsByCategory, type LogEntry } from '../../data/logs';
import { useEntriesVersion } from '../../data/entryStore';
import { LogPage } from '../log-page/LogPage';
import { ActivityCard } from './ActivityCard';
import { Folder } from './Folder';
import { useStageSize } from '../stage/Stage';
import { binderScale, layoutFor, stackTop, zFor } from './layout';
import styles from './Binder.module.css';

/** Matches --dur-fan; tab hovers are ignored while folders are sliding. */
const FAN_DURATION_MS = 520;
/** Grace period before collapsing, so brushing past an edge doesn't snap shut. */
const COLLAPSE_DELAY_MS = 180;

interface BinderProps {
  /** Pause hover handling (e.g. while a page is open in the modal). */
  frozen: boolean;
  onOpenLog: (log: LogEntry, trigger: HTMLElement) => void;
}

/**
 * The stack of category folders. Collapsed by default; hovering a folder fans
 * the stack out to reveal that folder's pages. Hovering a page lifts it, and
 * clicking it opens the page on its own.
 */
export function Binder({ frozen, onOpenLog }: BinderProps) {
  const [open, setOpen] = useState<number | null>(null);
  const stage = useStageSize();
  // The binder is drawn larger than the design (see binderScale), so it lays
  // itself out on a correspondingly narrower stage.
  const scale = binderScale(stage.width);
  const width = stage.width / scale;
  const layout = useMemo(() => layoutFor(open, width), [open, width]);
  const top = stackTop(stage.height, scale);
  const version = useEntriesVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pages = useMemo(() => CATEGORIES.map((c) => logsByCategory(c.id)), [version]);

  // After a switch, ignore tabs until the slide settles, then ignore the tab
  // that ended up under the pointer until the pointer leaves it. This stops
  // the stack from cascading through folders as tabs slide under the cursor.
  const lock = useRef<{ until: number; tab: number | null | undefined }>({ until: 0, tab: null });
  const collapseTimer = useRef<number>();

  const openFolder = useCallback((index: number) => {
    window.clearTimeout(collapseTimer.current);
    setOpen((current) => {
      if (current === index) return current;
      lock.current = { until: performance.now() + FAN_DURATION_MS, tab: undefined };
      return index;
    });
  }, []);

  const scheduleCollapse = useCallback(() => {
    window.clearTimeout(collapseTimer.current);
    collapseTimer.current = window.setTimeout(() => setOpen(null), COLLAPSE_DELAY_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(collapseTimer.current), []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (frozen) return;
    window.clearTimeout(collapseTimer.current);
    const target = event.target as HTMLElement;

    if (open === null) {
      const cat = target.closest<HTMLElement>('[data-cat]');
      if (cat) openFolder(Number(cat.dataset.cat));
      return;
    }

    const tabEl = target.closest<HTMLElement>('[data-tab]');
    const tab = tabEl ? Number(tabEl.dataset.tab) : null;
    const l = lock.current;
    if (performance.now() < l.until) return;
    if (l.tab !== null) {
      if (l.tab === undefined) l.tab = tab;
      if (tab === null || tab !== l.tab) l.tab = null;
      else return;
    }
    if (tab !== null && tab !== open) openFolder(tab);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (frozen) return;
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleCollapse();
  };

  return (
    <div
      className={styles.binder}
      data-state={open === null ? 'collapsed' : 'open'}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => !frozen && scheduleCollapse()}
      onBlur={handleBlur}
      style={{
        top,
        width,
        height: (stage.height - top) / scale,
        transform: `scale(${scale})`,
      }}
    >
      {CATEGORIES.map((category, i) => {
        const { folderX, pagesX, clipLeft } = layout[i];
        const isOpen = open === i;
        const [front, back] = pages[i];

        return [
          <Folder
            key={`${category.id}-folder`}
            category={category}
            index={i}
            x={folderX}
            zIndex={zFor(i, 'folder')}
            isOpen={isOpen}
            onActivate={openFolder}
          >
            {i === 0 && <ActivityCard />}
          </Folder>,
          ...[front, back].filter(Boolean).map((log, p) => (
            <div
              key={log.id}
              role="button"
              className={styles.page}
              data-cat={i}
              data-active={isOpen || undefined}
              tabIndex={isOpen ? 0 : -1}
              aria-label={`Open ${log.commonName} log`}
              style={
                {
                  '--x': `${pagesX[p]}px`,
                  '--clip-left': `${clipLeft?.[p] ?? 0}px`,
                  zIndex: zFor(i, p === 0 ? 'front-page' : 'back-page'),
                } as CSSProperties
              }
              onClick={(e) => (isOpen ? onOpenLog(log, e.currentTarget) : openFolder(i))}
              onKeyDown={(e) => {
                if (isOpen && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onOpenLog(log, e.currentTarget);
                }
              }}
            >
              <div className={styles.lift}>
                <LogPage log={log} category={category} />
              </div>
            </div>
          )),
        ];
      })}
    </div>
  );
}
