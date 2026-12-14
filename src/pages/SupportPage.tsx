import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import backgroundImage from '../assets/ui/support-background.png';
import paperclip from '../assets/ui/paperclip-tall.svg';
import penLight from '../assets/icons/pen-light-20.svg';
import pen from '../assets/icons/pen.svg';
import brain from '../assets/icons/brain-20.svg';
import plant from '../assets/icons/plant-light-20.svg';
import caretDown from '../assets/icons/caret-down.svg';
import caretDownThin from '../assets/icons/caret-down-thin-16.svg';
import mapPin from '../assets/icons/map-pin.svg';
import warning from '../assets/icons/warning-16.svg';
import { EntryGallery, type GalleryKind } from '../components/entry-gallery/EntryGallery';
import { takeEntryTarget, peekArticle, clearArticle } from '../components/navigation/openOnArrival';
import { HABITAT_PROFILE } from '../data/support';
import {
  HABITAT_GOALS,
  HABITAT_TYPES,
  plantPages,
  saveHabitatProfile,
  tipPages,
  useHabitatProfile,
  type HabitatGoal,
  type HabitatType,
  type PlantPick,
  type TipPage,
} from '../data/supportAdvice';
import { MenuSelect } from '../components/new-log/MenuSelect';
import { LocationPopover } from '../components/support/LocationPopover';
import flowerIcon from '../assets/icons/menu-flowers.svg';
import { NewsView } from '../components/news/NewsView';
import styles from './SupportPage.module.css';

type Tab = 'support' | 'news';

/** A grey chip; with a caret when it is one of several choices. */
function Tag({
  children,
  caret = false,
  width,
  className,
}: {
  children: string;
  caret?: boolean;
  width?: number;
  className?: string;
}) {
  return (
    <span className={className ? `${styles.tag} ${className}` : styles.tag} style={width ? { width } : undefined}>
      {children}
      {caret && <img src={caretDown} alt="" width={16} height={16} />}
    </span>
  );
}

/**
 * The Support section (third nav icon). Figma "Support" 728:4061: your habitat
 * profile, native plant recommendations and habitat tips, links to
 * registering your yard, and buttons that open a
 * gallery of your past reflections or memories.
 */
