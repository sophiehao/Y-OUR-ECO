import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode, Ref } from 'react';
import { CATEGORIES, type IconSpec } from '../../data/categories';
import type { CategoryId } from '../../data/logs';
import { Icon } from '../Icon';
import { MenuSelect, type MenuOption } from './MenuSelect';
import { SuggestInput, type Suggestion } from './SuggestInput';
import { DateField } from './DateField';
import { SPECIES_GUIDE } from '../../data/speciesGuide';
import { PLACES, findPlace } from '../../data/places';
import styles from './NewLogForm.module.css';

import closeIcon from '../../assets/icons/x.svg';
import magnifyingGlass from '../../assets/icons/magnifying-glass.svg';
import cameraIcon from '../../assets/icons/camera.svg';
import plusDark from '../../assets/icons/plus-dark.svg';
import squaresIcon from '../../assets/icons/squares-four.svg';
import thermometerIcon from '../../assets/icons/thermometer.svg';
import plantIcon from '../../assets/icons/plant.svg';
import cloudIcon from '../../assets/icons/cloud.svg';
import formFireflies from '../../assets/icons/form-fireflies.svg';
import mapImage from '../../assets/ui/map.png';
import mapMarker from '../../assets/ui/map-pin-marker.svg';
import { FOLDER_MENU, type FolderChoice } from '../../data/folderMenu';
import lineLeft from '../../assets/ui/new-log-line-left.svg';
import lineTitle from '../../assets/ui/new-log-line-title.svg';

/** The header badge draws the firefly larger than its folder tab does. */
const BADGE_ICONS: Partial<Record<CategoryId, IconSpec>> = {
  fireflies: { src: formFireflies, width: 14, height: 36 },
};

/** The folder menu: the nine folders with their small grey icons, then Custom. */
export const FOLDER_OPTIONS: MenuOption[] = FOLDER_MENU.map((f) =>
  f.icon ? { value: f.id, label: f.label, icon: f.icon } : { value: f.id, label: f.label, swatch: true },
);
export type { FolderChoice };

export const FOLDER_ICON = new Map(FOLDER_MENU.map((f) => [f.id, f.icon]));
export const PLACE_SUGGESTIONS: Suggestion[] = PLACES.map((p) => ({ value: p.name }));

/** The map image's size inside the location box, as a share of the box (from the design). */
export const MAP_SCALE = { w: 2.3767, h: 1.6674 };

