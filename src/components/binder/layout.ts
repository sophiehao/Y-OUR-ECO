import { CATEGORIES } from '../../data/categories';

/** Size of the Figma frame everything is positioned against. */
export const DESIGN_WIDTH = 1728;
export const DESIGN_HEIGHT = 1117;
/**
 * Narrowest the stage gets, in design pixels. Below this the whole page scales
 * down instead, so an open folder's pages and every tab behind it still fit.
 */
export const MIN_STAGE_WIDTH = 1150;
/** Top edge of the folder stack in the design. */
export const STACK_TOP = 272;
/** How far the folders run past the bottom of the screen, at the least. */
const MIN_BLEED = 20;
const FOLDER_HEIGHT = 1179;
/** How far a hovered page rises (Log home interaction 2). */
export const PAGE_LIFT = 100;

export const FOLDER_BODY_WIDTH = 794;
export const FOLDER_TAB_WIDTH = 26;
export const FOLDER_TAB_HEIGHT = 280;
export const PAGE_WIDTH = 821;
export const PAGE_HEIGHT = 989;

/** Where the open folder sits once the stack fans out (Log home interaction 1). */
const OPEN_FOLDER_X = 71;
/** Front page of the open folder; the back page peeks out 29px to its right. */
const OPEN_PAGE_X = 420;
const OPEN_BACK_PAGE_OFFSET = 29;
/** Spacing of the folders that slide out to the left. */
const LEFT_SPACING = 90;
/** First folder behind the open one, and the furthest right any folder may go. */
const RIGHT_START_X = 499;
const RIGHT_MARGIN = 30;
const FOLDER_WIDTH = 820;
const RIGHT_MAX_SPACING = 90;
/** Tighter than this and the tabs behind the open folder are hard to hover. */
const RIGHT_MIN_SPACING = 42;

export interface CategoryLayout {
  folderX: number;
  /** [front page x, back page x] */
  pagesX: [number, number];
}

/**
 * Top edge of the stack on a stage `height` design pixels tall. Normally where
 * the design has it; on a tall, narrow window the stack moves down so the
 * folders still run off the bottom of the screen instead of floating.
 */
export function stackTop(height: number) {
  return Math.max(STACK_TOP, height - FOLDER_HEIGHT + MIN_BLEED);
}

/**
 * Positions for every folder and its pages on a stage `width` design pixels wide.
 * `open` is the index of the folder whose pages are showing, or null when the
 * stack is collapsed.
 */
export function layoutFor(open: number | null, width: number = DESIGN_WIDTH): CategoryLayout[] {
  // Wider than the design: centre the design's composition.
  const centre = Math.max(0, (width - DESIGN_WIDTH) / 2);

  if (open === null) {
    // The collapsed stack is centred in the design, so keep it centred.
    const shift = (width - DESIGN_WIDTH) / 2;
    return CATEGORIES.map((c) => ({
      folderX: c.collapsedX + shift,
      pagesX: [c.collapsedPagesX[0] + shift, c.collapsedPagesX[1] + shift],
    }));
  }

  // Folders behind the open one spread out up to the right margin. On a
  // narrow stage they close up, and if even that doesn't fit, everything
  // slides left (the folders in front go off the left edge, as in the design).
  const rightMaxX = Math.min(width, DESIGN_WIDTH) - RIGHT_MARGIN - FOLDER_WIDTH;
  const behind = CATEGORIES.length - 1 - open;
  const rightSpacing =
    behind > 1
      ? Math.max(
          RIGHT_MIN_SPACING,
          Math.min(RIGHT_MAX_SPACING, (rightMaxX - RIGHT_START_X) / (behind - 1)),
        )
      : 0;
  const lastX = RIGHT_START_X + Math.max(0, behind - 1) * rightSpacing;
  const shift = centre + (behind > 0 ? Math.min(0, rightMaxX - lastX) : 0);
  // Pages behind the open folder stay clear of the next folder's tab.
  const rightPageOffset = Math.max(10, Math.min(47, rightSpacing - 43));

  return CATEGORIES.map((_, i) => {
    let folderX: number;
    let pagesX: [number, number];
    if (i < open) {
      folderX = OPEN_FOLDER_X - (open - i) * LEFT_SPACING;
      pagesX = [folderX + 33, folderX + 35];
    } else if (i === open) {
      folderX = OPEN_FOLDER_X;
      pagesX = [OPEN_PAGE_X, OPEN_PAGE_X + OPEN_BACK_PAGE_OFFSET];
    } else {
      folderX = RIGHT_START_X + (i - open - 1) * rightSpacing;
      pagesX = [folderX + rightPageOffset, folderX + rightPageOffset + 11];
    }
    return { folderX: folderX + shift, pagesX: [pagesX[0] + shift, pagesX[1] + shift] };
  });
}

/**
 * Stacking order, front to back: folder 0, its pages, folder 1, its pages, …
 * A page's own folder covers it; it covers the next folder.
 */
export function zFor(categoryIndex: number, layer: 'folder' | 'front-page' | 'back-page') {
  const base = 1000 - categoryIndex * 10;
  return layer === 'folder' ? base : layer === 'front-page' ? base - 1 : base - 2;
}