export function SupportPage() {
  // "Read more on News" on the greeting card: open News at that article.
  const [article] = useState(peekArticle);
  useEffect(clearArticle, []);
  const [tab, setTab] = useState<Tab>(article ? 'news' : 'support');
  const [gallery, setGallery] = useState<GalleryKind | null>(null);
  const [avoidOpen, setAvoidOpen] = useState(true);
  const closeGallery = useCallback(() => {
    setGallery(null);
    setFocusId(undefined);
  }, []);
  // "View memory / reflection" on Home: open the gallery at that entry.
  const [focusId, setFocusId] = useState<string>();
  useEffect(() => {
    const target = takeEntryTarget(['memory', 'reflection']);
    if (!target || target.kind === 'log') return;
    setFocusId(target.id);
    setGallery(target.kind);
  }, []);
  const p = HABITAT_PROFILE;
  // The editable part of the profile (goals, location, habitat type); the advice
  // sheets below are written for it.
  const habitat = useHabitatProfile();
  const [editing, setEditing] = useState(false);
  const plantSets = useMemo(() => plantPages(habitat), [habitat]);
  const tipSets = useMemo(() => tipPages(habitat), [habitat]);
  // Ticked plants stay ticked while the sheets shuffle.
  const [planned, setPlanned] = useState<Set<string>>(() => new Set());
  const togglePlanned = (id: string) =>
    setPlanned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const setGoal = (i: 0 | 1, goal: HabitatGoal) => {
    const goals: [HabitatGoal, HabitatGoal] = [...habitat.goals];
    goals[i] = goal;
    saveHabitatProfile({ ...habitat, goals });
  };
  const goalOptions = (other: HabitatGoal) =>
    HABITAT_GOALS.filter((g) => g !== other).map((g) => ({ value: g, label: g }));

  // Slide the toggle's pill under the chosen option.
  const toggleRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 4, w: 0 });
  useLayoutEffect(() => {
    const on = toggleRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (on) setPill({ x: on.offsetLeft, w: on.offsetWidth });
  }, [tab]);

  return (
    <main className={styles.page}>
      {tab === 'support' && (
        <div className={styles.background} aria-hidden="true">
          <img src={backgroundImage} alt="" />
        </div>
      )}

      {/* News is taller than the screen, so it scrolls. */}
      <div className={styles.content} data-tab={tab}>
        {tab === 'support' && <h1 className={styles.subtitle}>Let’s help you discover more species in your yard.</h1>}

        <div ref={toggleRef} className={styles.toggle} role="group" aria-label="Section" data-tab={tab}>
          <span
            className={styles.highlight}
            aria-hidden="true"
            style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
          />
          <button
            type="button"
            className={styles.option}
            aria-pressed={tab === 'support'}
            onClick={() => setTab('support')}
          >
            Support
          </button>
          <button type="button" className={styles.option} aria-pressed={tab === 'news'} onClick={() => setTab('news')}>
            News
          </button>
        </div>

        {tab === 'news' ? (
          <NewsView initialArticle={article ?? undefined} />
        ) : (
          <>
            <div className={styles.pastButtons}>
              <button type="button" className={styles.darkButton} onClick={() => setGallery('reflection')}>
                <img src={penLight} alt="" width={20} height={20} />
                View past reflections
              </button>
              <button type="button" className={styles.darkButton} onClick={() => setGallery('memory')}>
                <img src={brain} alt="" width={20} height={20} />
                View past memories
              </button>
            </div>

            {/* Habitat profile, written as sentences */}
            <section className={styles.profile} aria-label="Your habitat profile">
              <div className={styles.sentences}>
                <div className={styles.line}>
                  <span className={styles.mono}>You want to make your yard a </span>
                  {editing ? (
                    <MenuSelect
                      id="habitat-goal-1"
                      variant="chip"
                      aria-label="First habitat goal"
                      options={goalOptions(habitat.goals[1])}
                      value={habitat.goals[0]}
                      onChange={(v) => setGoal(0, v as HabitatGoal)}
                    />
                  ) : (
                    <Tag className={styles.profileTag}>{habitat.goals[0]}</Tag>
                  )}
                  <span className={styles.mono}>and a</span>
                  {editing ? (
                    <MenuSelect
                      id="habitat-goal-2"
                      variant="chip"
                      aria-label="Second habitat goal"
                      options={goalOptions(habitat.goals[0])}
                      value={habitat.goals[1]}
                      onChange={(v) => setGoal(1, v as HabitatGoal)}
                    />
                  ) : (
                    <Tag className={styles.profileTag}>{habitat.goals[1]}</Tag>
                  )}
                </div>
                <div className={`${styles.line} ${styles.lineWide}`}>
                  <div className={styles.line}>
                    <span className={`${styles.mono} ${styles.locationLabel}`}>Your location is</span>
                    {editing ? (
                      <LocationPopover
                        value={habitat.location}
                        onChange={(location) => saveHabitatProfile({ ...habitat, location })}
                      />
                    ) : (
                      <span className={styles.location}>
                        <img src={mapPin} alt="" width={20} height={20} />
                        {habitat.location}
                      </span>
                    )}
                  </div>
                  <div className={`${styles.line} ${styles.habitatType}`}>
                    <span className={styles.mono}>Your habitat type is: </span>
                    {editing ? (
                      <MenuSelect
                        id="habitat-type"
                        variant="chip"
                        aria-label="Habitat type"
                        options={HABITAT_TYPES.map((t) => ({ value: t, label: t }))}
                        value={habitat.habitatType}
                        onChange={(v) => saveHabitatProfile({ ...habitat, habitatType: v as HabitatType })}
                      />
                    ) : (
                      <Tag className={styles.profileTag}>{habitat.habitatType}</Tag>
                    )}
                  </div>
                </div>
                <p className={`${styles.line} ${styles.found}`}>
                  <span className={styles.mono}>You’ve found </span>
                  <span className={styles.count}>
                    {p.speciesFound}/{p.speciesPossible}
                  </span>
                  <span className={styles.mono}>possible species in your area.</span>
                </p>
              </div>
              {editing ? (
                <button type="button" className={`${styles.edit} ${styles.done}`} onClick={() => setEditing(false)}>
                  Done
                </button>
              ) : (
                <button type="button" className={styles.edit} onClick={() => setEditing(true)}>
                  <img src={pen} alt="" width={16} height={16} />
                  Edit
                </button>
              )}
            </section>

            <div className={styles.sheets}>
              {/* Native plant recommendations: click the sheet to shuffle to the next three. */}
              <ShuffleSheets
                className={styles.stack}
                pageKey={(i) => plantSets[i].map((r) => r.id).join()}
                count={plantSets.length}
                label="plant recommendations"
                labelledBy="plants-heading"
                render={(i) => (
                  <>
                    <p className={styles.eyebrow}>Based on your profile</p>
                    <h2 id="plants-heading" className={styles.sheetTitle}>
                      Native plant recommendations
                    </h2>
                    <ul className={styles.plants}>
                      {plantSets[i].map((r) => (
                        <PlantRow key={r.id} plant={r} checked={planned.has(r.id)} onToggle={() => togglePlanned(r.id)} />
                      ))}
                    </ul>
                  </>
                )}
              />

              {/* Habitat tips: one sheet per goal, then one for your habitat type. */}
              <ShuffleSheets
                className={`${styles.stack} ${styles.stackTips}`}
                pageKey={(i) => tipSets[i].id}
                count={tipSets.length}
                label="habitat tips"
                labelledBy="tips-heading"
                render={(i) => (
                  <TipSheet
                    page={tipSets[i]}
                    eyebrow="Based on your profile"
                    avoidOpen={avoidOpen}
                    onToggleAvoid={() => setAvoidOpen((o) => !o)}
                  />
                )}
              />
            </div>

            <aside className={styles.side} aria-label="Get involved">
              <div className={styles.sideCard}>
                <p className={styles.sideText}>
                  You can be eligible to register your backyard as a protected habitat!
                  <br />
                  <br />
                  Check out more information here to look into how to gain credentials for your work:
                </p>
                {/* National Wildlife Federation's Certified Wildlife Habitat, in a new tab. */}
                <a
                  className={styles.darkButton}
                  href="https://www.nwf.org/Native-Plant-Habitats/Create-and-Certify"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={plant} alt="" width={20} height={20} />
                  Register here
                  <span className={styles.srOnly}> (opens in a new tab)</span>
                </a>
              </div>
            </aside>
          </>
        )}
      </div>

      {gallery && <EntryGallery kind={gallery} focusId={focusId} onClose={closeGallery} />}
    </main>
  );
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A paper sheet over a tilted sheet behind it that shuffles like the past
 * reflections stack: click the sheet (anywhere but its checkboxes and buttons)
 * and it flicks out to the right and tucks in behind, showing the next page.
 */
