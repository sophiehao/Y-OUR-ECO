import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { DateRangeSlider } from '../components/data-map/DateRangeSlider';
import { SightingsMap, type ShownSpot } from '../components/data-map/SightingsMap';
import { FOLDER_MENU, type FolderChoice } from '../data/folderMenu';
import { mapSpots, countBetween, dateToDay, dayToDate } from '../data/sightings';
import texture from '../assets/map/map-texture.png';
import funnelIcon from '../assets/icons/funnel-20.svg';
import styles from './DataPage.module.css';

type Scope = 'all' | 'yours';

const ALL_FOLDERS = FOLDER_MENU.map((f) => f.id);
// Circle size: diameter grows with the number of sightings, from a small dot up to
// the design's largest (≈233px). The 0.9 power keeps most circles small, so only
// the busiest species in the busiest places get big, as in the design.
const MIN_D = 12;
const MAX_D = 232;
const SIZE_POWER = 0.9;

const shortDate = (day: number) =>
  dayToDate(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/**
 * Data (the globe icon): everyone's sightings, and yours, on a map of the US
 * (Figma 728:4065, with the filter open in 1031:8154). The slider picks the dates,
 * All / Yours picks whose sightings, and Filter picks which kinds of species.
 */
export function DataPage() {
  // The design's starting range: March 24, 2024 – June 14, 2025.
  const [range, setRange] = useState<[number, number]>([dateToDay(2024, 3, 24), dateToDay(2025, 6, 14)]);
  const [scope, setScope] = useState<Scope>('all');
  const [folders, setFolders] = useState<Set<FolderChoice>>(() => new Set(ALL_FOLDERS));
  const [filterOpen, setFilterOpen] = useState(false);
  const filterId = useId();
  const controls = useRef<HTMLDivElement>(null);

  // Close the filter on a click outside it, or with Escape.
  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!controls.current?.contains(e.target as Node)) setFilterOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filterOpen]);

  const toggleFolder = (id: FolderChoice) =>
    setFolders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const [from, to] = range;
  const { spots, total, places } = useMemo(() => {
    const counts = mapSpots().map((spot) =>
      folders.has(spot.category) ? countBetween(scope === 'yours' ? spot.yourDays : spot.days, from, to) : 0,
    );
    // Scale against the busiest circle, but never below 40 sightings, so a short
    // range or "Yours" still shows small circles rather than blowing a few up.
    const max = Math.max(40, ...counts);
    const shown: ShownSpot[] = mapSpots().map((spot, i) => ({
      spot,
      count: counts[i],
      radius: (MIN_D + (MAX_D - MIN_D) * (counts[i] / max) ** SIZE_POWER) / 2,
    }));
    const live = shown.filter((s) => s.count > 0);
    return {
      spots: shown,
      total: live.reduce((sum, s) => sum + s.count, 0),
      places: new Set(live.map((s) => s.spot.place)).size,
    };
  }, [folders, scope, from, to]);

  const summary = `${total} ${scope === 'yours' ? 'of your ' : ''}sightings in ${places} places between ${shortDate(from)} and ${shortDate(to)}. Bigger and denser circles mean more sightings.`;

  return (
    <main className={styles.page}>
      <h1 className={styles.srOnly}>Data: sightings map</h1>
      {/* Under the wordmark (Figma "Map" 728:4065). */}
      <p className={styles.subtitle}>Look at the data we’ve collected so far.</p>

      <div className={styles.texture} aria-hidden="true">
        <img src={texture} alt="" />
      </div>

      <SightingsMap spots={spots} summary={summary} />

      <DateRangeSlider from={from} to={to} onChange={(a, b) => setRange([a, b])} />

      <div ref={controls} className={styles.controls}>
        <fieldset className={styles.scope}>
          <legend className={styles.srOnly}>Whose sightings</legend>
          {(['all', 'yours'] as const).map((s) => (
            <label key={s} className={styles.radio}>
              <input type="radio" name="data-scope" value={s} checked={scope === s} onChange={() => setScope(s)} />
              {s === 'all' ? 'All' : 'Yours'}
            </label>
          ))}
        </fieldset>

        <button
          type="button"
          className={styles.filterButton}
          aria-expanded={filterOpen}
          aria-controls={filterId}
          onClick={() => setFilterOpen((o) => !o)}
        >
          <img src={funnelIcon} alt="" width={20} height={20} />
          Filter
        </button>

        {filterOpen && (
          <fieldset id={filterId} className={styles.filter}>
            <legend className={styles.srOnly}>Kinds of species to show</legend>
            {FOLDER_MENU.map((f) => (
              <label key={f.id} className={styles.filterRow}>
                <span className={styles.filterName}>
                  <span className={styles.iconBox} aria-hidden="true">
                    {f.icon ? (
                      <img src={f.icon.src} alt="" width={f.icon.width} height={f.icon.height} />
                    ) : (
                      <span className={styles.swatch} />
                    )}
                  </span>
                  {f.label}
                </span>
                <input
                  type="checkbox"
                  className={styles.check}
                  checked={folders.has(f.id)}
                  onChange={() => toggleFolder(f.id)}
                />
              </label>
            ))}
          </fieldset>
        )}
      </div>
    </main>
  );
}
