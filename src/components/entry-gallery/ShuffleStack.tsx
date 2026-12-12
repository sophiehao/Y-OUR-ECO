import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { GardenEntry } from '../../data/entries';
import { EntryHeader } from '../garden-entry/EntryParts';
import cardStyles from '../garden-entry/GardenEntry.module.css';
import glow from '../../assets/ui/shuffle-glow.svg';
import styles from './EntryGallery.module.css';

export interface ShuffleCard {
  item: GardenEntry;
  tag?: string;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Shuffle mode of past reflections and memories (Figma 1005:5147): one large card on top of
 * a small stack. Clicking the stack (or Enter / Space) flicks the top card out
 * to the side and tucks it in at the back, and the next card comes forward.
 */
export function ShuffleStack({
  cards,
  emptyText,
  startId,
}: {
  cards: ShuffleCard[];
  emptyText: string;
  /** The card to put on top first. */
  startId?: string;
}) {
  const [index, setIndex] = useState(() => Math.max(0, cards.findIndex((c) => c.item.entry.id === startId)));
  const [flying, setFlying] = useState<string | null>(null);
  const n = cards.length;

  const next = () => {
    if (n < 2 || flying) return;
    if (!reducedMotion()) setFlying(cards[index].item.entry.id);
    setIndex((i) => (i + 1) % n);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      next();
    }
  };

  if (n === 0) return <p className={styles.shuffleEmpty}>{emptyText}</p>;

  return (
    <div className={styles.shuffle}>
      <img className={styles.glow} src={glow} alt="" width={708} height={708} />
      <div
        className={styles.stack}
        role="button"
        tabIndex={0}
        aria-label={n > 1 ? 'Show the next card' : undefined}
        aria-disabled={n < 2 || undefined}
        onClick={next}
        onKeyDown={onKey}
      >
        {cards.map(({ item, tag }, i) => {
          if (item.kind === 'log') return null;
          const { entry } = item;
          const depth = (i - index + n) % n;
          const isFlying = entry.id === flying;
          if (depth > 2 && !isFlying) return null;
          return (
            <article
              key={entry.id}
              className={styles.stackCard}
              data-depth={Math.min(depth, 2)}
              data-flying={isFlying || undefined}
              aria-hidden={depth !== 0}
              style={{ zIndex: isFlying ? undefined : 10 - depth } as CSSProperties}
              onAnimationEnd={isFlying ? () => setFlying(null) : undefined}
            >
              <div className={styles.stackHead}>
                <EntryHeader kind={item.kind} date={entry.date} time={entry.time} label={tag} />
                <h3 className={styles.stackPrompt}>{entry.prompt}</h3>
              </div>
              {entry.body && <p className={styles.stackBody}>{entry.body}</p>}
              {entry.photo && (
                <div className={cardStyles.photo}>
                  <img
                    src={entry.photo}
                    alt=""
                    style={'photoCrop' in entry ? entry.photoCrop : undefined}
                    className={'photoCrop' in entry && entry.photoCrop ? cardStyles.photoCrop : cardStyles.photoCover}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
      <p className={styles.count} aria-live="polite">
        {index + 1}/{n}
      </p>
    </div>
  );
}
