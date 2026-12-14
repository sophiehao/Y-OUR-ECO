import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { ActivitySheet } from '../components/binder/ActivityCard';
import { PROFILE, saveProfileEdits, useProfileEdits } from '../data/profile';
import { readPhoto } from '../data/entryStore';
import cameraIcon from '../assets/icons/camera.svg';
import avatarPlaceholder from '../assets/icons/avatar-placeholder.svg';
import penIcon from '../assets/icons/pen.svg';
import phoneIcon from '../assets/icons/device-mobile-light-16.svg';
import { setViewMode } from '../data/viewMode';
import paperclip from '../assets/ui/paperclip-long.svg';
import backgroundImage from '../assets/ui/profile-background.png';
import styles from './ProfilePage.module.css';

/** Profile (the person icon): a paper sheet with who you are and your activity (Figma 1026:5881). */
export function ProfilePage() {
  const profile = useProfileEdits();
  // "Edit" turns the photo box and name into fields; Save keeps them, Cancel drops them.
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftPhoto, setDraftPhoto] = useState(profile.photo);
  const fileRef = useRef<HTMLInputElement>(null);

  const startEditing = () => {
    setDraftName(profile.name);
    setDraftPhoto(profile.photo);
    setEditing(true);
  };
  const save = () => {
    saveProfileEdits({ name: draftName, photo: draftPhoto });
    setEditing(false);
  };
  const cancel = () => setEditing(false);
  const pickPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Small is plenty for a 100px box.
    if (file) readPhoto(file, 400).then(setDraftPhoto);
    e.target.value = '';
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') cancel();
  };

  const photo = editing ? draftPhoto : profile.photo;
  const avatarImage = photo ? (
    <img className={styles.avatarPhoto} src={photo} alt={editing ? '' : `${profile.name}'s profile photo`} />
  ) : (
    <img className={styles.avatarPlaceholder} src={avatarPlaceholder} alt="" width={71} height={85} />
  );

  return (
    <main className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>

      {/* Not in the Figma frame: switches the whole app to the phone layout.
          Sits under the nav's cards button, like Home's "Log new sighting". */}
      <button type="button" className={styles.mobileSwitch} onClick={() => setViewMode('mobile')}>
        <img src={phoneIcon} alt="" width={16} height={16} />
        Mobile view
      </button>

      <div className={styles.stack}>
        <span className={styles.backSheet} aria-hidden="true" />

        <section className={styles.sheet} aria-labelledby="profile-name">
          <header className={styles.header}>
            <div className={styles.identity}>
              {editing ? (
                <button
                  type="button"
                  className={`${styles.avatar} ${styles.avatarEdit}`}
                  onClick={() => fileRef.current?.click()}
                >
                  {avatarImage}
                  <span className={styles.avatarOverlay}>
                    <img src={cameraIcon} alt="" width={20} height={20} />
                    {photo ? 'Change photo' : 'Add photo'}
                  </span>
                </button>
              ) : (
                <div className={styles.avatar}>{avatarImage}</div>
              )}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
              <div className={styles.details}>
                {editing ? (
                  <h1 id="profile-name" className={styles.name}>
                    <input
                      className={styles.nameInput}
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={onKey}
                      aria-label="Your name"
                      maxLength={40}
                      autoFocus
                    />
                  </h1>
                ) : (
                  <h1 id="profile-name" className={styles.name}>
                    {profile.name}
                  </h1>
                )}
                <p className={styles.meta}>Profile ID:&nbsp; {PROFILE.profileId}</p>
                <p className={styles.joined}>Joined: {PROFILE.joined}</p>
              </div>
            </div>
            {editing ? (
              <div className={styles.editActions}>
                <button type="button" className={`${styles.edit} ${styles.save}`} onClick={save}>
                  Save
                </button>
                <button type="button" className={styles.edit} onClick={cancel}>
                  Cancel
                </button>
              </div>
            ) : (
              <div className={styles.headerActions}>
                <button type="button" className={styles.edit} onClick={startEditing}>
                  <img src={penIcon} alt="" width={16} height={16} />
                  Edit
                </button>
              </div>
            )}
          </header>

          <div className={styles.activity}>
            <ActivitySheet className={styles.activityCard} />
          </div>

          <img className={styles.paperclip} src={paperclip} alt="" width={23} height={111} />
        </section>
      </div>
    </main>
  );
}