/** Keep only digits (up to four) and put the colon in: "930" → "9:30", "1245" → "12:45". */
export function formatTime(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, d.length - 2)}:${d.slice(-2)}`;
}

/** Temperature: digits only, with an optional minus sign in front ("-5"). */
export function formatTemperature(raw: string) {
  const negative = raw.trim().startsWith('-');
  const d = raw.replace(/\D/g, '').slice(0, 3);
  return negative ? `-${d}` : d;
}

export const HABITATS = ['Grassland', 'Forest', 'Wetland', 'Shoreline', 'Desert', 'Mountain', 'Urban', 'Garden'];
export const WEATHER = ['Sunny', 'Partly cloudy', 'Cloudy', 'Rainy', 'Foggy', 'Windy', 'Snowy'];

export interface NewLogDraft {
  category: FolderChoice;
  commonName: string;
  scientificName: string;
  date: string;
  time: string;
  quantity: string;
  temperature: string;
  habitat: string;
  weather: string;
  observations: string;
  photo: File | null;
  caption: string;
  location: string;
  behavior: string;
}

interface NewLogFormProps {
  initialCategory?: CategoryId;
  onSubmit: (draft: NewLogDraft) => void;
  onClose: () => void;
}

/** "Create new log": the blank sighting form, opened from "Log new sighting". */
export function NewLogForm({ initialCategory = 'fireflies', onSubmit, onClose }: NewLogFormProps) {
  const id = useId();
  const formId = `${id}-form`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState<FolderChoice>(initialCategory);
  const [habitat, setHabitat] = useState('');
  const [weather, setWeather] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [addingLocation, setAddingLocation] = useState(false);
  // Identification and location suggest as you type.
  const [commonName, setCommonName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [location, setLocation] = useState('');
  const [time, setTime] = useState('');
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');
  const [temperature, setTemperature] = useState('');
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const place = findPlace(location);
  const locationRef = useRef<HTMLInputElement>(null);

  const current = CATEGORIES.find((c) => c.id === category);
  const badgeIcon = category === 'custom' ? null : (BADGE_ICONS[category] ?? current?.tabIcon ?? null);

  useEffect(() => {
    firstFieldRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!photo) return setPhotoUrl(null);
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (addingLocation) locationRef.current?.focus();
  }, [addingLocation]);

  // The current folder's species come first.
  const guide = [...SPECIES_GUIDE].sort((a, b) => +(a.category !== category) - +(b.category !== category));
  const commonSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.common, detail: g.scientific, icon: FOLDER_ICON.get(g.category),
  }));
  const scientificSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.scientific, detail: g.common, icon: FOLDER_ICON.get(g.category),
  }));
  // Picking one name fills in the other, if it's still empty.
  const pickSpecies = (common: string, scientific: string) => {
    setCommonName((c) => c || common);
    setScientificName((v) => v || scientific);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    onSubmit({
      category,
      commonName: commonName.trim(),
      scientificName: scientificName.trim(),
      date: text('date'),
      time: time ? `${time} ${ampm}` : '',
      quantity: text('quantity'),
      // Saved like the sample logs: "68°F".
      temperature: temperature && temperature !== '-' ? `${temperature}°${unit}` : '',
      habitat,
      weather,
      observations: text('observations'),
      photo,
      caption: text('caption'),
      location: location.trim(),
      behavior: text('behavior'),
    });
  };

  return (
    <>
      <div className={styles.overlay}>
        <div
          ref={dialogRef}
          className={styles.dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-title`}
        >
          <span className={styles.lineLeft} aria-hidden="true">
            <img src={lineLeft} alt="" width={1} height={1290} />
          </span>

          <div className={styles.badge} aria-hidden="true">
            {badgeIcon ? <Icon spec={badgeIcon} /> : <span className={styles.badgeSwatch} />}
          </div>

          <div className={styles.folder}>
            <label className={styles.srOnly} htmlFor={`${id}-category`}>
              Folder
            </label>
            <MenuSelect
              id={`${id}-category`}
              variant="folder"
              options={FOLDER_OPTIONS}
              value={category}
              onChange={(v) => setCategory(v as FolderChoice)}
            />
          </div>

          <div className={styles.titleBox}>
            <h2 id={`${id}-title`} className={styles.title}>
              Create new log
            </h2>
            <span className={styles.lineTitle} aria-hidden="true">
              <img src={lineTitle} alt="" width={1} height={492} />
            </span>
          </div>

          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <img src={closeIcon} alt="" width={16} height={16} />
          </button>

          <form id={formId} className={styles.content} onSubmit={handleSubmit}>
            <div className={styles.left}>
              <div className={styles.topGroups}>
                <fieldset className={styles.identification}>
                  <legend className={styles.sectionLabel}>
                    <img src={magnifyingGlass} alt="" width={16} height={16} />
                    Identification
                  </legend>
                  <div className={styles.idBox}>
                    <div className={styles.field}>
                      <FieldLabel htmlFor={`${id}-common`}>Common name</FieldLabel>
                      <SuggestInput
                        inputRef={firstFieldRef}
                        id={`${id}-common`}
                        name="commonName"
                        value={commonName}
                        onChange={setCommonName}
                        suggestions={commonSuggestions}
                        onPick={(s) => pickSpecies(s.value, s.detail ?? '')}
                        placeholder="Type name here"
                        required
                      />
                    </div>
                    <div className={styles.field}>
                      <FieldLabel htmlFor={`${id}-scientific`}>Scientific name</FieldLabel>
                      <SuggestInput
                        id={`${id}-scientific`}
                        name="scientificName"
                        value={scientificName}
                        onChange={setScientificName}
                        suggestions={scientificSuggestions}
                        onPick={(s) => pickSpecies(s.detail ?? '', s.value)}
                        placeholder="Type name here"
                        italic
                      />
                    </div>
                    <div className={styles.row}>
                      <div className={styles.field} style={{ width: 214 }}>
                        <FieldLabel htmlFor={`${id}-date`}>Date observed</FieldLabel>
                        <DateField id={`${id}-date`} name="date" placeholder="00/00/00" />
                      </div>
                      {/* Time: digits only (the colon is added for you), then AM/PM (Figma 898:8537). */}
                      <div className={styles.timeRow}>
                        <div className={styles.field} style={{ width: 98 }}>
                          <FieldLabel htmlFor={`${id}-time`}>Time observed</FieldLabel>
                          <input
                            id={`${id}-time`}
                            name="time"
                            className={styles.input}
                            placeholder="00:00"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={5}
                            value={time}
                            onChange={(e) => setTime(formatTime(e.target.value))}
                          />
                        </div>
                        <div className={styles.ampm}>
                          <MenuSelect
                            id={`${id}-ampm`}
                            variant="short"
                            aria-label="AM or PM"
                            options={[
                              { value: 'AM', label: 'AM' },
                              { value: 'PM', label: 'PM' },
                            ]}
                            value={ampm}
                            onChange={(v) => setAmpm(v as 'AM' | 'PM')}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </fieldset>

                <div className={styles.conditions}>
                  <div className={styles.row}>
                    <TextField
                      id={`${id}-quantity`}
                      name="quantity"
                      label="Quantity"
                      icon={squaresIcon}
                      placeholder="#"
                      inputMode="numeric"
                      width={114}
                    />
                    {/* Temperature: numbers only, then °F/°C, like the time's AM/PM. */}
                    <div className={styles.timeRow}>
                      <div className={styles.field} style={{ width: 122 }}>
                        <FieldLabel htmlFor={`${id}-temperature`} icon={thermometerIcon}>
                          Temperature
                        </FieldLabel>
                        <input
                          id={`${id}-temperature`}
                          name="temperature"
                          className={styles.input}
                          placeholder="0°"
                          inputMode="numeric"
                          autoComplete="off"
                          value={temperature}
                          onChange={(e) => setTemperature(formatTemperature(e.target.value))}
                        />
                      </div>
                      <div className={styles.ampm}>
                        <MenuSelect
                          id={`${id}-unit`}
                          variant="short"
                          aria-label="Fahrenheit or Celsius"
                          options={[
                            { value: 'F', label: '°F' },
                            { value: 'C', label: '°C' },
                          ]}
                          value={unit}
                          onChange={(v) => setUnit(v as 'F' | 'C')}
                        />
                      </div>
                    </div>
                  </div>
                  <Dropdown
                    id={`${id}-habitat`}
                    label="Habitat type"
                    icon={plantIcon}
                    placeholder="Grassland, forests, etc."
                    options={HABITATS}
                    value={habitat}
                    onChange={setHabitat}
                  />
                  <Dropdown
                    id={`${id}-weather`}
                    label="Weather conditions"
                    icon={cloudIcon}
                    placeholder="Cloudy, sunny, etc."
                    options={WEATHER}
                    value={weather}
                    onChange={setWeather}
                  />
                </div>
              </div>

            </div>

            <div className={styles.right}>
              <p className={styles.sectionLabel}>
                <img src={cameraIcon} alt="" width={20} height={20} />
                Photo &amp; location
              </p>
              <div className={styles.rightGroups}>
                <div className={styles.media}>
                  <div className={styles.photoGroup}>
                    <div className={styles.dropArea}>
                      {photoUrl && <img className={styles.photoPreview} src={photoUrl} alt="Selected picture" />}
                      <label className={styles.pillButton}>
                        <input
                          className={styles.srOnly}
                          type="file"
                          accept="image/*"
                          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                        />
                        <img src={plusDark} alt="" width={20} height={20} />
                        {photo ? 'Replace picture' : 'Upload picture'}
                      </label>
                    </div>
                    <TextField
                      id={`${id}-caption`}
                      name="caption"
                      label="Add caption (optional)"
                      placeholder="Insert text here"
                      gap={6}
                    />
                  </div>

                  <div className={styles.locationGroup}>
                    <div className={`${styles.dropArea} ${styles.mapArea}`} data-located={place ? '' : undefined}>
                      <span className={styles.mapImage} aria-hidden="true">
                        {/* A known place slides the map to centre it, under a dot. */}
                        <img
                          src={mapImage}
                          alt=""
                          style={
                            place
                              ? {
                                  left: `${(0.5 - place.x * MAP_SCALE.w) * 100}%`,
                                  top: `${(0.5 - place.y * MAP_SCALE.h) * 100}%`,
                                }
                              : undefined
                          }
                        />
                      </span>
                      {place && (
                        <img className={styles.locationDot} src={mapMarker} alt="" width={45} height={45} />
                      )}
                      {addingLocation ? (
                        <>
                          <label className={styles.srOnly} htmlFor={`${id}-location`}>
                            Location
                          </label>
                          <SuggestInput
                            inputRef={locationRef}
                            id={`${id}-location`}
                            name="location"
                            className={styles.locationInput}
                            value={location}
                            onChange={setLocation}
                            suggestions={PLACE_SUGGESTIONS}
                            placeholder="City, State"
                          />
                        </>
                      ) : (
                        <button type="button" className={styles.pillButton} onClick={() => setAddingLocation(true)}>
                          <img src={plusDark} alt="" width={20} height={20} />
                          Add location
                        </button>
                      )}
                    </div>
                    <p className={styles.note}>*North America only</p>
                  </div>
                </div>

              </div>
            </div>

            {/* The two notes boxes share a row, so their tops line up. */}
            <div className={styles.notesLeft}>
              <TextArea id={`${id}-observations`} name="observations" label="Observations  (optional)" />
            </div>
            <div className={styles.notesRight}>
              <TextArea id={`${id}-behavior`} name="behavior" label="Behavior (optional)" />
            </div>
          </form>
        </div>
      </div>

      <button type="submit" form={formId} className={styles.submit}>
        Submit log
      </button>
    </>
  );
}

