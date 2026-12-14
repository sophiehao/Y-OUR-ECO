import { useEffect, useId, useRef, useState } from 'react';
import { saveMemory, saveReflection } from '../data/entries';
import { nowStamp, readPhoto } from '../data/entryStore';
import { MEMORY_PROMPT, REFLECTION_PROMPT } from '../components/nudges/Nudges';
import { CameraCapture } from './CameraCapture';
import styles from './Mobile.module.css';
import closeIcon from '../assets/icons/x-20-line.svg';
import cameraIcon from '../assets/icons/camera-16.svg';
import plusSmall from '../assets/icons/plus-12.svg';

/** The visitor chips, in the phone frame's order (Figma 1051:10150). */
const VISITORS = ['American Robin', 'Blue Jay', 'Cabbage White', 'Monarch Butterfly', 'Pennsylvania Firefly'];

interface PromptSheetProps {
  kind: 'memory' | 'reflection';
  onClose: () => void;
  /** After Submit: the sheet closes and Home says it was added. */
  onSaved: () => void;
}

/**
 * Today's memory or reflection on mobile (Figma 1051:9947, 1051:10044): a glass card
 * over Home. "Add photo" opens the camera; "Submit" saves it like the desktop cards.
 */
export function PromptSheet({ kind, onClose, onSaved }: PromptSheetProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [visitors, setVisitors] = useState(VISITORS);
  const [photo, setPhoto] = useState<string | null>(null);
  const [camera, setCamera] = useState(false);
  const isMemory = kind === 'memory';
  const ready = isMemory ? text.trim() !== '' || photo !== null : true;

  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = () => {
    const stamp = nowStamp();
    if (isMemory) {
      saveMemory({
        id: `added-memory-${Date.now()}`,
        prompt: MEMORY_PROMPT,
        ...stamp,
        body: text.trim(),
        ...(photo ? { photo } : {}),
      });
    } else {
      saveReflection({
        id: `added-reflection-${Date.now()}`,
        prompt: REFLECTION_PROMPT,
        ...stamp,
        body: `New visitors: ${visitors.join(', ')}.`,
        ...(photo ? { photo } : {}),
      });
    }
    onSaved();
  };

  return (
    <>
      <div className={styles.sheetBackdrop} onClick={onClose} />
      <div
        ref={cardRef}
        tabIndex={-1}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button type="button" className={styles.sheetClose} onClick={onClose} aria-label="Close">
          <img src={closeIcon} alt="" width={20} height={20} />
        </button>
        <div className={styles.sheetBody}>
          <div className={styles.sheetTop}>
            <span className={styles.sheetTag}>{isMemory ? 'Memory' : 'Reflection'}</span>
            <h2 id={titleId} className={styles.sheetTitle}>
              {isMemory ? MEMORY_PROMPT : REFLECTION_PROMPT}
            </h2>
          </div>

          <div className={styles.sheetFields} data-kind={kind}>
            {isMemory ? (
              <textarea
                className={styles.sheetAnswer}
                placeholder="Write your answer..."
                aria-label="Your answer"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            ) : (
              <Visitors visitors={visitors} onAdd={(v) => setVisitors((all) => [...all, v])} />
            )}
            <div className={styles.sheetActions}>
              <button type="button" className={styles.addPhoto} onClick={() => setCamera(true)}>
                {photo ? (
                  <img className={styles.addPhotoThumb} src={photo} alt="Your photo" width={16} height={16} />
                ) : (
                  <img src={cameraIcon} alt="" width={16} height={16} />
                )}
                {photo ? 'Change photo' : 'Add photo'}
              </button>
              <button type="button" className={styles.sheetSubmit} onClick={submit} disabled={!ready}>
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>

      {camera && (
        <CameraCapture
          onClose={() => setCamera(false)}
          onPhoto={(file) => {
            setCamera(false);
            readPhoto(file).then(setPhoto);
          }}
        />
      )}
    </>
  );
}

/** Visitor chips, plus "Add" that turns into a text field. */
function Visitors({ visitors, onAdd }: { visitors: string[]; onAdd: (v: string) => void }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const commit = () => {
    const v = draft.trim();
    if (v) onAdd(v);
    setDraft('');
    setAdding(false);
  };
  return (
    <ul className={styles.chips} aria-label="Visitors">
      {visitors.map((v) => (
        <li key={v} className={styles.chip}>
          {v}
        </li>
      ))}
      <li>
        {adding ? (
          <input
            className={`${styles.addChip} ${styles.addChipInput}`}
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
            <img src={plusSmall} alt="" width={12} height={12} />
            Add
          </button>
        )}
      </li>
    </ul>
  );
}
