import { LOGS } from '../data/logs';
import { PROFILE } from '../data/profile';
import avatarPlaceholder from '../assets/icons/avatar-placeholder.svg';
import penIcon from '../assets/icons/pen.svg';
import paperclip from '../assets/ui/paperclip-long.svg';
import backgroundImage from '../assets/ui/profile-background.png';
import styles from './ProfilePage.module.css';

// Worked out from your logs (logs.ts), so they stay right as logs are added.
const totalLogs = LOGS.length;
const places = new Set(LOGS.map((l) => l.location)).size;
const species = new Set(LOGS.map((l) => l.commonName)).size;

/** Profile (the person icon): a paper sheet with who you are and your activity (Figma 1026:5881). */
export function ProfilePage() {
  const streak = `${PROFILE.streakDays} ${PROFILE.streakDays === 1 ? 'day' : 'days'}`;

  return (
    <main className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>

      <div className={styles.stack}>
        <span className={styles.backSheet} aria-hidden="true" />

        <section className={styles.sheet} aria-labelledby="profile-name">
          <header className={styles.header}>
            <div className={styles.identity}>
              <div className={styles.avatar}>
                <img src={avatarPlaceholder} alt="" width={71} height={85} />
              </div>
              <div className={styles.details}>
                <h1 id="profile-name" className={styles.name}>
                  {PROFILE.name}
                </h1>
                <p className={styles.meta}>Profile ID:&nbsp; {PROFILE.profileId}</p>
                <p className={styles.joined}>Joined: {PROFILE.joined}</p>
              </div>
            </div>
            <button type="button" className={styles.edit}>
              <img src={penIcon} alt="" width={16} height={16} />
              Edit
            </button>
          </header>

          <section className={styles.activity} aria-labelledby="activity-heading">
            <h2 id="activity-heading" className={styles.activityTitle}>
              YOUR ACTIVITY
            </h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Category</th>
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Total logs</th>
                  <td>{totalLogs}</td>
                </tr>
                <tr>
                  <th scope="row">Streak</th>
                  <td>{streak}</td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <th scope="row">Places</th>
                  <td>{places}</td>
                </tr>
                <tr>
                  <th scope="row">Species</th>
                  <td>{species}</td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <th scope="row">Started</th>
                  <td className={styles.date}>{PROFILE.joined}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <img className={styles.paperclip} src={paperclip} alt="" width={23} height={111} />
        </section>
      </div>
    </main>
  );
}
