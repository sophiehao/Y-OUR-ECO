import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import caretDown from '../../assets/icons/caret-down.svg';
import styles from './MenuSelect.module.css';

export interface MenuOption {
  value: string;
  label: string;
  /** Small grey icon before the label (folder menu). */
  icon?: { src: string; width: number; height: number };
  /** A plain grey square instead of an icon ("Custom (other)"). */
  swatch?: boolean;
}

interface MenuSelectProps {
  /** The id of the closed button, for a <label htmlFor>. */
  id: string;
  options: MenuOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** "folder": the header's folder picker. "field": a form field (Habitat, Weather).
   *  "short": a small field picker (AM/PM). "chip": a grey tag in a sentence (Support's profile). */
  variant: 'folder' | 'field' | 'short' | 'chip';
  'aria-label'?: string;
}

/**
 * A dropdown styled as the Figma folder menu (New sightings 728:3914): a paper panel
 * that opens over the button with the current choice highlighted on top, then the
 * other options, divided by fine lines. Arrow keys move, Enter picks, Escape closes.
 */
export function MenuSelect({ id, options, value, onChange, placeholder, variant, ...rest }: MenuSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  // The chosen option sits on top (or the placeholder, while nothing is chosen),
  // the rest follow in order.
  const placeholderRow: MenuOption = { value: '', label: placeholder ?? '' };
  const ordered = current ? [current, ...options.filter((o) => o !== current)] : [placeholderRow, ...options];
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    setActive(0);
    listRef.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };
  const pick = (o: MenuOption) => {
    if (o !== placeholderRow) onChange(o.value);
    close();
  };

  const onListKey = (e: KeyboardEvent) => {
    const n = ordered.length;
    if (e.key === 'ArrowDown') setActive((a) => Math.min(n - 1, a + 1));
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Enter' || e.key === ' ') pick(ordered[active]);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.stopPropagation(); // close the menu, not the whole form
      close();
      return;
    } else return;
    e.preventDefault();
  };

  const row = (o: MenuOption | undefined, text: string) => (
    <>
      {variant === 'folder' && (
        <span className={styles.iconBox} aria-hidden="true">
          {o?.swatch ? (
            <span className={styles.swatch} />
          ) : o?.icon ? (
            <img src={o.icon.src} alt="" width={o.icon.width} height={o.icon.height} />
          ) : null}
        </span>
      )}
      <span className={styles.label} data-placeholder={!o || undefined}>
        {text}
      </span>
    </>
  );

  return (
    <div ref={rootRef} className={styles.root} data-variant={variant} data-open={open || undefined}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        className={styles.button}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={rest['aria-label']}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {row(current, current?.label ?? placeholder ?? '')}
        <img className={styles.caret} src={caretDown} alt="" width={16} height={16} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          className={styles.menu}
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKey}
        >
          {ordered.map((o, i) => (
            <li
              key={o.value || 'placeholder'}
              id={`${listId}-${i}`}
              className={styles.option}
              role="option"
              aria-selected={o === current}
              data-active={i === active || undefined}
              data-top={i === 0 || undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(o)}
            >
              {row(o === placeholderRow ? undefined : o, o.label)}
              {i === 0 && <img className={styles.caretOpen} src={caretDown} alt="" width={16} height={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
