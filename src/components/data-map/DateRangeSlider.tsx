import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { END_DAY, START_DAY, dateToDay, dayToDate } from '../../data/sightings';
import styles from './DateRangeSlider.module.css';

const SPAN = END_DAY - START_DAY;
const WIDTH = 775; // track width in the design
const YEARS = [2023, 2024, 2025, 2026];

const formatDay = (day: number) =>
  dayToDate(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const xOf = (day: number) => ((day - START_DAY) / SPAN) * WIDTH;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Handle = 'from' | 'to';

interface DateRangeSliderProps {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
}

/** The two-handle date slider along the top of the Data map (Figma 728:4065). */
export function DateRangeSlider({ from, to, onChange }: DateRangeSliderProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<Handle | null>(null);

  const dayAt = (clientX: number) => {
    const r = rail.current!.getBoundingClientRect();
    return Math.round(START_DAY + clamp((clientX - r.left) / r.width, 0, 1) * SPAN);
  };
  // The handles never cross: each one stops at the other.
  const move = (which: Handle, day: number) => {
    day = clamp(day, START_DAY, END_DAY);
    if (which === 'from') onChange(Math.min(day, to), to);
    else onChange(from, Math.max(day, from));
  };

  // Press a handle to drag it, or anywhere on the line to bring the nearer handle there.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const day = dayAt(e.clientX);
    const handle = (e.target as HTMLElement).dataset.handle as Handle | undefined;
    const which = handle ?? (Math.abs(day - from) < Math.abs(day - to) || day < from ? 'from' : 'to');
    if (!handle) move(which, day);
    setDragging(which);
    rail.current!.setPointerCapture(e.pointerId);
    (rail.current!.querySelector(`[data-handle="${which}"]`) as HTMLElement | null)?.focus();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) move(dragging, dayAt(e.clientX));
  };
  const endDrag = () => setDragging(null);

  const onKeyDown = (which: Handle) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const value = which === 'from' ? from : to;
    const step = { ArrowLeft: -7, ArrowDown: -7, ArrowRight: 7, ArrowUp: 7, PageDown: -30, PageUp: 30 }[e.key];
    if (step) move(which, value + step);
    else if (e.key === 'Home') move(which, START_DAY);
    else if (e.key === 'End') move(which, END_DAY);
    else return;
    e.preventDefault();
  };

  const fromX = xOf(from);
  const toX = xOf(to);
  // Keep the two date tags from overlapping when the handles are close together.
  const tagWidth = (day: number) => 26 + formatDay(day).length * 7.4;
  const overlap = (tagWidth(from) + tagWidth(to)) / 2 + 8 - (toX - fromX);
  const nudge = overlap > 0 ? overlap / 2 : 0;

  const handle = (which: Handle, day: number, x: number) => (
    <button
      type="button"
      role="slider"
      className={styles.handle}
      data-handle={which}
      data-dragging={dragging === which || undefined}
      style={{ left: x }}
      aria-label={which === 'from' ? 'Start date' : 'End date'}
      aria-valuemin={START_DAY}
      aria-valuemax={END_DAY}
      aria-valuenow={day}
      aria-valuetext={formatDay(day)}
      onKeyDown={onKeyDown(which)}
    />
  );

  return (
    <div className={styles.slider} role="group" aria-label="Dates shown on the map">
      <output className={styles.tag} style={{ left: fromX - nudge }} data-active={dragging === 'from' || undefined}>
        {formatDay(from)}
      </output>
      <output className={styles.tag} style={{ left: toX + nudge }} data-active={dragging === 'to' || undefined}>
        {formatDay(to)}
      </output>

      <div
        ref={rail}
        className={styles.rail}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className={styles.track} aria-hidden="true" />
        <span className={styles.range} style={{ left: fromX, width: toX - fromX }} aria-hidden="true" />
        {handle('from', from, fromX)}
        {handle('to', to, toX)}
      </div>

      <div className={styles.years} aria-hidden="true">
        {YEARS.map((y) => (
          <span key={y} style={{ left: xOf(dateToDay(y, 1, 1)) }}>
            {y}
          </span>
        ))}
      </div>
    </div>
  );
}
