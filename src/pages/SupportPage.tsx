import { useCallback, useState } from "react";
import backgroundImage from "../assets/ui/support-background.png";
import paperclip from "../assets/ui/paperclip-tall.svg";
import penLight from "../assets/icons/pen-light-20.svg";
import pen from "../assets/icons/pen.svg";
import brain from "../assets/icons/brain-20.svg";
import plant from "../assets/icons/plant-light-20.svg";
import personWalk from "../assets/icons/person-simple-walk-20.svg";
import caretDown from "../assets/icons/caret-down.svg";
import caretDownThin from "../assets/icons/caret-down-thin-16.svg";
import mapPin from "../assets/icons/map-pin.svg";
import warning from "../assets/icons/warning-16.svg";
import {
  EntryGallery,
  type GalleryKind,
} from "../components/entry-gallery/EntryGallery";
import {
  HABITAT_AVOID,
  HABITAT_PROFILE,
  HABITAT_TIPS,
  PLANT_RECOMMENDATIONS,
} from "../data/support";
import styles from "./SupportPage.module.css";

type Tab = "support" | "news";

/** A grey chip; with a caret when it is one of several choices. */
function Tag({
  children,
  caret = false,
  width,
}: {
  children: string;
  caret?: boolean;
  width?: number;
}) {
  return (
    <span className={styles.tag} style={width ? { width } : undefined}>
      {children}
      {caret && <img src={caretDown} alt="" width={16} height={16} />}
    </span>
  );
}

/**
 * The Support section (third nav icon). Figma "Support" 728:4061: your habitat
 * profile, native plant recommendations and habitat tips, links to
 * registering your yard and to volunteer events, and buttons that open a
 * gallery of your past reflections or memories.
 */
