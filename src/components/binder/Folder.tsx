import type { CSSProperties, ReactNode } from 'react';
import type { Category } from '../../data/categories';
import { Icon } from '../Icon';
import styles from './Binder.module.css';

interface FolderProps {
  category: Category;
  index: number;
  x: number;
  zIndex: number;
  isOpen: boolean;
  onActivate: (index: number) => void;
  children?: ReactNode;
}

/** A dark folder cover with its labelled tab on the right edge. */
export function Folder({ category, index, x, zIndex, isOpen, onActivate, children }: FolderProps) {
  const { folder, tabPosition } = category;

  return (
    <div
      className={styles.folder}
      style={{ '--x': `${x}px`, zIndex, height: folder.height } as CSSProperties}
    >
      <img
        className={styles.folderArt}
        src={folder.src}
        alt=""
        width={folder.width}
        height={folder.height}
        style={{ left: folder.offsetX }}
      />
      {/* Hit areas: the cover body and the tab, not the transparent corner below the tab. */}
      <div className={styles.folderBody} data-cat={index} />
      <button
        type="button"
        className={styles.folderTab}
        data-tab={index}
        data-cat={index}
        aria-label={`${category.label} folder`}
        aria-expanded={isOpen}
        onClick={() => onActivate(index)}
        onFocus={() => onActivate(index)}
      />
      <div className={styles.tabLabel} style={tabPosition} aria-hidden="true">
        <Icon spec={category.tabIcon} rotated />
        <span className={styles.tabText}>{category.label}</span>
      </div>
      {children}
    </div>
  );
}
