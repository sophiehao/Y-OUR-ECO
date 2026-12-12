import { useCallback, useEffect, useRef, useState } from 'react';
import { Ecosystem, type EcosystemControls } from '../components/ecosystem/Ecosystem';
import { ECOSYSTEM_CONFIG, type EcosystemView } from '../components/ecosystem/config';
import type { PlantHover, PlantRef } from '../components/ecosystem/scene';
import { EntryTooltip } from '../components/garden-entry/EntryTooltip';
import { EntryPreview } from '../components/garden-entry/EntryPreview';
import { GardenSidebar } from '../components/garden-entry/GardenSidebar';
import { GardenLegend } from '../components/garden-entry/GardenLegend';
import { Nudges } from '../components/nudges/Nudges';
import { REFLECTIONS, entryForPlant } from '../data/entries';
import type { EntryTarget } from '../components/navigation/openOnArrival';
import plusIcon from '../assets/icons/plus-lightest-20.svg';
import styles from './HomePage.module.css';

/** "Open" lays the garden out as a landscape; "Cluster" gathers it on a sphere. */
const VIEWS: { id: EcosystemView; label: string }[] = [
  { id: 'terrain', label: 'Open' },
  { id: 'sphere', label: 'Cluster' },
];

/** Plants of each kind in the garden (one per entry). */
const PLANT_COUNTS = {
  log: ECOSYSTEM_CONFIG.nLogs,
  memory: ECOSYSTEM_CONFIG.nMems,
  reflection: ECOSYSTEM_CONFIG.nRefs,
};

/** The reflection that answers the greeting card's "new visitors" question. */
const VISITORS_REFLECTION = Math.max(
  0,
  REFLECTIONS.findIndex((r) => r.prompt.startsWith('Did you notice any new visitors')),
);

/** Tooltip size and gap from the pointer, in stage pixels. */
const TIP_W = 257;
const TIP_H = 110;
const TIP_GAP = 16;

interface HomePageProps {
  /** Greeting cards (memory, reflection, news) over the garden. */
  nudgesOpen: boolean;
  onCloseNudges: () => void;
  /** Opens the Logging page's new-sighting form. */
  onLogNewSighting: () => void;
  /** "View log / memory / reflection": open that entry on its own page. */
  onViewEntry: (target: EntryTarget) => void;
}

export function HomePage({ nudgesOpen, onCloseNudges, onLogNewSighting, onViewEntry }: HomePageProps) {
  const viewPlant = (p: PlantRef) => onViewEntry({ kind: p.kind, id: entryForPlant(p.kind, p.ordinal).entry.id });
  const [view, setView] = useState<EcosystemView>('terrain');
  const [hover, setHover] = useState<(PlantRef & { x: number; y: number }) | null>(null);
  const [selected, setSelected] = useState<PlantRef | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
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

  // Zooming to a plant puts its preview where the greeting cards sit, so they close.
  const onSelect = useCallback(
    (p: PlantRef | null) => {
      setSelected(p);
      if (p) onCloseNudges();
    },
    [onCloseNudges],
  );
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // The floating preview gets focus; with the sidebar open, the sidebar shows the entry instead.
  useEffect(() => {
    if (selected && !sidebarOpen) previewRef.current?.focus({ preventScroll: true });
  }, [selected, sidebarOpen]);

  // Escape closes the greeting cards, then zooms back out, then closes the sidebar.
  useEffect(() => {
    if (!nudgesOpen && !selected && !sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (nudgesOpen) onCloseNudges();
      else if (selected) gardenRef.current?.clearSelection();
      else setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nudgesOpen, onCloseNudges, selected, sidebarOpen]);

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

      <button type="button" className={styles.logButton} onClick={onLogNewSighting}>
        <img src={plusIcon} alt="" width={20} height={20} />
        Log new sighting
      </button>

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

      <GardenLegend open={legendOpen} onToggle={() => setLegendOpen((o) => !o)} counts={PLANT_COUNTS} />

      <GardenSidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((o) => !o)}
        onClose={closeSidebar}
        selected={selected}
        onFind={(p) => gardenRef.current?.selectPlant(p)}
        onView={viewPlant}
      />

      {nudgesOpen && (
        <Nudges
          onClose={onCloseNudges}
          onViewReflection={() => viewPlant({ kind: 'reflection', ordinal: VISITORS_REFLECTION })}
        />
      )}

      {hover && showTip && (
        <EntryTooltip item={entryForPlant(hover.kind, hover.ordinal)} x={hover.x} y={hover.y} />
      )}

      {selected && selectedItem && !sidebarOpen && (
        <div className={styles.previewSlot}>
          <EntryPreview
            key={`${selected.kind}-${selected.ordinal}`}
            ref={previewRef}
            item={selectedItem}
            onView={() => viewPlant(selected)}
          />
        </div>
      )}
    </main>
  );
}
