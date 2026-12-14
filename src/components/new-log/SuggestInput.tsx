import { useId, useState, type KeyboardEvent, type Ref } from 'react';
import menu from './MenuSelect.module.css';
import styles from './SuggestInput.module.css';

export interface Suggestion {
  value: string;
  /** A second, quieter line of text (a scientific or common name). */
  detail?: string;
  /** Small grey folder icon before the text. */
  icon?: { src: string; width: number; height: number };
}

interface SuggestInputProps {
  inputRef?: Ref<HTMLInputElement>;
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  /** Everything that could be suggested; filtered here as you type. */
  suggestions: Suggestion[];
  /** A suggestion was chosen (after `onChange` with its value). */
  onPick?: (s: Suggestion) => void;
  placeholder: string;
  required?: boolean;
  className?: string;
  /** Italic suggestions (scientific names). */
  italic?: boolean;
}

/** How many suggestions show at once. */
const MAX = 6;

/**
 * A text box that suggests matches as you type, in the same paper panel as the
 * folder menu (Figma 728:3914). Arrow keys move, Enter or a click picks, Escape
 * closes the list. Anything can still be typed: suggestions only help.
 */
export function SuggestInput({
  inputRef, id, name, value, onChange, suggestions, onPick, placeholder, required, className, italic,
}: SuggestInputProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const q = value.trim().toLowerCase();
  const matches = q
    ? suggestions
        .filter((s) => s.value.toLowerCase().includes(q) || s.detail?.toLowerCase().includes(q))
        // Names that start with what you typed come first.
        .sort((a, b) => +!a.value.toLowerCase().startsWith(q) - +!b.value.toLowerCase().startsWith(q))
        .filter((s) => s.value.toLowerCase() !== q)
        .slice(0, MAX)
    : [];
  const showing = open && matches.length > 0;

  const pick = (s: Suggestion) => {
    onChange(s.value);
    onPick?.(s);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showing) {
      if (e.key === 'ArrowDown' && matches.length) {
        setOpen(true);
        setActive(0);
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'ArrowDown') setActive((a) => Math.min(matches.length - 1, a + 1));
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
    else if (e.key === 'Enter') pick(matches[Math.min(active, matches.length - 1)]);
    else if (e.key === 'Escape') {
      e.stopPropagation(); // close the list, not the whole form
      setOpen(false);
    } else return;
    e.preventDefault();
  };

  return (
    <div className={`${styles.root} ${className ?? ''}`}>
      <input
        ref={inputRef}
        id={id}
        name={name}
        className={styles.input}
        value={value}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showing}
        aria-controls={showing ? listId : undefined}
        aria-activedescendant={showing ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKey}
      />
      {showing && (
        <ul id={listId} className={`${menu.menu} ${styles.list}`} role="listbox">
          {matches.map((s, i) => (
            <li
              key={s.value}
              id={`${listId}-${i}`}
              className={`${menu.option} ${styles.option}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active || undefined}
              onPointerEnter={() => setActive(i)}
              // Keep focus in the box so the click isn't lost to blur.
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
            >
              {s.icon && (
                <span className={menu.iconBox} aria-hidden="true">
                  <img src={s.icon.src} alt="" width={s.icon.width} height={s.icon.height} />
                </span>
              )}
              <span className={styles.text}>
                <span data-italic={italic || undefined}>{s.value}</span>
                {s.detail && (
                  <span className={styles.detail} data-italic={!italic || undefined}>
                    {s.detail}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
