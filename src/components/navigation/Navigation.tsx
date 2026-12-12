import type { MouseEvent } from 'react';
import styles from './Navigation.module.css';
import houseIcon from '../../assets/icons/house.svg';
import binocularsIcon from '../../assets/icons/binoculars.svg';
import handHeartIcon from '../../assets/icons/hand-heart.svg';
import globeIcon from '../../assets/icons/globe.svg';
import userSquareIcon from '../../assets/icons/user-square.svg';
import cardsIcon from '../../assets/icons/cards.svg';
import divider from '../../assets/ui/nav-divider.svg';
import notificationDot from '../../assets/ui/notif-dot.svg';

export type NavSection = 'home' | 'logging' | 'community' | 'map' | 'profile';

const SECTIONS: { id: Exclude<NavSection, 'profile'>; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: houseIcon },
  { id: 'logging', label: 'Logging', icon: binocularsIcon },
  { id: 'community', label: 'Community', icon: handHeartIcon },
  { id: 'map', label: 'Data', icon: globeIcon },
];

interface NavigationProps {
  /** The selected nav item. */
  current: NavSection;
  onSelect: (section: NavSection) => void;
  /** The cards button: reopens Home's greeting cards. */
  onCheckIn?: () => void;
}

export function Navigation({ current, onSelect, onCheckIn }: NavigationProps) {
  const itemProps = (id: NavSection) => ({
    href: `#${id}`,
    className: styles.iconLink,
    'aria-current': current === id ? ('page' as const) : undefined,
    'data-selected': current === id || undefined,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      onSelect(id);
    },
  });

  return (
    <header className={styles.nav}>
      <nav className={styles.iconBar} aria-label="Main">
        <div className={styles.sections}>
          {SECTIONS.map((s) => (
            <a key={s.id} {...itemProps(s.id)} aria-label={s.label}>
              <img src={s.icon} alt="" width={24} height={24} />
            </a>
          ))}
        </div>
        <img src={divider} alt="" width={1} height={23.5} />
        <a {...itemProps('profile')} aria-label="Profile">
          <img src={userSquareIcon} alt="" width={24} height={24} />
        </a>
      </nav>

      <p className={styles.wordmark}>Y(OUR) ECO</p>

      <button
        type="button"
        className={styles.checkIn}
        aria-label="Check in (new activity)"
        onClick={onCheckIn}
      >
        <img src={cardsIcon} alt="" width={24} height={24} />
        <img className={styles.dot} src={notificationDot} alt="" width={8} height={8} />
      </button>
    </header>
  );
}
