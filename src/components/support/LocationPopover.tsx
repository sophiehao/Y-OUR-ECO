import { useEffect, useId, useRef, useState } from 'react';
import { SuggestInput, type Suggestion } from '../new-log/SuggestInput';
import { PLACES, findPlace } from '../../data/places';
import mapImage from '../../assets/ui/map.png';
import mapMarker from '../../assets/ui/map-pin-marker.svg';
import mapPin from '../../assets/icons/map-pin.svg';
import styles from './LocationPopover.module.css';

const PLACE_SUGGESTIONS: Suggestion[] = PLACES.map((p) => ({ value: p.name }));
/** The map image's size in its frame, as in the new-log form's map. */
const MAP_SCALE = { w: 2.3767, h: 1.6674 };

/**
 * Support's "Your location is" chip while editing: it opens a small map, like
 * the location box on the new-log form. Type a city (suggestions help), and a
 * known place slides under a dot. "Use this location" keeps it.
 */
export function LocationPopover({ value, onChange }: { value: string; onChange: (location: string) => void }) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const place = findPlace(draft);

  useEffect(() => {
    if (!open) return;
    setDraft(value);
    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.select();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const keep = () => {
    if (draft.trim()) onChange(draft.trim());
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className={styles.chip}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <img src={mapPin} alt="" width={20} height={20} />
        {value}
      </button>

      {open && (
        <div className={styles.panel} role="dialog" aria-label="Change your location">
          <div className={styles.mapArea} data-located={place ? '' : undefined}>
            <span className={styles.mapImage} aria-hidden="true">
              <img
                src={mapImage}
                alt=""
                style={
                  place
                    ? {
                        left: `${(0.5 - place.x * MAP_SCALE.w) * 100}%`,
                        top: `${(0.5 - place.y * MAP_SCALE.h) * 100}%`,
                      }
                    : undefined
                }
              />
            </span>
            {place && <img className={styles.dot} src={mapMarker} alt="" width={45} height={45} />}
            <label className={styles.srOnly} htmlFor={`${id}-location`}>
              Location
            </label>
            <div
              className={styles.input}
              onKeyDown={(e) => {
                // Enter on a typed place (with no suggestion highlighted) keeps it.
                if (e.key === 'Enter' && !e.defaultPrevented) keep();
              }}
            >
              <SuggestInput
                inputRef={inputRef}
                id={`${id}-location`}
                name="location"
                value={draft}
                onChange={setDraft}
                suggestions={PLACE_SUGGESTIONS}
                placeholder="City, State"
              />
            </div>
          </div>
          <div className={styles.actions}>
            <p className={styles.note}>*North America only</p>
            <button type="button" className={styles.keep} onClick={keep}>
              Use this location
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
