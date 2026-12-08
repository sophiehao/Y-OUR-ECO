import { useMemo, useState } from 'react';
import magnifyingGlass from '../../assets/news/magnifying-glass-24.svg';
import funnel from '../../assets/news/funnel-24.svg';
import {
  CONTRIBUTED_CAUSES,
  NEWS_ARTICLES,
  NEWS_TOPICS,
  PARTNERS,
  type NewsTopic,
} from '../../data/news';
import styles from './NewsView.module.css';

/**
 * Support > News (Figma "News" 728:4032): partner organizations on the left,
 * a searchable news feed in the middle, and the causes your data
 * contributed to on the right. Search matches any text in an article; a topic
 * chip narrows the feed to that topic (click it again to clear).
 */
export function NewsView() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<NewsTopic | null>(null);

  const articles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_ARTICLES.filter(
      (a) =>
        (!topic || a.topics.includes(topic)) &&
        (!q || [a.title, a.summary, a.partner, a.label, ...a.topics].join(' ').toLowerCase().includes(q)),
    );
  }, [query, topic]);

  return (
    <>
      <section className={styles.partners} aria-labelledby="partners-heading">
        <h2 id="partners-heading" className={styles.partnersTitle}>
          Our partner organizations
        </h2>
        <ul className={styles.partnerList}>
          {PARTNERS.map((p) => (
            <li key={p.name} className={styles.partner}>
              <span className={styles.logo} data-on-white={p.onWhite || undefined}>
                <img src={p.logo} alt="" width={33} height={33} />
              </span>
              {p.name}
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.feed}>
        <div className={styles.filters}>
          <div className={styles.search}>
            <label className={styles.searchField}>
              <img src={magnifyingGlass} alt="" width={24} height={24} />
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Search a topic..."
                aria-label="Search news"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <img src={funnel} alt="" width={24} height={24} />
          </div>
          <div className={styles.topics} role="group" aria-label="Topics">
            {NEWS_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                className={styles.topic}
                aria-pressed={topic === t}
                onClick={() => setTopic((cur) => (cur === t ? null : t))}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {articles.map((a) => (
          <article key={a.id} className={styles.article}>
            <img className={styles.articleImage} src={a.image} alt="" width={303} height={239} />
            <div className={styles.articleText}>
              <div className={styles.articleHead}>
                <div className={styles.titleRow}>
                  <h2 className={styles.articleTitle}>{a.title}</h2>
                  <p className={styles.date}>{a.date}</p>
                </div>
                <div className={styles.tags}>
                  <span className={styles.partnerTag}>{a.partner}</span>
                  <span className={styles.labelTag}>{a.label}</span>
                </div>
              </div>
              <p className={styles.summary}>{a.summary}</p>
            </div>
          </article>
        ))}
        {articles.length === 0 && <p className={styles.empty}>No articles match your search.</p>}
      </div>

      <section className={styles.causes} aria-labelledby="causes-heading">
        <h2 id="causes-heading" className={styles.causesTitle}>
          Your data contributed to these causes:
        </h2>
        <ul className={styles.causeList}>
          {CONTRIBUTED_CAUSES.map((c) => (
            <li key={c.title} className={styles.cause}>
              <img className={styles.causeImage} src={c.image} alt="" width={61} height={62} />
              <div className={styles.causeText}>
                <h3 className={styles.causeTitle}>{c.title}</h3>
                <p className={styles.causeSummary}>{c.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
