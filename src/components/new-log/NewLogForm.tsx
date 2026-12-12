import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode, Ref } from 'react';
import { CATEGORIES, type IconSpec } from '../../data/categories';
import type { CategoryId } from '../../data/logs';
import { Icon } from '../Icon';
import { MenuSelect, type MenuOption } from './MenuSelect';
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
import menuFireflies from '../../assets/icons/menu-fireflies.svg';
import menuBees from '../../assets/icons/menu-bees.svg';
import menuButterflies from '../../assets/icons/menu-butterflies.svg';
import menuMoths from '../../assets/icons/menu-moths.svg';
import menuCrickets from '../../assets/icons/menu-crickets.svg';
import menuBirds from '../../assets/icons/menu-birds.svg';
import menuFrogs from '../../assets/icons/menu-frogs.svg';
import menuFlowers from '../../assets/icons/menu-flowers.svg';
import menuMoss from '../../assets/icons/menu-moss.svg';
import mapImage from '../../assets/ui/map.png';
import lineLeft from '../../assets/ui/new-log-line-left.svg';
import lineTitle from '../../assets/ui/new-log-line-title.svg';

/** The header badge draws the firefly larger than its folder tab does. */
const BADGE_ICONS: Partial<Record<CategoryId, IconSpec>> = {
  fireflies: { src: formFireflies, width: 14, height: 36 },
};

/** The folder menu, in the Figma menu's order, with its small grey icons. */
const FOLDER_ICONS: [CategoryId, string, number, number][] = [
  ['fireflies', menuFireflies, 10, 25],
  ['bees', menuBees, 17, 24],
  ['butterflies', menuButterflies, 20, 15],
  ['moths', menuMoths, 20, 14],
  ['crickets', menuCrickets, 14, 20],
  ['birds', menuBirds, 20, 15],
  ['frogs', menuFrogs, 20, 16],
  ['flowers', menuFlowers, 20, 19],
  ['moss', menuMoss, 14, 19],
];
const FOLDER_OPTIONS: MenuOption[] = [
  ...FOLDER_ICONS.map(([cid, src, width, height]) => ({
    value: cid,
    label: CATEGORIES.find((c) => c.id === cid)?.label ?? cid,
    icon: { src, width, height },
  })),
  { value: 'custom', label: 'Custom (other)', swatch: true },
];
/** "Custom (other)": a sighting that fits none of the nine folders. */
export type FolderChoice = CategoryId | 'custom';

const HABITATS = ['Grassland', 'Forest', 'Wetland', 'Shoreline', 'Desert', 'Mountain', 'Urban', 'Garden'];
const WEATHER = ['Sunny', 'Partly cloudy', 'Cloudy', 'Rainy', 'Foggy', 'Windy', 'Snowy'];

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    onSubmit({
      category,
      commonName: text('commonName'),
      scientificName: text('scientificName'),
      date: text('date'),
      time: text('time'),
      quantity: text('quantity'),
      temperature: text('temperature'),
      habitat,
      weather,
      observations: text('observations'),
      photo,
      caption: text('caption'),
      location: text('location'),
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
                    <TextField
                      inputRef={firstFieldRef}
                      id={`${id}-common`}
                      name="commonName"
                      label="Common name"
                      placeholder="Type name here"
                      required
                    />
                    <TextField
                      id={`${id}-scientific`}
                      name="scientificName"
                      label="Scientific name"
                      placeholder="Type name here"
                    />
                    <div className={styles.row}>
                      <TextField
                        id={`${id}-date`}
                        name="date"
                        label="Date observed"
                        placeholder="00/00/00"
                        inputMode="numeric"
                        width={214}
                      />
                      <TextField
                        id={`${id}-time`}
                        name="time"
                        label="Time observed"
                        placeholder="00:00"
                        inputMode="numeric"
                        width={214}
                      />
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
                    <TextField
                      id={`${id}-temperature`}
                      name="temperature"
                      label="Temperature (F/C)"
                      icon={thermometerIcon}
                      placeholder="0°"
                      width={206}
                    />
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
                      placeholder="Month/day/year"
                      gap={6}
                    />
                  </div>

                  <div className={styles.locationGroup}>
                    <div className={`${styles.dropArea} ${styles.mapArea}`}>
                      <span className={styles.mapImage} aria-hidden="true">
                        <img src={mapImage} alt="" />
                      </span>
                      {addingLocation ? (
                        <>
                          <label className={styles.srOnly} htmlFor={`${id}-location`}>
                            Location
                          </label>
                          <input
                            ref={locationRef}
                            id={`${id}-location`}
                            name="location"
                            className={`${styles.input} ${styles.locationInput}`}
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
