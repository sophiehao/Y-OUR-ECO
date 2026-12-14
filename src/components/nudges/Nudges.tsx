import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ChangeEvent } from 'react';
import styles from './Nudges.module.css';
import x16 from '../../assets/icons/x-16.svg';
import x20 from '../../assets/icons/x-20.svg';
import caretRight from '../../assets/icons/caret-right-16.svg';
import plusSmall from '../../assets/icons/plus-16.svg';
import plusDark from '../../assets/icons/plus-dark.svg';
import plusLight from '../../assets/icons/plus-light.svg';
import newsPhoto from '../../assets/photos/nudge-firefly-news.png';
import { saveMemory, saveReflection } from '../../data/entries';
import { nowStamp, readPhoto } from '../../data/entryStore';

/*
 * The three greeting cards ("Nudge 4, 5, 6" in Figma 728:3651, 728:3661, 728:3691),
 * shown over the garden when Home opens (placement: Figma "Home - Pop ups" 934:30538).
 */

export const REFLECTION_TAGS = [
  'American Robin',
  'Blue Jay',
  'Pennsylvania Firefly',
  'Monarch Butterfly',
  'Cabbage White',
];

const NEWS = {
  label: 'What we’ve been doing',
  title: 'Rare firefly species spotted at Tucson’s Saguaro National Park | Arizona Star',
  source: 'Firefly Atlas',
  date: 'August 11, 2024',
  excerpt:
    'Henry Brean, Arizona Daily Star | “Each year in late spring, the forest fills with fireflies that flash in unison at Great SmokyMountains National Park. The synchronous show draws so many spectators to western Tennessee that the park service has to hold a lottery to limit the number of vehicles in the area at the …',
  /** The full article in News (data/news.ts). */
  articleId: 'saguaro-fireflies',
};

const CARD_COUNT = 3;
const CARD_NAMES = ['Memory', 'Reflection', 'News'];

export const MEMORY_PROMPT = 'Did tonight remind you of someone or a memory you miss?';
export const REFLECTION_PROMPT = 'Did you notice any new visitors since last week?';

interface NudgesProps {
  onClose: () => void;
  /** "View reflections": open that reflection (yours, if you just answered). */
  onViewReflection: (id?: string) => void;
  /** "Read more on News": open that article in Support's News tab. */
  onReadNews: (articleId: string) => void;
}

