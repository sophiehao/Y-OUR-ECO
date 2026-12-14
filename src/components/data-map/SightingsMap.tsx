import { useEffect, useId, useState } from 'react';
import type { MapSpot } from '../../data/sightings';
import usMap from '../../assets/map/us-map.svg';
import stateLines from '../../assets/map/us-states.svg';
import mapPin from '../../assets/icons/map-pin.svg';
import styles from './SightingsMap.module.css';

const MAP_W = 1343.25;
const MAP_H = 830;

export interface ShownSpot {
  spot: MapSpot;
  /** Sightings in the chosen dates (0 hides the circle). */
  count: number;
  /** Circle radius in map pixels. */
  radius: number;
}

interface SightingsMapProps {
  spots: ShownSpot[];
  /** Read out to screen readers in place of the circles. */
  summary: string;
}

/** The US map with one translucent circle per species and place (Figma 728:4065). */
/** Circles this size or smaller (radius, map px) are drawn in the darker green. */
const SMALL_R = 30;

export function SightingsMap({ spots, summary }: SightingsMapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  // Circles grow in one after another the first time the page opens.
  const [grown, setGrown] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true));
    const timer = window.setTimeout(() => setSettled(true), 1600);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  const softId = useId();
  const hovered = spots.find((s) => s.spot.id === hoverId && s.count > 0);
  const anyShown = spots.some((s) => s.count > 0);

  return (
    <div className={styles.map}>
      <img className={styles.land} src={usMap} alt="" width={MAP_W} height={MAP_H} />
      <img className={styles.land} src={stateLines} alt="" width={MAP_W} height={MAP_H} />

      <svg
        className={styles.dots}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        width={MAP_W}
        height={MAP_H}
        role="img"
        aria-label={summary}
        onPointerLeave={() => setHoverId(null)}
      >
        {/* Soft-edged dot (Figma 728:4082): solid to 84% of the radius, then fading out. */}
        <defs>
          <radialGradient id={`${softId}-light`} className={styles.light}>
            <stop offset="0.836538" className={styles.stopSolid} />
            <stop offset="1" className={styles.stopClear} />
          </radialGradient>
          {/* Small, concentrated circles take the darker green so they stand out. */}
          <radialGradient id={`${softId}-dark`} className={styles.dark}>
            <stop offset="0.836538" className={styles.stopSolid} />
            <stop offset="1" className={styles.stopClear} />
          </radialGradient>
        </defs>
        {spots.map(({ spot, count, radius }, i) => {
          const shown = grown && count > 0;
          return (
            <circle
              key={spot.id}
              className={styles.spot}
              r={1}
              data-tone={spot.tone}
              fill={`url(#${softId}-${radius <= SMALL_R ? 'dark' : 'light'})`}
              data-hidden={!shown || undefined}
              data-hovered={hovered?.spot.id === spot.id || undefined}
              style={{
                transform: `translate(${spot.x}px, ${spot.y}px) scale(${shown ? radius : 0})`,
                // Small circles sit on top (the list is biggest first), so the stagger
                // runs big to small, like the map filling in.
                transitionDelay: settled ? undefined : `${Math.min(i, 160) * 6}ms`,
              }}
              onPointerEnter={() => setHoverId(spot.id)}
            />
          );
        })}
      </svg>

      {!anyShown && <p className={styles.empty}>No sightings match these dates and filters.</p>}

      {hovered && (
        <div
          key={hovered.spot.id}
          className={styles.tooltip}
          role="tooltip"
          data-flip={hovered.spot.x > MAP_W - 220 || undefined}
          style={{ left: hovered.spot.x, top: hovered.spot.y }}
        >
          <p className={styles.tipTitle}>
            <span>{hovered.spot.species}</span>
            <span className={styles.tipCount}>{hovered.count}</span>
          </p>
          <p className={styles.tipPlace}>
            <img src={mapPin} alt="" width={20} height={20} />
            {hovered.spot.place}
          </p>
        </div>
      )}
    </div>
  );
}
