import { useCallback, useEffect, useRef, useState } from 'react';
import { Ecosystem, type EcosystemControls } from '../components/ecosystem/Ecosystem';
import type { EcosystemView } from '../components/ecosystem/config';
import type { PlantHover, PlantRef } from '../components/ecosystem/scene';
import { EntryTooltip } from '../components/garden-entry/EntryTooltip';
import { EntryPreview } from '../components/garden-entry/EntryPreview';
import { entryForPlant } from '../data/entries';
import caretDown from '../assets/icons/caret-down-20.svg';
import chevronLeft from '../assets/icons/chevron-left.svg';
import legendRule from '../assets/ui/legend-rule.svg';
import styles from './HomePage.module.css';

/** "Open" lays the garden out as a landscape; "Cluster" gathers it on a sphere. */
const VIEWS: { id: EcosystemView; label: string }[] = [
  { id: 'terrain', label: 'Open' },
  { id: 'sphere', label: 'Cluster' },
];

/** The number shown beside "Legend" in Figma. What it counts is still to be decided. */
const LEGEND_COUNT = 44;

/** Tooltip size and gap from the pointer, in stage pixels. */
const TIP_W = 257;
const TIP_H = 110;
const TIP_GAP = 16;

export function HomePage() {
  const [view, setView] = useState<EcosystemView>('terrain');
  const [hover, setHover] = useState<(PlantRef & { x: number; y: number }) | null>(null);
  const [selected, setSelected] = useState<PlantRef | null>(null);
  const homeRef = useRef<HTMLElement>(null);
  const gardenRef = useRef<EcosystemControls>(null);
  const previewRef = useRef<HTMLElement>(null);

  // Pointer position (window pixels) -> stage pixels, placed beside the cursor and kept on screen.
  const onHover = useCallback((h: PlantHover | null) => {
    const home = homeRef.current;
    if (!h || !home) return setHover(null);
    const rect = home.getBoundingClientRect();
    const scale = rect.width / home.offsetWidth || 1;
    const px = (h.clientX - rect.left) / scale;
    const py = (h.clientY - rect.top) / scale;
    const x = px + TIP_GAP + TIP_W > home.offsetWidth ? px - TIP_GAP - TIP_W : px + TIP_GAP;
    const y = py + TIP_GAP + TIP_H > home.offsetHeight ? py - TIP_GAP - TIP_H : py + TIP_GAP;
    setHover({ kind: h.kind, ordinal: h.ordinal, x, y });
  }, []);

  const onSelect = useCallback((p: PlantRef | null) => setSelected(p), []);

  // Escape zooms back out.
  useEffect(() => {
    if (!selected) return;
    previewRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') gardenRef.current?.clearSelection();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const selectedItem = selected && entryForPlant(selected.kind, selected.ordinal);
  const showTip = hover && !(selected && hover.kind === selected.kind && hover.ordinal === selected.ordinal);

  return (
    <main ref={homeRef} className={styles.home}>
      <div className={styles.gradient} aria-hidden="true" />
      <Ecosystem
        ref={gardenRef}
        view={view}
        className={styles.scene}
        onHover={onHover}
        onSelect={onSelect}
      />
      <div className={styles.topFade} aria-hidden="true" />

      <h1 className={styles.subtitle}>Explore your past notes</h1>

      <div className={styles.toggle} data-view={view} role="group" aria-label="Garden layout">
        <span className={styles.highlight} aria-hidden="true" />
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={styles.option}
            aria-pressed={view === v.id}
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Side panel tab. What it opens isn't designed yet. */}
      <button type="button" className={styles.sideTab} aria-label="Open panel">
        <img src={chevronLeft} alt="" width={24} height={24} />
      </button>

      {/* Legend, collapsed. Its open state isn't designed yet. */}
      <section className={styles.legend} aria-label="Legend">
        <div className={styles.legendHead}>
          <p className={styles.legendTitle}>
            Legend <span className={styles.legendCount}>{LEGEND_COUNT}</span>
          </p>
          <img src={caretDown} alt="" width={20} height={20} />
        </div>
        <img className={styles.legendRule} src={legendRule} alt="" width={304.5} height={1} />
      </section>

      {hover && showTip && (
        <EntryTooltip item={entryForPlant(hover.kind, hover.ordinal)} x={hover.x} y={hover.y} />
      )}

      {selected && selectedItem && (
        <div className={styles.previewSlot}>
          <EntryPreview
            key={`${selected.kind}-${selected.ordinal}`}
            ref={previewRef}
            item={selectedItem}
            onView={selectedItem.kind === 'log' ? () => (window.location.hash = 'logging') : undefined}
          />
        </div>
      )}
    </main>
  );
}
