import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import magnifyingGlass from '../../assets/news/magnifying-glass-24.svg';
import funnel from '../../assets/news/funnel-24.svg';
import {
  CONTRIBUTED_CAUSES,
  NEWS_ARTICLES,
  NEWS_TOPICS,
  PARTNERS,
  type NewsTopic,
} from '../../data/news';
import { FeaturedTag } from './FeaturedTag';
import { NewsArticleView } from './NewsArticleView';
import styles from './NewsView.module.css';

/**
 * Support > News (Figma "News" 728:4032): partner organizations on the left,
 * a searchable news feed in the middle, and the causes your data
 * contributed to on the right. Search matches any text in an article; a topic
 * chip narrows the feed to that topic (click it again to clear). Clicking an
 * article opens it in full in the middle column (Figma 1020:5232); "Back"
 * returns to the feed where you left it.
 */
export function NewsView({ initialArticle }: { initialArticle?: string } = {}) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<NewsTopic | null>(null);
  const [openId, setOpenId] = useState<string | null>(initialArticle ?? null);
  const open = NEWS_ARTICLES.find((a) => a.id === openId) ?? null;
  const rootRef = useRef<HTMLDivElement>(null);
  const feedScroll = useRef(0);

  // Opening an article starts at its top; going back returns to the same place in the feed.
  useLayoutEffect(() => {
    const scroller = scrollParent(rootRef.current);
    if (!scroller) return;
    scroller.scrollTop = open ? 0 : feedScroll.current;
  }, [open]);

  const openArticle = (id: string) => {
    feedScroll.current = scrollParent(rootRef.current)?.scrollTop ?? 0;
    setOpenId(id);
  };

  const articles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_ARTICLES.filter(
      (a) =>
        (!topic || a.topics.includes(topic)) &&
        (!q || [a.title, a.summary, a.partner, a.label, ...a.topics].join(' ').toLowerCase().includes(q)),
    );
  }, [query, topic]);

  return (
    <div ref={rootRef} className={styles.root}>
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

      {open ? (
        <NewsArticleView article={open} onBack={() => setOpenId(null)} />
      ) : (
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

        {articles.map((a, i) => (
          <article
            key={a.id}
            className={styles.article}
            data-featured={a.featured || undefined}
            style={{ '--i': i } as CSSProperties}
          >
            <img className={styles.articleImage} src={a.image} alt="" width={303} height={239} />
            <div className={styles.articleText}>
              <div className={styles.articleHead}>
                <div className={styles.titleRow}>
                  <h2 className={styles.articleTitle}>
                    {/* The whole card opens the article; this button carries the click and the focus. */}
                    <button type="button" className={styles.articleLink} onClick={() => openArticle(a.id)}>
                      {a.title}
                    </button>
                  </h2>
                  <p className={styles.date}>{a.date}</p>
                </div>
                <div className={styles.tagRow}>
                  <div className={styles.tags}>
                    <span className={styles.partnerTag}>{a.partner}</span>
                    <span className={styles.labelTag}>{a.label}</span>
                  </div>
                  {a.featured && <FeaturedTag />}
                </div>
              </div>
              <p className={styles.summary}>{a.summary}</p>
            </div>
          </article>
        ))}
        {articles.length === 0 && <p className={styles.empty}>No articles match your search.</p>}
      </div>
      )}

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
    </div>
  );
}

/** The nearest scrolling box around an element (the Support page's News tab scrolls). */
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === 'auto' || overflowY === 'scroll') return p;
  }
  return null;
}
