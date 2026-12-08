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
/**
 * Folders and pages are drawn this much larger than the design, once the
 * stage is wide enough (BINDER_FULL_SCALE_WIDTH); narrower, it eases to 1.
 */
const BINDER_SCALE = 1.15;
const BINDER_FULL_SCALE_WIDTH = 1500;

/** Collapsed stack: first folder x, and the even step between folders. */
const COLLAPSED_FIRST_X = 322;
const COLLAPSED_STEP = (590 - 322) / 8;
/** A page sits this far left of its own folder (front page, back page). */
const COLLAPSED_PAGE_OFFSETS: [number, number] = [-25, -12];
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
/** Tighter than this and the tabs behind the open folder are hard to read and hover. */
const RIGHT_MIN_SPACING = 56;

export interface CategoryLayout {
  folderX: number;
  /** [front page x, back page x] */
  pagesX: [number, number];
  /** Pixels to hide on the left of each page [front, back], if any. */
  clipLeft?: [number, number];
}

/**
 * Top edge of the stack on a stage `height` design pixels tall. Normally where
 * the design has it; on a tall, narrow window the stack moves down so the
 * folders still run off the bottom of the screen instead of floating.
 */
export function stackTop(height: number, scale = 1) {
  return Math.max(STACK_TOP, height - (FOLDER_HEIGHT - MIN_BLEED) * scale);
}

/** How much larger than the design the binder is drawn on a stage this wide. */
export function binderScale(stageWidth: number) {
  const t = (stageWidth - MIN_STAGE_WIDTH) / (BINDER_FULL_SCALE_WIDTH - MIN_STAGE_WIDTH);
  return 1 + (BINDER_SCALE - 1) * Math.min(1, Math.max(0, t));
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
    // Evenly spaced, centred like the design's stack.
    const shift = (width - DESIGN_WIDTH) / 2;
    return CATEGORIES.map((_, i) => {
      const folderX = COLLAPSED_FIRST_X + i * COLLAPSED_STEP + shift;
      return {
        folderX,
        pagesX: [folderX + COLLAPSED_PAGE_OFFSETS[0], folderX + COLLAPSED_PAGE_OFFSETS[1]],
        // The front folder has no folder in front of it to cover the strip of
        // its pages that sits left of it, so clip that strip away.
        clipLeft: i === 0 ? [-COLLAPSED_PAGE_OFFSETS[0], -COLLAPSED_PAGE_OFFSETS[1]] : undefined,
      };
    });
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
  // Pages behind the open folder (back page 11px further right) end before
  // the next folder's tab, which starts 783px into that folder.
  const rightPageOffset = Math.min(47, rightSpacing + 783 - PAGE_WIDTH - 11 - 4);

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