function ShuffleSheets({
  className,
  count,
  pageKey,
  render,
  label,
  labelledBy,
}: {
  className: string;
  count: number;
  /** Changes when the advice is rewritten (a new profile): starts again at page 1. */
  pageKey: (i: number) => string;
  render: (i: number) => ReactNode;
  label: string;
  labelledBy: string;
}) {
  const [index, setIndex] = useState(0);
  const [flying, setFlying] = useState<number | null>(null);
  // After the first shuffle, sheets arrive with their clip already on.
  const [shuffled, setShuffled] = useState(false);
  const i = Math.min(index, Math.max(0, count - 1));
  const firstKey = count ? pageKey(0) : '';
  // A new profile writes new pages: start again from the first.
  useEffect(() => {
    setIndex(0);
    setFlying(null);
  }, [firstKey]);

  const next = () => {
    if (count < 2 || flying !== null) return;
    if (!reducedMotion()) setFlying(i);
    setShuffled(true);
    setIndex((i + 1) % count);
  };
  const onSheetClick = (e: MouseEvent) => {
    if ((e.target as Element).closest('input, button, label, a')) return;
    next();
  };

  if (!count) return null;
  return (
    <div className={className} data-shuffles={count > 1 || undefined} data-shuffled={shuffled || undefined}>
      <span className={styles.backSheet} aria-hidden="true" />
      {flying !== null && (
        <div className={`${styles.sheet} ${styles.flyingSheet}`} aria-hidden="true" onAnimationEnd={() => setFlying(null)}>
          {render(flying)}
          <img className={styles.paperclip} src={paperclip} alt="" width={23} height={64} />
        </div>
      )}
      <section
        key={`${i}-${pageKey(i)}`}
        className={styles.sheet}
        aria-labelledby={labelledBy}
        data-arrived={flying !== null || undefined}
        onClick={onSheetClick}
      >
        {render(i)}
        {/* The clip is on the paper, so it goes with it when the sheet shuffles. */}
        <img className={styles.paperclip} src={paperclip} alt="" width={23} height={64} />
        {count > 1 && (
          <button type="button" className={styles.srOnly} onClick={next}>
            Show more {label}
          </button>
        )}
      </section>
      {/* Which sheet of the stack is on top, centred under it (Figma 955:5082). */}
      {count > 1 && (
        <p className={styles.pageCount} aria-live="polite" aria-label={`Sheet ${i + 1} of ${count}`}>
          {i + 1}/{count}
        </p>
      )}
    </div>
  );
}