export function Nudges({ onClose, onViewReflection, onReadNews }: NudgesProps) {
  const [index, setIndex] = useState(0);
  // Which way the cards are paging, so the new card slides in from that side.
  const [dir, setDir] = useState<'open' | 'next' | 'prev'>('open');
  // The shown card's height: the dots glide to sit just under it.
  const [cardH, setCardH] = useState(0);
  // Answers stay put while paging between cards.
  const [memoryText, setMemoryText] = useState('');
  const [memoryPhoto, setMemoryPhoto] = useState<string | null>(null);
  const [reflectionPhoto, setReflectionPhoto] = useState<string | null>(null);
  const [tags, setTags] = useState(REFLECTION_TAGS);
  const cardRef = useRef<HTMLElement>(null);
  const titleId = useId();

  // "Submit" saves what you wrote as a memory / reflection (one each per
  // greeting). Changing it and submitting again updates the same entry.
  const saved = useRef({
    stamp: nowStamp(),
    memoryId: `added-memory-${Date.now()}`,
    reflectionId: `added-reflection-${Date.now()}`,
  });
  const answers = useRef({ memoryText, memoryPhoto, reflectionPhoto, tags });
  answers.current = { memoryText, memoryPhoto, reflectionPhoto, tags };

  // Which cards have been submitted, and whether they've changed since.
  const [memoryDone, setMemoryDone] = useState(false);
  const [reflectionDone, setReflectionDone] = useState(false);
  const [reflectionSavedId, setReflectionSavedId] = useState<string | undefined>();
  useEffect(() => setMemoryDone(false), [memoryText, memoryPhoto]);
  useEffect(() => setReflectionDone(false), [tags, reflectionPhoto]);
  const memoryReady = memoryText.trim() !== '' || memoryPhoto !== null;

  const saveMemoryAnswer = () => {
    const { memoryText: text, memoryPhoto: photo } = answers.current;
    if (!text.trim() && !photo) return;
    saveMemory({
      id: saved.current.memoryId,
      prompt: MEMORY_PROMPT,
      ...saved.current.stamp,
      body: text.trim(),
      ...(photo ? { photo } : {}),
    });
  };
  const saveReflectionAnswer = () => {
    const { tags: visitors, reflectionPhoto: photo } = answers.current;
    saveReflection({
      id: saved.current.reflectionId,
      prompt: REFLECTION_PROMPT,
      ...saved.current.stamp,
      body: `New visitors: ${visitors.join(', ')}.`,
      ...(photo ? { photo } : {}),
    });
    return saved.current.reflectionId;
  };
  const submitMemory = () => {
    saveMemoryAnswer();
    setMemoryDone(true);
  };
  const submitReflection = () => {
    setReflectionSavedId(saveReflectionAnswer());
    setReflectionDone(true);
  };

  // Greet with focus on the card so keyboard users land in it.
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, [index]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    setCardH(card.offsetHeight);
    const ro = new ResizeObserver(() => setCardH(card.offsetHeight));
    ro.observe(card);
    return () => ro.disconnect();
  }, [index]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(CARD_COUNT - 1, i));
    if (next === index) return;
    setDir(next > index ? 'next' : 'prev');
    setIndex(next);
  };

  const closeButton = (size: 16 | 20) => (
    <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
      <img src={size === 16 ? x16 : x20} alt="" width={size} height={size} />
    </button>
  );

  return (
    <div className={styles.layer}>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => go(index - 1)}
          aria-label="Previous card"
          hidden={index === 0}
        >
          <img className={styles.flip} src={caretRight} alt="" width={16} height={16} />
        </button>

        {/* All three cards share one centre, so the arrows and dots never jump. */}
        <div className={styles.slot} data-dir={dir} style={{ '--card-h': `${cardH}px` } as CSSProperties}>
          {index === 0 && (
            <section
              key="memory"
              ref={cardRef}
              tabIndex={-1}
              role="dialog"
              aria-labelledby={titleId}
              className={`${styles.card} ${styles.memory}`}
            >
              <div className={styles.head}>
                <span className={`${styles.tag} ${styles.tagLarge}`}>Memory</span>
                {closeButton(20)}
              </div>
              <h2 id={titleId} className={`${styles.title} ${styles.titleMemory}`}>
                Did tonight remind you of someone or a memory you miss?
              </h2>
              <textarea
                className={styles.answer}
                placeholder="Write your answer..."
                aria-label="Your answer"
                value={memoryText}
                onChange={(e) => setMemoryText(e.target.value)}
              />
              <PhotoButton photo={memoryPhoto} onPhoto={setMemoryPhoto} />
              <SubmitButton
                className={styles.submitMemory}
                done={memoryDone}
                disabled={!memoryReady}
                onSubmit={submitMemory}
              />
            </section>
          )}

          {index === 1 && (
            <section
              key="reflection"
              ref={cardRef}
              tabIndex={-1}
              role="dialog"
              aria-labelledby={titleId}
              className={`${styles.card} ${styles.reflection}`}
            >
              <div className={styles.reflectionMain}>
                <div className={styles.reflectionTop}>
                  <div className={styles.head}>
                    <span className={styles.tag}>Reflection</span>
                    {closeButton(16)}
                  </div>
                  <h2 id={titleId} className={styles.title}>
                    Did you notice any new visitors
                    <br />
                    since last week?
                  </h2>
                </div>
                <TagList tags={tags} onAdd={(t) => setTags((all) => [...all, t])} />
                <PhotoBox
                  className={styles.uploadReflection}
                  photo={reflectionPhoto}
                  onPhoto={setReflectionPhoto}
                />
              </div>
              <div className={styles.reflectionActions}>
                <SubmitButton done={reflectionDone} onSubmit={submitReflection} />
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => onViewReflection(reflectionSavedId)}
                >
                  View reflections
                </button>
              </div>
            </section>
          )}

          {index === 2 && (
            <section
              key="news"
              ref={cardRef}
              tabIndex={-1}
              role="dialog"
              aria-labelledby={titleId}
              className={`${styles.card} ${styles.news}`}
            >
              <div className={styles.newsTop}>
                <div className={styles.head}>
                  <span className={`${styles.tag} ${styles.tagLarge}`}>{NEWS.label}</span>
                  {closeButton(20)}
                </div>
                <img className={styles.newsPhoto} src={newsPhoto} alt="Aerial view of a park path winding through green and white planting" />
                <div className={styles.newsTitleBlock}>
                  <h2 id={titleId} className={`${styles.title} ${styles.titleNews}`}>
                    {NEWS.title}
                  </h2>
                  <div className={styles.newsMeta}>
                    <span className={styles.chip}>{NEWS.source}</span>
                    <span className={styles.date}>{NEWS.date}</span>
                  </div>
                </div>
              </div>
              <p className={styles.excerpt}>{NEWS.excerpt}</p>
              <button
                type="button"
                className={`${styles.primary} ${styles.newsButton}`}
                onClick={() => onReadNews(NEWS.articleId)}
              >
                Read more on News
              </button>
            </section>
          )}

          <div className={styles.dots} role="group" aria-label="Cards">
            {CARD_NAMES.map((name, i) => (
              <button
                key={name}
                type="button"
                className={styles.dot}
                aria-label={`${name} (${i + 1} of ${CARD_COUNT})`}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className={styles.arrow}
          onClick={() => go(index + 1)}
          aria-label="Next card"
          hidden={index === CARD_COUNT - 1}
        >
          <img src={caretRight} alt="" width={16} height={16} />
        </button>
      </div>
    </div>
  );
}

/** The dark full-width "Submit"; reads "Submitted" until the answer changes. */
function SubmitButton({
  className = '',
  done,
  disabled = false,
  onSubmit,
}: {
  className?: string;
  done: boolean;
  disabled?: boolean;
  onSubmit: () => void;
}) {
  return (
    <button
      type="button"
      className={`${styles.primary} ${styles.submit} ${className}`}
      disabled={done || disabled}
      data-done={done || undefined}
      onClick={onSubmit}
    >
      <span aria-live="polite">{done ? 'Submitted' : 'Submit'}</span>
    </button>
  );
}

/** A light "Upload photo" button on its own; once a photo is picked, a
 *  small thumbnail takes the plus icon's place. */
function PhotoButton({
  photo,
  onPhoto,
}: {
  photo: string | null;
  onPhoto: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readPhoto(file).then(onPhoto);
  };

  return (
    <>
      <button
        type="button"
        className={`${styles.secondary} ${styles.uploadButton}`}
        onClick={() => inputRef.current?.click()}
      >
        {photo ? (
          <img className={styles.thumb} src={photo} alt="Your uploaded photo" width={20} height={20} />
        ) : (
          <img src={plusDark} alt="" width={20} height={20} />
        )}
        {photo ? 'Change photo' : 'Upload photo'}
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={pick} />
    </>
  );
}

/** Grey drop box with an "Upload photo" button; shows the chosen photo in its place. */
function PhotoBox({
  className,
  photo,
  onPhoto,
  dark = false,
}: {
  className: string;
  photo: string | null;
  onPhoto: (url: string | null) => void;
  dark?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readPhoto(file).then(onPhoto);
  };

  return (
    <div className={`${styles.field} ${className}`} data-has-photo={photo ? '' : undefined}>
      {photo && <img className={styles.uploaded} src={photo} alt="Your uploaded photo" />}
      <button
        type="button"
        className={dark ? styles.primary : styles.secondary}
        onClick={() => inputRef.current?.click()}
      >
        <img src={dark ? plusLight : plusDark} alt="" width={20} height={20} />
        {photo ? 'Change photo' : 'Upload photo'}
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={pick} />
    </div>
  );
}

/** Species seen since last week, plus an "Add" chip that turns into a text field. */
function TagList({ tags, onAdd }: { tags: string[]; onAdd: (tag: string) => void }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const commit = () => {
    const t = draft.trim();
    if (t) onAdd(t);
    setDraft('');
    setAdding(false);
  };

  return (
    <ul className={styles.tags} aria-label="Visitors">
      {tags.map((t) => (
        <li key={t} className={styles.chip}>
          {t}
        </li>
      ))}
      <li>
        {adding ? (
          <input
            className={`${styles.addChip} ${styles.addInput}`}
            autoFocus
            value={draft}
            placeholder="Species"
            aria-label="Add a visitor"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                e.stopPropagation();
                setDraft('');
                setAdding(false);
              }
            }}
          />
        ) : (
          <button type="button" className={styles.addChip} onClick={() => setAdding(true)}>
            <img src={plusSmall} alt="" width={16} height={16} />
            Add
          </button>
        )}
      </li>
    </ul>
  );
}
