import { useEffect, useRef, useState } from 'react';
import caretLeft from '../../assets/news/caret-left-16.svg';
import shareFat from '../../assets/news/share-fat-20.svg';
import { PARTNERS, type NewsArticle } from '../../data/news';
import { FeaturedTag } from './FeaturedTag';
import styles from './NewsView.module.css';

/**
 * One article in full (Figma "News - full article" 1020:5232): hero photo,
 * title and tags, the text with its photos and credits, then "Share article"
 * and a link to the partner organization. Every article uses this template.
 */
export function NewsArticleView({ article, onBack }: { article: NewsArticle; onBack: () => void }) {
  const partner = PARTNERS.find((p) => p.name === article.partner);
  const backRef = useRef<HTMLButtonElement>(null);
  const [shared, setShared] = useState(false);

  // Land keyboard and screen-reader users at the top of the article.
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, [article.id]);

  const share = async () => {
    const text = `${article.title} (${article.partner})`;
    try {
      if (navigator.share) await navigator.share({ title: article.title, text });
      else {
        await navigator.clipboard.writeText(text);
        setShared(true);
        window.setTimeout(() => setShared(false), 2000);
      }
    } catch {
      /* Share sheet dismissed: nothing to do. */
    }
  };

  return (
    <article className={styles.full} aria-labelledby="article-title">
      <button ref={backRef} type="button" className={styles.back} onClick={onBack}>
        <img src={caretLeft} alt="" width={16} height={16} />
        Back
      </button>

      <div className={styles.fullMain}>
        <header className={styles.fullHead}>
          <img className={styles.hero} src={article.image} alt="" />
          <div className={styles.fullTitleBlock}>
            <div className={styles.fullTitleRow}>
              <h2 id="article-title" className={styles.fullTitle}>
                {article.title}
              </h2>
              <p className={styles.date}>{article.date}</p>
            </div>
            <div className={styles.fullTagRow}>
              <div className={styles.fullTags}>
                <span className={styles.partnerTag}>{article.partner}</span>
                <span className={styles.labelTag}>{article.label}</span>
              </div>
              {article.featured && <FeaturedTag />}
            </div>
          </div>
        </header>

        <div className={styles.fullBody}>
          <div className={styles.fullText}>
            {groupBlocks(article.body).map((group, i) =>
              Array.isArray(group) ? (
                <div key={i} className={styles.paragraphs}>
                  {group.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              ) : (
                <figure key={i} className={styles.figure}>
                  <img src={group.image} alt={group.alt} width={group.width} height={group.height} />
                  <figcaption>{group.credit}</figcaption>
                </figure>
              ),
            )}
          </div>

          <hr className={styles.rule} />

          <div className={styles.fullActions}>
            <button type="button" className={styles.darkButton} onClick={share}>
              <img src={shareFat} alt="" width={20} height={20} />
              {shared ? 'Copied to clipboard' : 'Share article'}
            </button>
            {partner && (
              <a className={styles.lightButton} href={partner.url} target="_blank" rel="noreferrer">
                Visit {partner.name}
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Runs of paragraphs become one group (a blank line between them); photos stand alone. */
function groupBlocks(body: NewsArticle['body']) {
  const out: (string[] | Exclude<NewsArticle['body'][number], string>)[] = [];
  for (const b of body) {
    if (typeof b === 'string') {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(b);
      else out.push([b]);
    } else out.push(b);
  }
  return out;
}
