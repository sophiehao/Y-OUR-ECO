import styles from './ActivityCard.module.css';
import paperclip from '../../assets/ui/paperclip.svg';
import ruleOne from '../../assets/ui/activity-line-1.svg';
import ruleTwo from '../../assets/ui/activity-line-2.svg';
import ruleColumn from '../../assets/ui/activity-line-v.svg';

/** Profile stats shown on the front folder (values from the design). */
const ACTIVITY = {
  totalLogs: '18',
  streak: '2 days',
  places: '7',
  species: '18',
  started: '9/25/25',
};

/** The tilted "Your activity" sheet clipped to the Fireflies folder. */
export function ActivityCard() {
  return (
    <>
      <div className={styles.tilt}>
        <section className={styles.card} aria-labelledby="activity-title">
          <div className={styles.inner}>
            <h2 id="activity-title" className={styles.title}>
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
                <div className={styles.row} style={{ width: 237.663 }}>
                  <dt>Total logs</dt>
                  <dd>{ACTIVITY.totalLogs}</dd>
                </div>
                <div className={styles.row} style={{ width: 281.214 }}>
                  <dt>Streak</dt>
                  <dd>{ACTIVITY.streak}</dd>
                </div>
              </dl>
              <img className={styles.ruleOne} src={ruleOne} alt="" width={405} height={1} />

              <dl className={`${styles.group} ${styles.groupTwo}`}>
                <div className={styles.row} style={{ width: 232 }}>
                  <dt>Places</dt>
                  <dd>{ACTIVITY.places}</dd>
                </div>
                <div className={styles.row} style={{ width: '100%' }}>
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
          <img className={styles.ruleColumn} src={ruleColumn} alt="" width={1} height={300} />
        </section>
      </div>
      <img className={styles.paperclip} src={paperclip} alt="" width={23} height={93.5} />
    </>
  );
}