export function SupportPage() {
  const [tab, setTab] = useState<Tab>("support");
  const [gallery, setGallery] = useState<GalleryKind | null>(null);
  const [avoidOpen, setAvoidOpen] = useState(true);
  const closeGallery = useCallback(() => setGallery(null), []);
  const p = HABITAT_PROFILE;

  return (
    <main className={styles.page}>
      <div className={styles.background} aria-hidden="true">
        <img src={backgroundImage} alt="" />
      </div>

      <div className={styles.content}>
        <h1 className={styles.subtitle}>
          Let’s help you discover more species in your yard.
        </h1>

        <div
          className={styles.toggle}
          role="group"
          aria-label="Section"
          data-tab={tab}
        >
          <button
            type="button"
            className={styles.option}
            aria-pressed={tab === "support"}
            onClick={() => setTab("support")}
          >
            Support
          </button>
          <button
            type="button"
            className={styles.option}
            aria-pressed={tab === "news"}
            onClick={() => setTab("news")}
          >
            News
          </button>
        </div>

        {tab === "news" ? (
          // News hasn't been designed yet.
          <section className={styles.placeholder} aria-label="News">
            <h2>News</h2>
            <p>This page hasn't been built yet.</p>
          </section>
        ) : (
          <>
            <div className={styles.pastButtons}>
              <button
                type="button"
                className={styles.darkButton}
                onClick={() => setGallery("reflection")}
              >
                <img src={penLight} alt="" width={20} height={20} />
                View past reflections
              </button>
              <button
                type="button"
                className={styles.darkButton}
                onClick={() => setGallery("memory")}
              >
                <img src={brain} alt="" width={20} height={20} />
                View past memories
              </button>
            </div>

            {/* Habitat profile, written as sentences */}
            <section
              className={styles.profile}
              aria-label="Your habitat profile"
            >
              <div className={styles.sentences}>
                <p className={styles.line}>
                  <span className={styles.mono}>
                    You want to make your yard a{" "}
                  </span>
                  <Tag caret>{p.goals[0]}</Tag>
                  <span className={styles.mono}>and a</span>
                  <Tag caret>{p.goals[1]}</Tag>
                </p>
                <div className={`${styles.line} ${styles.lineWide}`}>
                  <p className={styles.line}>
                    <span className={`${styles.mono} ${styles.locationLabel}`}>
                      Your location is
                    </span>
                    <span className={styles.location}>
                      <img src={mapPin} alt="" width={20} height={20} />
                      {p.location}
                    </span>
                  </p>
                  <p className={`${styles.line} ${styles.habitatType}`}>
                    <span className={styles.mono}>Your habitat type is: </span>
                    <Tag caret width={116}>
                      {p.habitatType}
                    </Tag>
                  </p>
                </div>
                <p className={`${styles.line} ${styles.found}`}>
                  <span className={styles.mono}>You’ve found </span>
                  <span className={styles.count}>
                    {p.speciesFound}/{p.speciesPossible}
                  </span>
                  <span className={styles.mono}>
                    possible species in your area.
                  </span>
                </p>
              </div>
              <button type="button" className={styles.edit}>
                <img src={pen} alt="" width={16} height={16} />
                Edit
              </button>
            </section>

            <div className={styles.sheets}>
              {/* Native plant recommendations */}
              <div className={styles.stack}>
                <span className={styles.backSheet} aria-hidden="true" />
                <section
                  className={styles.sheet}
                  aria-labelledby="plants-heading"
                >
                  <p className={styles.eyebrow}>Based on your profile</p>
                  <h2 id="plants-heading" className={styles.sheetTitle}>
                    Native plant recommendations
                  </h2>
                  <ul className={styles.plants}>
                    {PLANT_RECOMMENDATIONS.map((r) => (
                      <li key={r.id} className={styles.plant}>
                        <input
                          type="checkbox"
                          className={styles.check}
                          aria-label={`Add ${r.commonName} to your plan`}
                        />
                        <img
                          className={styles.plantPhoto}
                          src={r.photo}
                          alt={r.commonName}
                          width={89}
                          height={89}
                        />
                        <div className={styles.plantText}>
                          <div className={styles.plantNameRow}>
                            <h3 className={styles.plantName}>{r.commonName}</h3>
                            <span className={styles.flowerTime}>
                              {r.timeToFlower}
                            </span>
                          </div>
                          <p className={styles.scientific}>
                            {r.scientificName}
                          </p>
                          <p className={styles.attracts}>{r.attracts}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <img
                    className={styles.paperclip}
                    src={paperclip}
                    alt=""
                    width={23}
                    height={64}
                  />
                </section>
              </div>

              {/* Habitat tips */}
              <div className={`${styles.stack} ${styles.stackTips}`}>
                <span className={styles.backSheet} aria-hidden="true" />
                <section
                  className={styles.sheet}
                  aria-labelledby="tips-heading"
                >
                  <div className={styles.tipsContent}>
                    <div>
                      <p className={styles.eyebrow}>Based on your profile</p>
                      <div className={styles.moreOf}>
                        <h2
                          id="tips-heading"
                          className={styles.sheetTitleInline}
                        >
                          You want to see more of:
                        </h2>
                        <Tag width={101}>{p.wantMoreOf[0]}</Tag>
                        <Tag width={92}>{p.wantMoreOf[1]}</Tag>
                      </div>
                    </div>

                    <div className={styles.tips}>
                      {HABITAT_TIPS.map((tip) => (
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

                    <div
                      className={styles.avoid}
                      data-open={avoidOpen || undefined}
                    >
                      <button
                        type="button"
                        className={styles.avoidHead}
                        aria-expanded={avoidOpen}
                        aria-controls="avoid-list"
                        onClick={() => setAvoidOpen((o) => !o)}
                      >
                        <span className={styles.avoidLabel}>
                          <img src={warning} alt="" width={16} height={16} />
                          Avoid
                        </span>
                        <img
                          className={styles.avoidCaret}
                          src={caretDownThin}
                          alt=""
                          width={16}
                          height={16}
                        />
                      </button>
                      <ul
                        id="avoid-list"
                        className={`${styles.bullets} ${styles.avoidList}`}
                        hidden={!avoidOpen}
                      >
                        {HABITAT_AVOID.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <img
                    className={styles.paperclip}
                    src={paperclip}
                    alt=""
                    width={23}
                    height={64}
                  />
                </section>
              </div>
            </div>

            <aside className={styles.side} aria-label="Get involved">
              <div className={styles.sideCard}>
                <p className={styles.sideText}>
                  You can be eligible to register your backyard as a protected
                  habitat!
                  <br />
                  <br />
                  Check out more information here to look into how to gain
                  credentials for your work:
                </p>
                <button type="button" className={styles.darkButton}>
                  <img src={plant} alt="" width={20} height={20} />
                  Register here
                </button>
              </div>
              <div className={styles.sideCard}>
                <p className={styles.sideText}>
                  There’s events near you that you can help volunteer at and
                  connect with your community more!
                </p>
                <button type="button" className={styles.darkButton}>
                  <img src={personWalk} alt="" width={20} height={20} />
                  Go to Events
                </button>
              </div>
            </aside>
          </>
        )}
      </div>

      {gallery && <EntryGallery kind={gallery} onClose={closeGallery} />}
    </main>
  );
}
