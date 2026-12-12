import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import closeIcon from '../../assets/icons/x.svg';
import { MEMORIES, REFLECTIONS, timestamp, type GardenEntry } from '../../data/entries';
import { EntryPreview } from '../garden-entry/EntryPreview';
import { ShuffleStack } from './ShuffleStack';
import styles from './EntryGallery.module.css';

export type GalleryKind = 'memory' | 'reflection';

/** "reflections" / "memories", for labels. */
const PLURAL: Record<GalleryKind, string> = { memory: 'memories', reflection: 'reflections' };

const TITLE: Record<GalleryKind, string> = {
  memory: 'Your past memories',
  reflection: 'Your past reflections',
};

export interface Card {
  item: GardenEntry;
  /** Reflections are numbered in the order they were written: #1 is the first. */
  tag?: string;
}

const oldestFirst = <T extends { date: string; time: string }>(list: T[]) =>
  [...list].sort((a, b) => timestamp(a.date, a.time) - timestamp(b.date, b.time));

/** Every past memory or reflection, newest first. */
function cardsFor(kind: GalleryKind): Card[] {
  const cards: Card[] =
    kind === 'memory'
      ? oldestFirst(MEMORIES).map((entry) => ({ item: { kind, entry } }))
      : oldestFirst(REFLECTIONS).map((entry, i) => ({ item: { kind, entry }, tag: `Reflection #${i + 1}` }));
  return cards.reverse();
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "12/15/2026" -> "2026-12", a key that sorts by month. */
const monthKey = (date: string) => {
  const [m, , y] = date.split('/').map(Number);
  return `${y}-${String(m).padStart(2, '0')}`;
};
const monthLabel = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};

/** Every month from the newest entry back to the oldest, newest first (empty months included). */
function monthsOf(cards: Card[]): string[] {
  if (!cards.length) return [];
  const keys = cards.map((c) => monthKey(c.item.entry.date)).sort();
  let [y, m] = keys[keys.length - 1].split('-').map(Number);
  const out: string[] = [];
  for (;;) {
    const k = `${y}-${String(m).padStart(2, '0')}`;
    out.push(k);
    if (k <= keys[0]) break;
    m -= 1;
    if (m === 0) {
      m = 12;
      y -= 1;
    }
  }
  return out;
}

interface EntryGalleryProps {
  kind: GalleryKind;
  /** Open at this entry: its month, with it on top of the stack. */
  focusId?: string;
  onClose: () => void;
}

/**
 * A pop-up gallery of every past memory or reflection (Figma "Support - View
 * reflection" 1005:5147 and 1026:6409; memories work the same way). A month
 * timeline on the left: hover a month and click it to see the entries from
 * then, or "All". They show as a shuffle stack (click to cycle through) or a
 * grid. Closes on ×, Escape or outside click.
 */
export function EntryGallery({ kind, focusId, onClose }: EntryGalleryProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cards = useMemo(() => cardsFor(kind), [kind]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      // Keep keyboard focus inside the dialog.
      if (e.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])');
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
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
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const titleId = `gallery-title-${kind}`;

  // Pick a month on the timeline to see what you wrote then.
  const months = useMemo(() => monthsOf(cards), [cards]);
  const focusCard = focusId ? cards.find((c) => c.item.entry.id === focusId) : undefined;
  const focusMonth = focusCard && monthKey(focusCard.item.entry.date);
  const [month, setMonth] = useState<string>(() => focusMonth ?? months[0] ?? 'all');
  const choices = useMemo(() => ['all', ...months], [months]);
  const shown = month === 'all' ? cards : cards.filter((c) => monthKey(c.item.entry.date) === month);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Shuffle (a card stack) or Grid; the grey pill slides under the chosen one.
  const [mode, setMode] = useState<'shuffle' | 'grid'>('shuffle');
  const modeRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 4, w: 0 });
  useLayoutEffect(() => {
    const on = modeRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (on) setPill({ x: on.offsetLeft, w: on.offsetWidth });
  }, [mode, kind]);

  // Up / down arrows move along the timeline, like a slider.
  const onTimelineKey = (e: ReactKeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const next = choices[Math.min(choices.length - 1, Math.max(0, choices.indexOf(month) + step))];
    setMonth(next);
    timelineRef.current?.querySelector<HTMLElement>(`[data-month="${next}"]`)?.focus();
  };

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={styles.frame} data-kind={kind} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        {/* The sheet clips what runs past its edge; the × sits just outside it. */}
        <div className={styles.dialog}>
          <h2 id={titleId} className={styles.title}>
            {TITLE[kind]}
          </h2>

          <div className={styles.timelineLayout}>
            <div
              ref={timelineRef}
              className={styles.timeline}
              role="radiogroup"
              aria-label={`Show ${PLURAL[kind]} from`}
              onKeyDown={onTimelineKey}
            >
              {choices.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  className={styles.mark}
                  data-month={key}
                  aria-checked={month === key}
                  tabIndex={month === key ? 0 : -1}
                  onClick={() => setMonth(key)}
                >
                  <span className={styles.markLabel}>{key === 'all' ? 'All' : monthLabel(key)}</span>
                  <span className={styles.tick} aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className={styles.panel} data-mode={mode}>
              <div ref={modeRef} className={styles.modeToggle} role="group" aria-label="Layout">
                <span
                  className={styles.modePill}
                  aria-hidden="true"
                  style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
                />
                {(['shuffle', 'grid'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={styles.modeOption}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                  >
                    {m === 'shuffle' ? 'Shuffle' : 'Grid'}
                  </button>
                ))}
              </div>

              {/* Re-keyed per month and mode so the cards settle in each time. */}
              {mode === 'shuffle' ? (
                <ShuffleStack
                  key={month}
                  cards={shown}
                  startId={month === focusMonth ? focusId : undefined}
                  emptyText={`No ${PLURAL[kind]} this month.`}
                />
              ) : (
                <div key={month} className={styles.panelGrid}>
                  {/* Masonry: cards alternate left, right, left… so the reading order stays newest first. */}
                  {shown.length > 0 &&
                    [0, 1].map((col) => (
                      <div key={col} className={styles.masonryColumn}>
                        {shown.map(({ item, tag }, i) =>
                          i % 2 === col ? (
                            <div key={item.entry.id} className={styles.cardIn} style={{ '--i': i } as CSSProperties}>
                              <EntryPreview item={item} tag={tag} gallery />
                            </div>
                          ) : null,
                        )}
                      </div>
                    ))}
                  {shown.length === 0 && <p className={styles.empty}>No {PLURAL[kind]} this month.</p>}
                </div>
              )}
            </div>
          </div>
        </div>

        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <img src={closeIcon} alt="" width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
