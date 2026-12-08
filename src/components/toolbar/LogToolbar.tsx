import styles from './LogToolbar.module.css';
import plusLight from '../../assets/icons/plus-light.svg';
import plusDark from '../../assets/icons/plus-dark.svg';

/** React 18 has no typed `inert` prop. */
const INERT = { inert: '' } as object;

export type LogView = 'default' | 'grid';

interface LogToolbarProps {
  view: LogView;
  onViewChange: (view: LogView) => void;
  onNewLog: () => void;
  /** Hides the create actions, e.g. while the new-log form is open. */
  actionsHidden?: boolean;
}

/** View toggle on the left, create actions on the right. */
export function LogToolbar({ view, onViewChange, onNewLog, actionsHidden = false }: LogToolbarProps) {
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

      <div className={styles.actions} data-hidden={actionsHidden || undefined} {...(actionsHidden ? INERT : {})}>
        <button type="button" className={`${styles.button} ${styles.primary}`} onClick={onNewLog}>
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