function PlantRow({ plant, checked, onToggle }: { plant: PlantPick; checked: boolean; onToggle: () => void }) {
  return (
    <li className={styles.plant}>
      <input
        type="checkbox"
        className={styles.check}
        aria-label={`Add ${plant.commonName} to your plan`}
        checked={checked}
        onChange={onToggle}
      />
      {plant.photo ? (
        <img
          className={styles.plantPhoto}
          src={plant.photo}
          alt={plant.commonName}
          title={plant.photoCredit}
          width={89}
          height={89}
        />
      ) : (
        <span className={`${styles.plantPhoto} ${styles.plantNoPhoto}`} aria-hidden="true">
          <img src={flowerIcon} alt="" width={20} height={19} />
        </span>
      )}
      <div className={styles.plantText}>
        <div className={styles.plantNameRow}>
          <h3 className={styles.plantName}>{plant.commonName}</h3>
          <span className={styles.flowerTime}>{plant.timeToFlower}</span>
        </div>
        <p className={styles.scientific}>{plant.scientificName}</p>
        <p className={styles.attracts}>{plant.attracts}</p>
      </div>
    </li>
  );
}

function TipSheet({
  page,
  eyebrow,
  avoidOpen,
  onToggleAvoid,
}: {
  page: TipPage;
  eyebrow: string;
  avoidOpen: boolean;
  onToggleAvoid: () => void;
}) {
  const listId = `avoid-${page.id.replace(/\W+/g, '-')}`;
  return (
    <div className={styles.tipsContent}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <div className={styles.moreOf}>
          <h2 id="tips-heading" className={styles.sheetTitleInline}>
            {page.heading}
          </h2>
          {page.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>

      <div className={styles.tips}>
        {page.tips.map((tip) => (
          <div key={tip.title} className={styles.tip}>
            <ul className={styles.bullets}>
              <li>{tip.title}</li>
            </ul>
            <div className={styles.tipDetails}>
              {tip.details.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.avoid} data-open={avoidOpen || undefined}>
        <button
          type="button"
          className={styles.avoidHead}
          aria-expanded={avoidOpen}
          aria-controls={listId}
          onClick={onToggleAvoid}
        >
          <span className={styles.avoidLabel}>
            <img src={warning} alt="" width={16} height={16} />
            Avoid
          </span>
          <img className={styles.avoidCaret} src={caretDownThin} alt="" width={16} height={16} />
        </button>
        <ul id={listId} className={`${styles.bullets} ${styles.avoidList}`} hidden={!avoidOpen}>
          {page.avoid.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
