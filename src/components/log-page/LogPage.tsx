import type { Category } from '../../data/categories';
import { pageNumber, type LogEntry } from '../../data/logs';
import { Icon } from '../Icon';
import styles from './LogPage.module.css';

import mapImage from '../../assets/ui/map.png';
import mapMarker from '../../assets/ui/map-pin-marker.svg';
import lineTop from '../../assets/ui/page-line-top.svg';
import lineLeft from '../../assets/ui/page-line-left.svg';
import lineRight from '../../assets/ui/page-line-right.svg';
import ruledObservations from '../../assets/ui/lines-observations.svg';
import ruledBehavior from '../../assets/ui/lines-behavior.svg';
import dotIcon from '../../assets/icons/dot.svg';
import penIcon from '../../assets/icons/pen.svg';
import mapPinIcon from '../../assets/icons/map-pin.svg';
import squaresIcon from '../../assets/icons/squares-four.svg';
import thermometerIcon from '../../assets/icons/thermometer.svg';
import plantIcon from '../../assets/icons/plant.svg';
import cloudIcon from '../../assets/icons/cloud.svg';

interface LogPageProps {
  log: LogEntry;
  category: Category;
  /** Heading level for the species name, so the modal can promote it. */
  headingLevel?: 'h2' | 'h3';
}

/** One filled-in field-journal page (821 × 989 in the design). */
export function LogPage({ log, category, headingLevel: Heading = 'h3' }: LogPageProps) {
  return (
    <article className={styles.page} aria-label={`${log.commonName} log`}>
      {/* Binding strips and margin rules */}
      <div className={styles.stripTop} />
      <div className={styles.stripRight} />
      <div className={styles.stripLeft} />
      <div className={styles.outline} />
      <img className={styles.ruleTop} src={lineTop} alt="" width={724} height={1} />
      <span className={styles.ruleLeft}>
        <img src={lineLeft} alt="" width={909} height={1} />
      </span>
      <span className={styles.ruleRight}>
        <img src={lineRight} alt="" width={900} height={1} />
      </span>

      <div className={`${styles.badge} ${styles.badgeLeft}`}>
        <Icon spec={category.badgeIcon} />
      </div>
      <div className={`${styles.badge} ${styles.badgeRight}`} aria-label={`Page ${pageNumber(log)}`}>
        {pageNumber(log)}
      </div>

      <div className={styles.content}>
        <div className={styles.top}>
          <header className={styles.header}>
            <div className={styles.names}>
              <Heading className={styles.commonName}>{log.commonName}</Heading>
              <p className={styles.scientificName}>{log.scientificName}</p>
            </div>
            <div className={styles.meta}>
              <p className={styles.timestamp}>
                <span>{log.date}</span>
                <img src={dotIcon} alt="" width={6} height={6} />
                <span>{log.time}</span>
              </p>
              <span className={styles.editButton}>
                <img src={penIcon} alt="" width={16} height={16} />
                Edit
              </span>
            </div>
          </header>

          <div className={styles.media}>
            <div className={styles.column}>
              <div className={styles.photoFrame}>
                {log.photo ? (
                  <img
                    className={log.photoCrop ? styles.photoCropped : styles.photoCover}
                    style={log.photoCrop}
                    src={log.photo}
                    alt={log.commonName}
                  />
                ) : (
                  <p className={styles.noPhoto}>No photo</p>
                )}
              </div>
              <div className={styles.captionBox}>
                {log.caption ? (
                  <p className={styles.caption}>{log.caption}</p>
                ) : (
                  <p className={styles.captionPlaceholder}>Caption goes here</p>
                )}
              </div>
            </div>
            <div className={styles.column}>
              <div className={styles.mapFrame}>
                <img className={styles.mapImage} style={log.map.crop} src={mapImage} alt="" />
                {log.location && (
                  <img
                    className={styles.mapMarker}
                    style={{ left: log.map.pin.x, top: log.map.pin.y }}
                    src={mapMarker}
                    alt=""
                    width={45}
                    height={45}
                  />
                )}
              </div>
              <div className={styles.locationBox}>
                <p className={styles.location}>
                  <img src={mapPinIcon} alt="" width={20} height={20} />
                  {log.location}
                </p>
              </div>
            </div>
          </div>
        </div>

        <dl className={styles.fields}>
          <div className={styles.fieldPair}>
            <Field icon={squaresIcon} label="Quantity" value={log.quantity} />
            <Field icon={thermometerIcon} label="Temperature" value={log.temperature} />
          </div>
          <Field icon={plantIcon} label="Habitat type" value={log.habitat} width={152} />
          <Field icon={cloudIcon} label="Weather conditions" value={log.weather} width={170} />
        </dl>

        <div className={styles.notes}>
          <Notes title="Observations" ruled={ruledObservations} text={log.observations} />
          <Notes title="Behavior" ruled={ruledBehavior} text={log.behavior} />
        </div>
      </div>
    </article>
  );
}

function Field({
  icon,
  label,
  value,
  width,
}: {
  icon: string;
  label: string;
  value: string;
  width?: number;
}) {
  return (
    <div className={styles.field} style={width ? { width } : undefined}>
      <dt className={styles.fieldLabel}>
        <img src={icon} alt="" width={20} height={20} />
        {label}
      </dt>
      <dd className={styles.fieldValue}>{value}</dd>
    </div>
  );
}

function Notes({ title, ruled, text }: { title: string; ruled: string; text: string }) {
  return (
    <section className={styles.noteColumn}>
      <h4 className={styles.noteTitle}>{title}</h4>
      <div className={styles.noteBox}>
        <img className={styles.noteRules} src={ruled} alt="" />
        <p className={styles.noteText}>{text}</p>
      </div>
    </section>
  );
}
