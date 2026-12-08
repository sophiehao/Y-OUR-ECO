import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DESIGN_HEIGHT, MIN_STAGE_WIDTH } from '../binder/layout';
import styles from './Stage.module.css';

interface StageSize {
  /** Stage size in design pixels (the units every layout value uses). */
  width: number;
  height: number;
}

const StageContext = createContext<StageSize>({ width: 1728, height: DESIGN_HEIGHT });

/** The stage's current size in design pixels. */
export const useStageSize = () => useContext(StageContext);

/**
 * Scales the Figma design (1728 x 1117) to the window.
 *
 * The scale follows the window's height, so the folders always fill the same
 * share of the screen and run off its bottom edge, as in the design. Only
 * when the window is narrower than MIN_STAGE_WIDTH design pixels does the width
 * take over, and the extra height then goes above the stack (see Binder).
 * The stage itself grows or shrinks sideways to match the window's shape.
 */
export function Stage({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const scale = Math.min(viewport.height / DESIGN_HEIGHT, viewport.width / MIN_STAGE_WIDTH);
  const size = { width: viewport.width / scale, height: viewport.height / scale };

  return (
    <StageContext.Provider value={size}>
      <div className={styles.viewport}>
        <div
          className={styles.stage}
          style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </StageContext.Provider>
  );
}
