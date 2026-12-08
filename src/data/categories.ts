/**
 * The nine log folders, front (Fireflies) to back (Moss & lichen).
 * Positions and sizes come from the "Log home" frame in Figma (1728px wide).
 */
import type { CategoryId } from './logs';

import folderFront from '../assets/folders/folder-front.svg';
import folderStandard from '../assets/folders/folder-a.svg';
import folderMoths from '../assets/folders/folder-moths.svg';

import tabFireflies from '../assets/icons/tab-fireflies.svg';
import tabBees from '../assets/icons/tab-bees.svg';
import tabCrickets from '../assets/icons/tab-crickets.svg';
import tabButterflies from '../assets/icons/tab-butterflies.svg';
import tabMoths from '../assets/icons/tab-moths.svg';
import tabFrogs from '../assets/icons/tab-frogs.svg';
import tabBirds from '../assets/icons/tab-birds.svg';
import tabFlowers from '../assets/icons/tab-flowers.svg';
import tabMoss from '../assets/icons/tab-moss.svg';

import badgeFireflies from '../assets/icons/badge-fireflies.svg';
import badgeBees from '../assets/icons/badge-bees.svg';
import badgeCrickets from '../assets/icons/badge-crickets.svg';
import badgeButterflies from '../assets/icons/badge-butterflies.svg';
import badgeMoths from '../assets/icons/badge-moths.svg';
import badgeFrogs from '../assets/icons/badge-frogs.svg';
import badgeBirds from '../assets/icons/badge-birds.svg';
import badgeFlowers from '../assets/icons/badge-flowers.svg';
import badgeMoss from '../assets/icons/badge-moss.svg';

export interface IconSpec {
  src: string;
  /** Native SVG size. Tab icons are drawn rotated 90°. */
  width: number;
  height: number;
  /** Inner inset when the icon's artwork does not fill its box (Moss). */
  inset?: string;
}

export interface FolderArt {
  src: string;
  width: number;
  height: number;
  /** Horizontal nudge of the artwork inside the folder box. */
  offsetX: number;
}

export interface Category {
  id: CategoryId;
  label: string;
  tabIcon: IconSpec;
  /** Position of the icon + label column on the folder's tab. */
  tabPosition: { left: number; top: number };
  badgeIcon: IconSpec;
  folder: FolderArt;
  /** Folder x in the collapsed stack. */
  collapsedX: number;
  /** [front page x, back page x] in the collapsed stack. */
  collapsedPagesX: [number, number];
}

const FOLDER_STANDARD: FolderArt = { src: folderStandard, width: 820, height: 1279, offsetX: 0 };
const MOSS_INSET = '2.33% 0.46% 3.49% -0.13%';

export const CATEGORIES: Category[] = [
  {
    id: 'fireflies',
    label: 'Fireflies',
    tabIcon: { src: tabFireflies, width: 10, height: 26 },
    tabPosition: { left: 783, top: 27 },
    badgeIcon: { src: badgeFireflies, width: 8, height: 21 },
    folder: { src: folderFront, width: 820, height: 1179, offsetX: 0 },
    collapsedX: 322,
    collapsedPagesX: [318, 320],
  },
  {
    id: 'bees',
    label: 'Bees',
    tabIcon: { src: tabBees, width: 20, height: 28 },
    tabPosition: { left: 785, top: 25 },
    badgeIcon: { src: badgeBees, width: 14, height: 19 },
    folder: FOLDER_STANDARD,
    collapsedX: 360,
    collapsedPagesX: [333, 346],
  },
  {
    id: 'crickets',
    label: 'Crickets',
    tabIcon: { src: tabCrickets, width: 20, height: 34 },
    tabPosition: { left: 785, top: 25 },
    badgeIcon: { src: badgeCrickets, width: 14, height: 24 },
    folder: FOLDER_STANDARD,
    collapsedX: 394,
    collapsedPagesX: [368, 380],
  },
  {
    id: 'butterflies',
    label: 'Butterflies',
    tabIcon: { src: tabButterflies, width: 24, height: 19 },
    tabPosition: { left: 788, top: 21 },
    badgeIcon: { src: badgeButterflies, width: 20, height: 15 },
    folder: FOLDER_STANDARD,
    collapsedX: 425,
    collapsedPagesX: [400, 412],
  },
  {
    id: 'moths',
    label: 'Moths',
    tabIcon: { src: tabMoths, width: 24, height: 17 },
    tabPosition: { left: 787, top: 24 },
    badgeIcon: { src: badgeMoths, width: 20, height: 14 },
    folder: { src: folderMoths, width: 824, height: 1279, offsetX: -6 },
    collapsedX: 459,
    collapsedPagesX: [432, 443],
  },
  {
    id: 'frogs',
    label: 'Frogs & toads',
    tabIcon: { src: tabFrogs, width: 24, height: 20.039 },
    tabPosition: { left: 788, top: 22 },
    badgeIcon: { src: badgeFrogs, width: 20, height: 17 },
    folder: { ...FOLDER_STANDARD, offsetX: 3 },
    collapsedX: 487,
    collapsedPagesX: [465, 478],
  },
  {
    id: 'birds',
    label: 'Birds',
    tabIcon: { src: tabBirds, width: 24, height: 18 },
    tabPosition: { left: 788, top: 24 },
    badgeIcon: { src: badgeBirds, width: 20, height: 15 },
    folder: FOLDER_STANDARD,
    collapsedX: 519,
    collapsedPagesX: [493, 507],
  },
  {
    id: 'flowers',
    label: 'Flowers',
    tabIcon: { src: tabFlowers, width: 22, height: 21 },
    tabPosition: { left: 788, top: 19 },
    badgeIcon: { src: badgeFlowers, width: 16, height: 16 },
    folder: FOLDER_STANDARD,
    collapsedX: 551,
    collapsedPagesX: [527, 542],
  },
  {
    id: 'moss',
    label: 'Moss & lichen',
    tabIcon: { src: tabMoss, width: 20, height: 29, inset: MOSS_INSET },
    tabPosition: { left: 787, top: 19 },
    badgeIcon: { src: badgeMoss, width: 12, height: 17, inset: MOSS_INSET },
    folder: FOLDER_STANDARD,
    collapsedX: 590,
    collapsedPagesX: [570, 582],
  },
];
