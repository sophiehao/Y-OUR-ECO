import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { Category } from '../../data/categories';
import { pageNumber, type LogEntry } from '../../data/logs';
import { readPhoto } from '../../data/entryStore';
import { findPlace } from '../../data/places';
import { fullDate, mapFor } from '../../data/newLog';
import { SPECIES_GUIDE } from '../../data/speciesGuide';
import { Icon } from '../Icon';
import { SuggestInput, type Suggestion } from '../new-log/SuggestInput';
import { MenuSelect } from '../new-log/MenuSelect';
import { DateField } from '../new-log/DateField';
import { FOLDER_ICON, HABITATS, PLACE_SUGGESTIONS, WEATHER } from '../new-log/NewLogForm';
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
import trashIcon from '../../assets/icons/trash-16.svg';

interface LogPageProps {
  log: LogEntry;
  category: Category;
  /** Heading level for the species name, so the modal can promote it. */
  headingLevel?: 'h2' | 'h3';
  /** Given on the opened page: Edit turns every field into an input. */
  onSave?: (patch: Partial<LogEntry>) => void;
  /** Given on the opened page: a Delete button shows while editing. */
  onDelete?: () => void;
}

/** The fields you can change, as text. */
type Draft = Pick<
  LogEntry,
  | 'commonName' | 'scientificName' | 'date' | 'time' | 'caption' | 'location'
  | 'quantity' | 'temperature' | 'habitat' | 'weather' | 'observations' | 'behavior'
>;
const draftOf = (log: LogEntry): Draft => ({
  commonName: log.commonName,
  scientificName: log.scientificName,
  date: log.date,
  time: log.time,
  caption: log.caption,
  location: log.location,
  quantity: log.quantity,
  temperature: log.temperature,
  habitat: log.habitat,
  weather: log.weather,
  observations: log.observations,
  behavior: log.behavior,
});
const menuOptions = (list: string[], current: string) =>
  (current && !list.includes(current) ? [current, ...list] : list).map((v) => ({ value: v, label: v }));

