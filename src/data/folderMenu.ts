/**
 * The folder list used by menus (the new-log folder picker and the Data map's
 * filter), in the Figma menu's order, with its small grey species icons.
 */
import type { CategoryId } from './logs';
import { CATEGORIES } from './categories';
import menuFireflies from '../assets/icons/menu-fireflies.svg';
import menuBees from '../assets/icons/menu-bees.svg';
import menuButterflies from '../assets/icons/menu-butterflies.svg';
import menuMoths from '../assets/icons/menu-moths.svg';
import menuCrickets from '../assets/icons/menu-crickets.svg';
import menuBirds from '../assets/icons/menu-birds.svg';
import menuFrogs from '../assets/icons/menu-frogs.svg';
import menuFlowers from '../assets/icons/menu-flowers.svg';
import menuMoss from '../assets/icons/menu-moss.svg';

/** "Custom (other)": a sighting that fits none of the nine folders. */
export type FolderChoice = CategoryId | 'custom';

export interface FolderMenuItem {
  id: FolderChoice;
  label: string;
  /** Grey species icon at its design size; Custom shows a grey square instead. */
  icon?: { src: string; width: number; height: number };
}

const ICONS: [CategoryId, string, number, number][] = [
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

export const FOLDER_MENU: FolderMenuItem[] = [
  ...ICONS.map(([id, src, width, height]) => ({
    id,
    label: CATEGORIES.find((c) => c.id === id)?.label ?? id,
    icon: { src, width, height },
  })),
  { id: 'custom', label: 'Custom (other)' },
];
