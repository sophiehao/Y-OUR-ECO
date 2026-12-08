import type { GardenEntry } from '../../data/entries';
import { EntryHeader, SpeciesIcon } from './EntryParts';
import styles from './GardenEntry.module.css';

interface EntryTooltipProps {
  item: GardenEntry;
  /** Top-left, in stage pixels. */
  x: number;
  y: number;
}

/** Small card that follows the pointer over a plant (Figma "Tooltip - Log/Memory/Reflection"). */
export function EntryTooltip({ item, x, y }: EntryTooltipProps) {
  return (
    <div className={styles.tooltip} style={{ left: x, top: y }} role="tooltip">
      <EntryHeader kind={item.kind} date={item.entry.date} time={item.entry.time} />
      {item.kind === 'log' ? (
        <div className={styles.tipRow}>
          <span className={styles.tipSpecies}>
            <SpeciesIcon category={item.entry.category} />
            <span className={styles.title}>{item.entry.commonName}</span>
          </span>
          <span className={styles.title}>{item.entry.quantity}</span>
        </div>
      ) : (
        <p className={styles.title}>{item.entry.prompt}</p>
      )}
    </div>
  );
}
