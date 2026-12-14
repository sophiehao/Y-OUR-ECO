import { useEffect, useMemo, useRef, useState } from 'react';
import chevronLeft from '../../assets/icons/chevron-left.svg';
import closeIcon from '../../assets/icons/x.svg';
import magnifyingGlass from '../../assets/icons/magnifying-glass-14.svg';
import sidebarRule from '../../assets/ui/sidebar-rule.svg';
import { entriesNewestFirst } from '../../data/entries';
import { useEntriesVersion } from '../../data/entryStore';
import type { PlantRef } from '../ecosystem/scene';
import { EntryPreview } from './EntryPreview';
import styles from './GardenSidebar.module.css';

/** React 18 has no typed `inert` prop. */
const INERT = { inert: '' } as object;

interface GardenSidebarProps {
  open: boolean;
  onToggle(): void;
  onClose(): void;
  /** The plant currently zoomed to, if any. */
  selected: PlantRef | null;
  /** Go to an entry's plant. */
  onFind(plant: PlantRef): void;
  onView(plant: PlantRef): void;
}


/**
 * Every entry, newest first, in a panel that slides in from the right
 * (Figma "Home 4" 728:3838). Clicking a card zooms the garden to its plant.
 */
export function GardenSidebar({ open, onToggle, onClose, selected, onFind, onView }: GardenSidebarProps) {
  const [query, setQuery] = useState('');
  // The list updates when you add a log, memory or reflection.
  const version = useEntriesVersion();
  const ALL = useMemo(() => entriesNewestFirst(), [version]);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Close on a click anywhere outside the sidebar (a drag in the garden doesn't count).
  useEffect(() => {
    if (!open) return;
    let down: { x: number; y: number; outside: boolean } | null = null;
    const onDown = (e: PointerEvent) => {
      const outside = !rootRef.current?.contains(e.target as Node);
      down = { x: e.clientX, y: e.clientY, outside };
    };
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (d?.outside && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) onClose();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', onUp, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', onUp, true);
    };
  }, [open, onClose]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ALL.filter((r) => r.text.toLowerCase().includes(q)) : ALL;
  }, [query, ALL]);

  // Bring the selected plant's card into view.
  useEffect(() => {
    if (!open || !selected) return;
    // Scroll only the list (scrollIntoView would also scroll the page around it).
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !el) return;
    const top = el.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + el.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - 8, behavior: 'smooth' });
    }
  }, [open, selected]);

  return (
    <div ref={rootRef} className={styles.sidebar} data-open={open ? '' : undefined}>
      <button
        type="button"
        className={styles.tab}
        aria-expanded={open}
        aria-controls="garden-entries"
        aria-label={open ? 'Hide entries' : 'Show entries'}
        onClick={onToggle}
      >
        <img src={chevronLeft} alt="" width={24} height={24} />
      </button>

      <aside id="garden-entries" className={styles.panel} aria-label="All entries" {...(open ? {} : INERT)}>
        <div className={styles.search}>
          <label className={styles.searchRow}>
            <img src={magnifyingGlass} alt="" width={14} height={14} />
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button type="button" className={styles.close} aria-label="Close entries" onClick={onClose}>
            <img src={closeIcon} alt="" width={16} height={16} />
          </button>
          <img src={sidebarRule} alt="" width={447} height={1} />
        </div>

        <div ref={listRef} className={styles.list}>
          {rows.map((r) => (
            <EntryPreview
              key={`${r.plant.kind}-${r.plant.ordinal}`}
              item={r.item}
              active={selected?.kind === r.plant.kind && selected.ordinal === r.plant.ordinal}
              onFind={() => onFind(r.plant)}
              onView={() => onView(r.plant)}
            />
          ))}
          {rows.length === 0 && <p className={styles.empty}>No entries match “{query}”.</p>}
        </div>
      </aside>
    </div>
  );
}
