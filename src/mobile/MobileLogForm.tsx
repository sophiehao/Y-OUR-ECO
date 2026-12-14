import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { CATEGORIES, type IconSpec } from '../data/categories';
import type { CategoryId } from '../data/logs';
import { Icon } from '../components/Icon';
import { MenuSelect } from '../components/new-log/MenuSelect';
import { SuggestInput, type Suggestion } from '../components/new-log/SuggestInput';
import { DateField } from '../components/new-log/DateField';
import {
  FOLDER_ICON,
  FOLDER_OPTIONS,
  HABITATS,
  MAP_SCALE,
  PLACE_SUGGESTIONS,
  WEATHER,
  formatTemperature,
  formatTime,
  type FolderChoice,
  type NewLogDraft,
} from '../components/new-log/NewLogForm';
import { SPECIES_GUIDE } from '../data/speciesGuide';
import { findPlace } from '../data/places';
import { saveNewLog } from '../data/newLog';
import { CameraCapture } from './CameraCapture';
import form from '../components/new-log/NewLogForm.module.css';
import styles from './Mobile.module.css';

import closeIcon from '../assets/icons/x-20-line.svg';
import magnifyingGlass from '../assets/icons/magnifying-glass.svg';
import cameraIcon from '../assets/icons/camera-20.svg';
import plusDark from '../assets/icons/plus-dark.svg';
import squaresIcon from '../assets/icons/squares-four.svg';
import thermometerIcon from '../assets/icons/thermometer.svg';
import plantIcon from '../assets/icons/plant.svg';
import cloudIcon from '../assets/icons/cloud.svg';
import badgeFireflies from '../assets/icons/badge-fireflies-mobile.svg';
import mapImage from '../assets/ui/map.png';
import mapMarker from '../assets/ui/map-pin-marker.svg';

/** The black badge draws the firefly at 12 × 31 on mobile (Figma 1049:9157). */
const BADGE_ICONS: Partial<Record<CategoryId, IconSpec>> = {
  fireflies: { src: badgeFireflies, width: 12, height: 31 },
};

interface MobileLogFormProps {
  onSaved: () => void;
  onClose: () => void;
}

/**
 * "Log new sighting" on mobile (Figma 1049:9039, with a photo 1051:9798). The same
 * fields, suggestions, calendar and menus as the desktop form, in one column;
 * "Take picture" opens the camera.
 */
