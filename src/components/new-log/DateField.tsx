import { useEffect, useRef, useState, type Ref } from 'react';
import caretIcon from '../../assets/icons/caret-right-medium-16.svg';
import styles from './DateField.module.css';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "12/13/26" for a date. */
function format(d: Date) {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(d.getMonth() + 1)}/${two(d.getDate())}/${two(d.getFullYear() % 100)}`;
}

/** A typed "mm/dd/yy" (or yyyy) back to a date, if it's a real one. */
function parse(text: string): Date | null {
  const m = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (!m) return null;
  const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const d = new Date(year, Number(m[1]) - 1, Number(m[2]));
  return d.getMonth() === Number(m[1]) - 1 ? d : null;
}

interface DateFieldProps {
  inputRef?: Ref<HTMLInputElement>;
  id: string;
  name: string;
  placeholder: string;
  /** Starting text, e.g. when editing a saved log. */
  defaultValue?: string;
}

/**
 * "Date observed": type a date, or pick one from the calendar that opens under
 * the box (Figma 1026:6213). The chosen day has a grey block; today has a dot.
 */
export function DateField({ inputRef, id, name, placeholder, defaultValue = '' }: DateFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const today = new Date();
  const selected = parse(value);
  // The month on show: the chosen date's, or this month.
  const [shown, setShown] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const openCalendar = () => {
    if (open) return;
    const base = selected ?? today;
    setShown(new Date(base.getFullYear(), base.getMonth(), 1));
    setOpen(true);
  };
  const step = (months: number) => setShown((s) => new Date(s.getFullYear(), s.getMonth() + months, 1));
  const pick = (d: Date) => {
    setValue(format(d));
    setOpen(false);
  };

  // Six weeks from the Sunday on or before the 1st, so every month fits.
  const start = new Date(shown.getFullYear(), shown.getMonth(), 1 - shown.getDay());
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  // Drop a last week that's all next month.
  const weeks = days[35].getMonth() !== shown.getMonth() ? days.slice(0, 35) : days;

  return (
    <div ref={rootRef} className={styles.root}>
      <input
        ref={inputRef}
        id={id}
        name={name}
        className={styles.input}
        value={value}
        placeholder={placeholder}
        inputMode="numeric"
        autoComplete="off"
        aria-haspopup="dialog"
        aria-expanded={open}
        onChange={(e) => setValue(e.target.value)}
        onFocus={openCalendar}
        onClick={openCalendar}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation(); // close the calendar, not the whole form
            setOpen(false);
          }
          if (e.key === 'ArrowDown') openCalendar();
        }}
      />

      {open && (
        <div
          className={styles.calendar}
          role="dialog"
          aria-label="Choose a date"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setOpen(false);
            }
          }}
        >
          <div className={styles.head}>
            <button type="button" className={styles.step} onClick={() => step(-1)} aria-label="Previous month">
              <img className={styles.flip} src={caretIcon} alt="" width={16} height={16} />
            </button>
            <p className={styles.month} aria-live="polite">
              {MONTHS[shown.getMonth()]} {shown.getFullYear()}
            </p>
            <button type="button" className={styles.step} onClick={() => step(1)} aria-label="Next month">
              <img src={caretIcon} alt="" width={16} height={16} />
            </button>
          </div>

          <div className={styles.grid} role="grid">
            {WEEKDAYS.map((w, i) => (
              <span key={i} className={styles.weekday} aria-hidden="true">
                {w}
              </span>
            ))}
            {weeks.map((d) => {
              const outside = d.getMonth() !== shown.getMonth();
              const isToday = sameDay(d, today);
              const isSelected = !!selected && sameDay(d, selected);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  className={styles.day}
                  data-outside={outside || undefined}
                  data-today={isToday || undefined}
                  aria-pressed={isSelected}
                  aria-label={`${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}${isToday ? ' (today)' : ''}`}
                  onClick={() => pick(d)}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
