import shootingStar from '../../assets/news/shooting-star-16.svg';
import styles from './NewsView.module.css';

/** The green "Featured" tag on the pinned article. */
export function FeaturedTag() {
  return (
    <span className={styles.featuredTag}>
      <img src={shootingStar} alt="" width={16} height={16} />
      Featured
    </span>
  );
}