interface TextFieldProps {
  inputRef?: Ref<HTMLInputElement>;
  id: string;
  name: string;
  label: string;
  placeholder: string;
  icon?: string;
  width?: number;
  gap?: number;
  required?: boolean;
  inputMode?: 'numeric';
}

function FieldLabel({ htmlFor, icon, children }: { htmlFor: string; icon?: string; children: ReactNode }) {
  return (
    <label className={styles.label} htmlFor={htmlFor}>
      {icon && <img src={icon} alt="" width={20} height={20} />}
      {children}
    </label>
  );
}

function TextField({ inputRef, id, name, label, placeholder, icon, width, gap, required, inputMode }: TextFieldProps) {
  return (
    <div className={styles.field} style={{ width, gap }}>
      <FieldLabel htmlFor={id} icon={icon}>
        {label}
      </FieldLabel>
      <input
        ref={inputRef}
        id={id}
        name={name}
        className={styles.input}
        placeholder={placeholder}
        required={required}
        inputMode={inputMode}
        autoComplete="off"
      />
    </div>
  );
}

interface DropdownProps {
  id: string;
  label: string;
  icon: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

function Dropdown({ id, label, icon, placeholder, options, value, onChange }: DropdownProps) {
  return (
    <div className={styles.field} style={{ width: 247 }}>
      <FieldLabel htmlFor={id} icon={icon}>
        {label}
      </FieldLabel>
      <MenuSelect
        id={id}
        variant="field"
        options={options.map((o) => ({ value: o, label: o }))}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
      />
    </div>
  );
}

function TextArea({ id, name, label }: { id: string; name: string; label: string }) {
  return (
    <div className={styles.areaField}>
      <label className={styles.areaLabel} htmlFor={id}>
        {label}
      </label>
      <textarea id={id} name={name} className={styles.textarea} placeholder="Type your description here..." />
    </div>
  );
}
