import { useEffect, useMemo, useRef } from 'react';
import closeIcon from '../../assets/icons/x.svg';
import { MEMORIES, REFLECTIONS, timestamp, type GardenEntry } from '../../data/entries';
import { EntryPreview } from '../garden-entry/EntryPreview';
import styles from './EntryGallery.module.css';

export type GalleryKind = 'memory' | 'reflection';

const TITLE: Record<GalleryKind, string> = {
  memory: 'Your past memories',
  reflection: 'Your past reflections',
};

interface Card {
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

interface EntryGalleryProps {
  kind: GalleryKind;
  onClose: () => void;
}

/**
 * A pop-up gallery of every past memory or reflection, as preview cards in
 * three columns (Figma "Support - View past memories" 958:5391 and
 * "Support - View reflection" 958:5174). Closes on ×, Escape or outside click.
 */
export function EntryGallery({ kind, onClose }: EntryGalleryProps) {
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
      // Keep keyboard focus inside the dialog (only the × is focusable).
      if (e.key === 'Tab') {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const titleId = `gallery-title-${kind}`;

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={styles.dialog} data-kind={kind} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId} className={styles.title}>
          {TITLE[kind]}
        </h2>

        <div className={styles.grid}>
          {cards.map(({ item, tag }) => (
            <EntryPreview key={item.entry.id} item={item} tag={tag} gallery />
          ))}
        </div>

        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <img src={closeIcon} alt="" width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
