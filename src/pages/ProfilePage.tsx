import { ActivitySheet } from '../components/binder/ActivityCard';
import { PROFILE } from '../data/profile';
import avatarPlaceholder from '../assets/icons/avatar-placeholder.svg';
import penIcon from '../assets/icons/pen.svg';
import paperclip from '../assets/ui/paperclip-long.svg';
import backgroundImage from '../assets/ui/profile-background.png';
import styles from './ProfilePage.module.css';

/** Profile (the person icon): a paper sheet with who you are and your activity (Figma 1026:5881). */
export function ProfilePage() {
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

          <div className={styles.activity}>
            <ActivitySheet />
          </div>

          <img className={styles.paperclip} src={paperclip} alt="" width={23} height={111} />
        </section>
      </div>
    </main>
  );
}
