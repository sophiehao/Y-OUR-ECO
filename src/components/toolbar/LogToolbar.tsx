import styles from './LogToolbar.module.css';
import plusLight from '../../assets/icons/plus-light.svg';
import plusDark from '../../assets/icons/plus-dark.svg';

export type LogView = 'default' | 'grid';

interface LogToolbarProps {
  view: LogView;
  onViewChange: (view: LogView) => void;
}

/** View toggle on the left, create actions on the right. */
export function LogToolbar({ view, onViewChange }: LogToolbarProps) {
  return (
    <>
      <div className={styles.toggle} role="group" aria-label="Layout" data-view={view}>
        <span className={styles.highlight} aria-hidden="true" />
        <button
          type="button"
          className={styles.option}
          aria-pressed={view === 'default'}
          onClick={() => onViewChange('default')}
        >
          Default
        </button>
        <button
          type="button"
          className={styles.option}
          aria-pressed={view === 'grid'}
          onClick={() => onViewChange('grid')}
        >
          Grid
        </button>
      </div>

      <div className={styles.actions}>
        <button type="button" className={`${styles.button} ${styles.primary}`}>
          <img src={plusLight} alt="" width={20} height={20} />
          Log new sighting
        </button>
        <button type="button" className={`${styles.button} ${styles.secondary}`}>
          <img src={plusDark} alt="" width={20} height={20} />
          New folder
        </button>
      </div>
    </>
  );
}
