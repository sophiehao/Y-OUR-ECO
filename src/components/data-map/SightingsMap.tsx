import { useEffect, useState } from 'react';
import type { MapSpot } from '../../data/sightings';
import usMap from '../../assets/map/us-map.svg';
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

  const hovered = spots.find((s) => s.spot.id === hoverId && s.count > 0);
  const anyShown = spots.some((s) => s.count > 0);

  return (
    <div className={styles.map}>
      <img className={styles.land} src={usMap} alt="" width={MAP_W} height={MAP_H} />

      <svg
        className={styles.dots}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        width={MAP_W}
        height={MAP_H}
        role="img"
        aria-label={summary}
        onPointerLeave={() => setHoverId(null)}
      >
        {spots.map(({ spot, count, radius }, i) => {
          const shown = grown && count > 0;
          return (
            <circle
              key={spot.id}
              className={styles.spot}
              r={1}
              data-tone={spot.tone}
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