/** One filled-in field-journal page (821 × 989 in the design). */
export function LogPage({ log, category, headingLevel: Heading = 'h3', onSave, onDelete }: LogPageProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => draftOf(log));
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  useEffect(() => {
    if (!photoFile) return;
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  // Name suggestions: this folder's species first, as in the new-log form.
  const guide = useMemo(
    () => [...SPECIES_GUIDE].sort((a, b) => +(a.category !== log.category) - +(b.category !== log.category)),
    [log.category],
  );
  const commonSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.common,
    detail: g.scientific,
    icon: FOLDER_ICON.get(g.category),
  }));
  const scientificSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.scientific,
    detail: g.common,
    icon: FOLDER_ICON.get(g.category),
  }));
  const pickSpecies = (common: string, scientific: string) =>
    setDraft((d) => ({ ...d, commonName: common, scientificName: scientific }));

  const startEditing = () => {
    setDraft(draftOf(log));
    setPhotoFile(null);
    setPhotoPreview('');
    setConfirmDelete(false);
    setEditing(true);
  };
  const cancel = () => {
    setEditing(false);
    setPhotoFile(null);
    setPhotoPreview('');
    setConfirmDelete(false);
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const date = new FormData(e.currentTarget).get('date');
    const patch: Partial<LogEntry> = {
      ...draft,
      commonName: draft.commonName.trim() || log.commonName,
      date: typeof date === 'string' && date.trim() ? fullDate(date) : log.date,
    };
    if (draft.location !== log.location) patch.map = mapFor(draft.location);
    if (photoFile) {
      patch.photo = await readPhoto(photoFile);
      patch.photoCrop = undefined;
    }
    onSave?.(patch);
    cancel();
  };
  const onFormKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation(); // stop editing, keep the page open
      cancel();
    }
  };

  // While editing, the map follows the place you type (when it's a known one).
  const map = editing && draft.location !== log.location && findPlace(draft.location) ? mapFor(draft.location) : log.map;
  const photo = photoPreview || log.photo;

  if (editing) {
    return (
      <form className={styles.editForm} onSubmit={submit} onKeyDown={onFormKey} aria-label={`Edit ${log.commonName} log`}>
        <article className={styles.page} data-editing="">
          <PageFrame category={category} log={log} />
          <div className={styles.content}>
            <div className={styles.top}>
              <header className={styles.header}>
                <div className={`${styles.names} ${styles.editNames}`}>
                  <SuggestInput
                    id={`${log.id}-common`}
                    name="commonName"
                    className={styles.editCommon}
                    value={draft.commonName}
                    onChange={set('commonName')}
                    suggestions={commonSuggestions}
                    onPick={(s) => pickSpecies(s.value, s.detail ?? '')}
                    placeholder="Common name"
                    required
                  />
                  <SuggestInput
                    id={`${log.id}-scientific`}
                    name="scientificName"
                    className={styles.editScientific}
                    value={draft.scientificName}
                    onChange={set('scientificName')}
                    suggestions={scientificSuggestions}
                    onPick={(s) => pickSpecies(s.detail ?? '', s.value)}
                    placeholder="Scientific name"
                    italic
                  />
                </div>
                <div className={styles.editWhen}>
                  <div className={styles.editDate}>
                    <DateField id={`${log.id}-date`} name="date" placeholder="mm/dd/yy" defaultValue={log.date} />
                  </div>
                  <input
                    className={`${styles.editInput} ${styles.editTime}`}
                    aria-label="Time observed"
                    value={draft.time}
                    onChange={(e) => set('time')(e.target.value)}
                    placeholder="5:42 PM"
                  />
                </div>
              </header>

              <div className={styles.media}>
                <div className={styles.column}>
                  <div className={styles.photoFrame}>
                    {photo ? (
                      <img
                        className={!photoPreview && log.photoCrop ? styles.photoCropped : styles.photoCover}
                        style={!photoPreview ? log.photoCrop : undefined}
                        src={photo}
                        alt={draft.commonName}
                      />
                    ) : (
                      <p className={styles.noPhoto}>No photo</p>
                    )}
                    <label className={styles.changePhoto}>
                      <input
                        type="file"
                        accept="image/*"
                        className={styles.srOnly}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setPhotoFile(f);
                        }}
                      />
                      {photo ? 'Change photo' : 'Add photo'}
                    </label>
                  </div>
                  <div className={styles.captionBox}>
                    <textarea
                      className={styles.editArea}
                      aria-label="Caption"
                      value={draft.caption}
                      onChange={(e) => set('caption')(e.target.value)}
                      placeholder="Caption goes here"
                    />
                  </div>
                </div>
                <div className={styles.column}>
                  <div className={styles.mapFrame}>
                    <img className={styles.mapImage} style={map.crop} src={mapImage} alt="" />
                    {draft.location && (
                      <img
                        className={styles.mapMarker}
                        style={{ left: map.pin.x, top: map.pin.y }}
                        src={mapMarker}
                        alt=""
                        width={45}
                        height={45}
                      />
                    )}
                  </div>
                  <div className={`${styles.locationBox} ${styles.editLocation}`}>
                    <img src={mapPinIcon} alt="" width={20} height={20} />
                    <SuggestInput
                      id={`${log.id}-location`}
                      name="location"
                      value={draft.location}
                      onChange={set('location')}
                      suggestions={PLACE_SUGGESTIONS}
                      placeholder="City, State"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.fields}>
              <div className={styles.fieldPair}>
                <EditField icon={squaresIcon} label="Quantity">
                  <input
                    className={styles.editInput}
                    aria-label="Quantity"
                    value={draft.quantity}
                    onChange={(e) => set('quantity')(e.target.value)}
                  />
                </EditField>
                <EditField icon={thermometerIcon} label="Temperature">
                  <input
                    className={styles.editInput}
                    aria-label="Temperature"
                    value={draft.temperature}
                    onChange={(e) => set('temperature')(e.target.value)}
                  />
                </EditField>
              </div>
              <EditField icon={plantIcon} label="Habitat type" width={152}>
                <MenuSelect
                  id={`${log.id}-habitat`}
                  variant="short"
                  options={menuOptions(HABITATS, draft.habitat)}
                  value={draft.habitat}
                  onChange={set('habitat')}
                  placeholder="Habitat"
                  aria-label="Habitat type"
                />
              </EditField>
              <EditField icon={cloudIcon} label="Weather conditions" width={170}>
                <MenuSelect
                  id={`${log.id}-weather`}
                  variant="short"
                  options={menuOptions(WEATHER, draft.weather)}
                  value={draft.weather}
                  onChange={set('weather')}
                  placeholder="Weather"
                  aria-label="Weather conditions"
                />
              </EditField>
            </div>

            <div className={styles.notes}>
              <EditNotes title="Observations" ruled={ruledObservations} value={draft.observations} onChange={set('observations')} />
              <EditNotes title="Behavior" ruled={ruledBehavior} value={draft.behavior} onChange={set('behavior')} />
            </div>
          </div>
        </article>

        <div className={styles.editActions}>
          {onDelete &&
            (confirmDelete ? (
              <p className={styles.confirm} role="alert">
                Delete this log for good?
                <button type="button" className={styles.deleteButton} onClick={onDelete}>
                  Delete
                </button>
                <button type="button" className={styles.lightButton} onClick={() => setConfirmDelete(false)}>
                  Keep it
                </button>
              </p>
            ) : (
              <button type="button" className={styles.lightButton} onClick={() => setConfirmDelete(true)}>
                <img src={trashIcon} alt="" width={16} height={16} />
                Delete log
              </button>
            ))}
          <div className={styles.saveGroup}>
            <button type="button" className={styles.lightButton} onClick={cancel}>
              Cancel
            </button>
            <button type="submit" className={styles.darkButton}>
              Save changes
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <article className={styles.page} aria-label={`${log.commonName} log`}>
      <PageFrame category={category} log={log} />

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
              {onSave ? (
                <button type="button" className={`${styles.editButton} ${styles.editButtonLive}`} onClick={startEditing}>
                  <img src={penIcon} alt="" width={16} height={16} />
                  Edit
                </button>
              ) : (
                <span className={styles.editButton}>
                  <img src={penIcon} alt="" width={16} height={16} />
                  Edit
                </span>
              )}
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

/** The binding strips, margin rules and the two page badges. */
function PageFrame({ category, log }: { category: Category; log: LogEntry }) {
  return (
    <>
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

    </>
  );
}

function EditField({ icon, label, width, children }: { icon: string; label: string; width?: number; children: React.ReactNode }) {
  return (
    <div className={`${styles.field} ${styles.editField}`} style={width ? { width } : undefined}>
      <span className={styles.fieldLabel}>
        <img src={icon} alt="" width={20} height={20} />
        {label}
      </span>
      {children}
    </div>
  );
}

function EditNotes({
  title,
  ruled,
  value,
  onChange,
}: {
  title: string;
  ruled: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <section className={styles.noteColumn}>
      <h4 className={styles.noteTitle}>{title}</h4>
      <div className={styles.noteBox}>
        <img className={styles.noteRules} src={ruled} alt="" />
        <textarea
          className={`${styles.noteText} ${styles.editNote}`}
          aria-label={title}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </section>
  );
}