export function MobileLogForm({ onSaved, onClose }: MobileLogFormProps) {
  const id = useId();
  const [category, setCategory] = useState<FolderChoice>('fireflies');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [camera, setCamera] = useState(false);
  const [commonName, setCommonName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [addingLocation, setAddingLocation] = useState(false);
  const [location, setLocation] = useState('');
  const [time, setTime] = useState('');
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');
  const [temperature, setTemperature] = useState('');
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const [habitat, setHabitat] = useState('');
  const [weather, setWeather] = useState('');
  const [saving, setSaving] = useState(false);
  const locationRef = useRef<HTMLInputElement>(null);
  const place = findPlace(location);

  const current = CATEGORIES.find((c) => c.id === category);
  const badgeIcon = category === 'custom' ? null : (BADGE_ICONS[category] ?? current?.tabIcon ?? null);

  useEffect(() => {
    if (!photo) return setPhotoUrl(null);
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (addingLocation) locationRef.current?.focus();
  }, [addingLocation]);

  // The current folder's species come first; picking one name fills in the other.
  const guide = [...SPECIES_GUIDE].sort((a, b) => +(a.category !== category) - +(b.category !== category));
  const commonSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.common, detail: g.scientific, icon: FOLDER_ICON.get(g.category),
  }));
  const scientificSuggestions: Suggestion[] = guide.map((g) => ({
    value: g.scientific, detail: g.common, icon: FOLDER_ICON.get(g.category),
  }));
  const pickSpecies = (common: string, scientific: string) => {
    setCommonName((c) => c || common);
    setScientificName((v) => v || scientific);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    const draft: NewLogDraft = {
      category,
      commonName: commonName.trim(),
      scientificName: scientificName.trim(),
      date: text('date'),
      time: time ? `${time} ${ampm}` : '',
      quantity: text('quantity'),
      temperature: temperature && temperature !== '-' ? `${temperature}°${unit}` : '',
      habitat,
      weather,
      observations: text('observations'),
      photo,
      caption: text('caption'),
      location: location.trim(),
      behavior: text('behavior'),
    };
    setSaving(true);
    await saveNewLog(draft);
    onSaved();
  };

  return (
    <>
      <form className={styles.logForm} onSubmit={submit} aria-labelledby={`${id}-title`}>
        <h1 id={`${id}-title`} className={form.srOnly}>
          Log new sighting
        </h1>

        <div className={styles.logHeader}>
          <div className={styles.logBadge} aria-hidden="true">
            {badgeIcon ? <Icon spec={badgeIcon} /> : <span className={styles.logBadgeSwatch} />}
          </div>
          <div className={styles.logFolder}>
            <label className={form.srOnly} htmlFor={`${id}-category`}>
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
          <button type="button" className={styles.logClose} onClick={onClose} aria-label="Close">
            <img src={closeIcon} alt="" width={20} height={20} />
          </button>
        </div>

        <div className={styles.logPhotoGroup}>
          <div className={styles.photoBox}>
            {photoUrl ? (
              <>
                <img className={styles.photoBoxImage} src={photoUrl} alt="Your picture" />
                <button type="button" className={`${styles.editTag} ${styles.photoEdit}`} onClick={() => setCamera(true)}>
                  Edit
                </button>
              </>
            ) : (
              <button type="button" className={styles.pillButton} onClick={() => setCamera(true)}>
                <img src={cameraIcon} alt="" width={20} height={20} />
                Take picture
              </button>
            )}
          </div>
          <div className={form.field} style={{ gap: 6 }}>
            <label className={form.label} htmlFor={`${id}-caption`}>
              Add caption (optional)
            </label>
            <input id={`${id}-caption`} name="caption" className={form.input} placeholder="Insert text here" autoComplete="off" />
          </div>

          {addingLocation ? (
            <div className={styles.locationGroup}>
              <div className={styles.mapBox} data-located={place ? '' : undefined} aria-hidden="true">
                <span className={styles.mapImage}>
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
                {place && <img className={styles.mapDot} src={mapMarker} alt="" width={45} height={45} />}
              </div>
              <label className={form.srOnly} htmlFor={`${id}-location`}>
                Location
              </label>
              <SuggestInput
                inputRef={locationRef}
                id={`${id}-location`}
                name="location"
                value={location}
                onChange={setLocation}
                suggestions={PLACE_SUGGESTIONS}
                placeholder="City, State"
              />
              <p className={form.note}>*North America only</p>
            </div>
          ) : (
            <button type="button" className={`${styles.pillButton} ${styles.fullWidth}`} onClick={() => setAddingLocation(true)}>
              <img src={plusDark} alt="" width={20} height={20} />
              Add location
            </button>
          )}
        </div>

        <fieldset className={styles.logIdentification}>
          <legend className={form.sectionLabel}>
            <img src={magnifyingGlass} alt="" width={16} height={16} />
            Identification
          </legend>
          <div className={form.idBox}>
            <div className={form.field}>
              <label className={form.label} htmlFor={`${id}-common`}>
                Common name
              </label>
              <SuggestInput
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
            <div className={form.field}>
              <label className={form.label} htmlFor={`${id}-scientific`}>
                Scientific name
              </label>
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
            <div className={form.field} style={{ width: 214 }}>
              <label className={form.label} htmlFor={`${id}-date`}>
                Date observed
              </label>
              <DateField id={`${id}-date`} name="date" placeholder="00/00/00" />
            </div>
            <div className={form.timeRow}>
              <div className={form.field} style={{ width: 98 }}>
                <label className={form.label} htmlFor={`${id}-time`}>
                  Time observed
                </label>
                <input
                  id={`${id}-time`}
                  name="time"
                  className={form.input}
                  placeholder="00:00"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={5}
                  value={time}
                  onChange={(e) => setTime(formatTime(e.target.value))}
                />
              </div>
              <div className={form.ampm}>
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
        </fieldset>

        <div className={styles.logConditions}>
          <div className={styles.logRow}>
            <div className={form.field} style={{ width: 114 }}>
              <label className={form.label} htmlFor={`${id}-quantity`}>
                <img src={squaresIcon} alt="" width={20} height={20} />
                Quantity
              </label>
              <input id={`${id}-quantity`} name="quantity" className={form.input} placeholder="#" inputMode="numeric" autoComplete="off" />
            </div>
            <div className={form.timeRow}>
              <div className={form.field} style={{ width: 106 }}>
                <label className={form.label} htmlFor={`${id}-temperature`}>
                  <img src={thermometerIcon} alt="" width={20} height={20} />
                  Temperature
                </label>
                <input
                  id={`${id}-temperature`}
                  name="temperature"
                  className={form.input}
                  placeholder="0°"
                  inputMode="numeric"
                  autoComplete="off"
                  value={temperature}
                  onChange={(e) => setTemperature(formatTemperature(e.target.value))}
                />
              </div>
              <div className={form.ampm}>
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
          {(
            [
              [`${id}-habitat`, 'Habitat type', plantIcon, 'Grassland, forests, etc.', HABITATS, habitat, setHabitat],
              [`${id}-weather`, 'Weather conditions', cloudIcon, 'Cloudy, sunny, etc.', WEATHER, weather, setWeather],
            ] as const
          ).map(([fieldId, label, icon, placeholder, options, value, onChange]) => (
            <div key={fieldId} className={form.field} style={{ width: 247 }}>
              <label className={form.label} htmlFor={fieldId}>
                <img src={icon} alt="" width={20} height={20} />
                {label}
              </label>
              <MenuSelect
                id={fieldId}
                variant="field"
                options={options.map((o) => ({ value: o, label: o }))}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
              />
            </div>
          ))}
        </div>

        <div className={styles.logNotes}>
          <div className={styles.logArea} style={{ height: 140 }}>
            <label className={form.areaLabel} htmlFor={`${id}-observations`}>
              Observations (optional)
            </label>
            <textarea id={`${id}-observations`} name="observations" className={form.textarea} placeholder="Type your description here..." />
          </div>
          <div className={styles.logArea} style={{ height: 167 }}>
            <label className={form.areaLabel} htmlFor={`${id}-behavior`}>
              Behavior (optional)
            </label>
            <textarea id={`${id}-behavior`} name="behavior" className={form.textarea} placeholder="Type your description here..." />
          </div>
        </div>

        {/* Submit / Cancel float at the bottom of the screen while the form scrolls. */}
        <div className={styles.logActions}>
          <button type="submit" className={styles.darkButton} disabled={saving}>
            Submit
          </button>
          <button type="button" className={styles.outlineButton} onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>

      {camera && (
        <CameraCapture
          onClose={() => setCamera(false)}
          onPhoto={(file) => {
            setPhoto(file);
            setCamera(false);
          }}
        />
      )}
    </>
  );
}
