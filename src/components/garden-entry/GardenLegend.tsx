import caretDown from '../../assets/icons/caret-down-20.svg';
import legendRule from '../../assets/ui/legend-rule.svg';
import legendLog from '../../assets/ui/legend-log.svg';
import legendMemory from '../../assets/ui/legend-memory.svg';
import legendReflection from '../../assets/ui/legend-reflection.svg';
import type { PlantKind } from '../ecosystem/scene';
import styles from './GardenLegend.module.css';

/** React 18 has no typed `inert` prop. */
const INERT = { inert: '' } as object;

interface GardenLegendProps {
  open: boolean;
  onToggle(): void;
  /** How many plants of each kind the garden shows. */
  counts: { log: number; memory: number; reflection: number };
  /** Kinds switched off: their plants are hidden from the garden. */
  hidden: PlantKind[];
  /** Click a tile to hide or show that kind of plant. */
  onToggleKind(kind: PlantKind): void;
}

const KINDS = [
  { id: 'log', label: 'Log', icon: legendLog, width: 56 },
  { id: 'memory', label: 'Memory', icon: legendMemory, width: 55.3528 },
  { id: 'reflection', label: 'Reflection', icon: legendReflection, width: 60 },
] as const;

/** Legend: collapsed shows the total; expanded explains each plant (Figma 934:29670 / 934:29672). */
export function GardenLegend({ open, onToggle, counts, hidden, onToggleKind }: GardenLegendProps) {
  const total = counts.log + counts.memory + counts.reflection;
  return (
    <section className={styles.legend} data-open={open ? '' : undefined} aria-label="Legend">
      <button type="button" className={styles.head} aria-expanded={open} aria-controls="garden-legend" onClick={onToggle}>
        <span className={styles.title}>
          Legend <span className={styles.count}>{total}</span>
        </span>
        <img className={styles.caret} src={caretDown} alt="" width={20} height={20} />
      </button>
      <img className={styles.rule} src={legendRule} alt="" width={304.5} height={1} />

      <div id="garden-legend" className={styles.body} {...(open ? {} : INERT)}>
        <ul className={styles.tiles}>
          {KINDS.map((k) => (
            <li key={k.id}>
              <button
                type="button"
                className={styles.tile}
                aria-pressed={!hidden.includes(k.id)}
                aria-label={`${k.label} plants (${counts[k.id]}): ${hidden.includes(k.id) ? 'hidden, click to show' : 'shown, click to hide'}`}
                onClick={() => onToggleKind(k.id)}
              >
                <img src={k.icon} alt="" width={k.width} height={70.8} />
                <span className={styles.tileLabel}>{k.label}</span>
                <span className={styles.tileCount}>{counts[k.id]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
