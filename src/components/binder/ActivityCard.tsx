import { useId } from 'react';
import { activityStats } from '../../data/profile';
import { useEntriesVersion } from '../../data/entryStore';
import styles from './ActivityCard.module.css';
import paperclip from '../../assets/ui/paperclip.svg';
import ruleOne from '../../assets/ui/activity-line-1.svg';
import ruleTwo from '../../assets/ui/activity-line-2.svg';
import ruleColumn from '../../assets/ui/activity-line-v.svg';
import ruleColumnMobile from '../../assets/ui/activity-line-v-mobile.svg';

/** Row widths, from the desktop (1032:8479) and phone (1051:9589) frames. */
const WIDTHS = {
  desktop: { logs: 237.663, streak: 281.214, places: 232, species: '100%' },
  mobile: { logs: 191, streak: '100%', places: 180, species: 192 },
} as const;

/** The "Your activity" card (Figma 1032:8479): used on Profile, and tilted
 *  on the Logging binder. */
export function ActivitySheet({ className, size = 'desktop' }: { className?: string; size?: 'desktop' | 'mobile' }) {
  const titleId = useId();
  const w = WIDTHS[size];
  useEntriesVersion();
  const ACTIVITY = activityStats();
  return (
    <section className={`${styles.card} ${className ?? ''}`} data-size={size} aria-labelledby={titleId}>
      <div className={styles.inner}>
        <h2 id={titleId} className={styles.title}>
          YOUR ACTIVITY
        </h2>
        <div className={styles.table}>
          <div className={styles.headRow}>
            <div className={styles.headCells}>
              <span>Category</span>
              <span>Total</span>
            </div>
          </div>

          <dl className={`${styles.group} ${styles.groupOne}`}>
            <div className={styles.row} style={{ width: w.logs }}>
              <dt>Total logs</dt>
              <dd>{ACTIVITY.totalLogs}</dd>
            </div>
            <div className={styles.row} style={{ width: w.streak }}>
              <dt>Streak</dt>
              <dd>{ACTIVITY.streak}</dd>
            </div>
          </dl>
          <img className={styles.ruleOne} src={ruleOne} alt="" width={405} height={1} />

          <dl className={`${styles.group} ${styles.groupTwo}`}>
            <div className={styles.row} style={{ width: w.places }}>
              <dt>Places</dt>
              <dd>{ACTIVITY.places}</dd>
            </div>
            <div className={styles.row} style={{ width: w.species }}>
              <dt>Species</dt>
              <dd>{ACTIVITY.species}</dd>
            </div>
          </dl>
          <img className={styles.ruleTwo} src={ruleTwo} alt="" width={405} height={1} />

          <dl className={styles.startedRow}>
            <dt>Started</dt>
            <dd>{ACTIVITY.started}</dd>
          </dl>
        </div>
      </div>
      {size === 'mobile' ? (
        <img className={styles.ruleColumn} src={ruleColumnMobile} alt="" width={1} height={294} />
      ) : (
        <img className={styles.ruleColumn} src={ruleColumn} alt="" width={1} height={300} />
      )}
    </section>
  );
}

/** The tilted "Your activity" sheet clipped to the Fireflies folder. */
export function ActivityCard() {
  return (
    <>
      <div className={styles.tilt}>
        <ActivitySheet className={styles.tilted} />
      </div>
      <img className={styles.paperclip} src={paperclip} alt="" width={23} height={93.5} />
    </>
  );
}
