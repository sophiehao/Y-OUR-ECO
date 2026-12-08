import dot from '../../assets/icons/dot.svg';
import speciesFireflies from '../../assets/icons/species-fireflies.svg';
import { CATEGORIES } from '../../data/categories';
import type { CategoryId } from '../../data/logs';
import styles from './GardenEntry.module.css';

export const KIND_LABEL = { log: 'Log', memory: 'Memory', reflection: 'Reflection' } as const;

/** Header row shared by tooltips and previews: type tag, then date • time. */
export function EntryHeader({
  kind,
  date,
  time,
  label,
}: {
  kind: keyof typeof KIND_LABEL;
  date: string;
  time: string;
  /** Tag text in place of the type name, e.g. "Reflection #3". */
  label?: string;
}) {
  return (
    <div className={styles.header}>
      <span className={styles.tag}>{label ?? KIND_LABEL[kind]}</span>
      <span className={styles.when}>
        <span>{date}</span>
        <img src={dot} alt="" width={6} height={6} />
        <span>{time}</span>
      </span>
    </div>
  );
}

/** The log's species icon, dark, at its native size. */
export function SpeciesIcon({ category }: { category: CategoryId }) {
  if (category === 'fireflies') return <img src={speciesFireflies} alt="" width={10} height={26} />;
  // Other species reuse the folder-tab artwork (the same shapes, drawn light), darkened.
  const { src, width, height } = CATEGORIES.find((c) => c.id === category)!.tabIcon;
  return <img className={styles.darken} src={src} alt="" width={width} height={height} />;
}
