import { forwardRef } from 'react';
import mapPin from '../../assets/icons/map-pin.svg';
import type { GardenEntry } from '../../data/entries';
import { EntryHeader, KIND_LABEL } from './EntryParts';
import styles from './GardenEntry.module.css';

interface EntryPreviewProps {
  item: GardenEntry;
  /** "View log / memory / reflection". */
  onView?: () => void;
  /** In the sidebar: clicking the card goes to its plant. */
  onFind?: () => void;
  /** In the sidebar: this entry's plant is the one zoomed to. */
  active?: boolean;
  /** In a gallery of past entries: sits in the layout, with no view button. */
  gallery?: boolean;
  /** Tag text in place of the type name, e.g. "Reflection #3". */
  tag?: string;
}

/** The longer preview shown beside a plant after clicking it (Figma "Preview"). */
export const EntryPreview = forwardRef<HTMLElement, EntryPreviewProps>(function EntryPreview(
  { item, onView, onFind, active, gallery, tag },
  ref,
) {
  const label = KIND_LABEL[item.kind];
  return (
    <section
      ref={ref}
      className={styles.preview}
      data-kind={item.kind}
      data-findable={onFind ? '' : undefined}
      data-active={active ? '' : undefined}
      data-gallery={gallery ? '' : undefined}
      aria-label={tag ?? `${label} preview`}
      aria-current={active || undefined}
      tabIndex={gallery ? undefined : -1}
      onClick={onFind}
    >
      {onFind && (
        <button type="button" className={styles.srOnly} onClick={onFind}>
          Show this {label.toLowerCase()} in the garden
        </button>
      )}
      <div className={styles.previewBody}>
        <div className={styles.previewHead}>
          <EntryHeader kind={item.kind} date={item.entry.date} time={item.entry.time} label={tag} />
          {item.kind === 'log' ? (
            <div className={styles.logTitleRow}>
              <div className={styles.logNames}>
                <h2 className={styles.commonName}>{item.entry.commonName}</h2>
                <p className={styles.scientific}>{item.entry.scientificName}</p>
              </div>
              <p className={styles.location}>
                <img src={mapPin} alt="" width={20} height={20} />
                {item.entry.location}
              </p>
            </div>
          ) : (
            <h2 className={styles.prompt}>{item.entry.prompt}</h2>
          )}
        </div>

        {item.kind === 'log' && (
          <div className={styles.story}>
            <p className={styles.text}>{item.entry.observations}</p>
            <div className={styles.photo}>
              <img src={item.entry.photo} alt={item.entry.commonName} className={styles.photoCover} />
            </div>
          </div>
        )}

        {item.kind === 'memory' && (item.entry.body || item.entry.photo) && (
          <div className={styles.story}>
            {item.entry.body && <p className={styles.text}>{item.entry.body}</p>}
            {item.entry.photo && (
              <div className={styles.photo}>
                <img src={item.entry.photo} alt="" style={item.entry.photoCrop} className={styles.photoCrop} />
              </div>
            )}
          </div>
        )}

        {item.kind === 'reflection' && item.entry.body && (
          <div className={styles.story}>
            <p className={styles.text}>{item.entry.body}</p>
          </div>
        )}

        {item.kind === 'reflection' && item.entry.colors.length > 0 && (
          <div className={styles.colors} role="img" aria-label="Colours noted in this reflection">
            {item.entry.colors.map((c, i) => (
              <span
                key={i}
                className={styles.swatch}
                style={{ left: c.left, top: c.top, width: c.size, height: c.size, background: c.color }}
              />
            ))}
          </div>
        )}
      </div>

      {!gallery && (
        <button
          type="button"
          className={styles.viewButton}
          onClick={(e) => {
            e.stopPropagation();
            onView?.();
          }}
        >
          View {label.toLowerCase()}
        </button>
      )}
    </section>
  );
});
