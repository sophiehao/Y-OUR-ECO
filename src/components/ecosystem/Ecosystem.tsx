import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { ECOSYSTEM_CONFIG, type EcosystemView } from './config';
import {
  createEcosystem,
  type EcosystemHandle,
  type PlantHover,
  type PlantKind,
  type PlantRef,
} from './scene';

interface EcosystemProps {
  view: EcosystemView;
  className?: string;
  /** The pointer moved onto a plant, or off all plants (null). */
  onHover?(hover: PlantHover | null): void;
  /** A plant was clicked and the camera zooms to it; null when zoomed back out. */
  onSelect?(plant: PlantRef | null): void;
  /** Kinds of plant switched off in the legend. */
  hiddenKinds?: PlantKind[];
  /** Entries added since the sample garden; each grows one more plant of its kind. */
  extra?: { log: number; memory: number; reflection: number };
}

export interface EcosystemControls {
  /** Zoom back out from the selected plant. */
  clearSelection(): void;
  /** Zoom to a plant, as if it had been clicked. */
  selectPlant(plant: PlantRef): void;
}

/**
 * The living 3D garden. Drag to rotate (it also turns slowly on its own);
 * in Terrain, right-drag pans and scroll zooms. Hovering a plant reports it;
 * clicking one zooms the camera to it. Tunables live in config.ts.
 */
export const Ecosystem = forwardRef<EcosystemControls, EcosystemProps>(function Ecosystem(
  { view, className, onHover, onSelect, hiddenKinds, extra },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<EcosystemHandle | null>(null);
  const firstView = useRef(view);
  // Latest callbacks, so the scene is created once.
  const handlers = useRef({ onHover, onSelect });
  handlers.current = { onHover, onSelect };

  useEffect(() => {
    const scene = createEcosystem(hostRef.current!, ECOSYSTEM_CONFIG, firstView.current, {
      onHover: (h) => handlers.current.onHover?.(h),
      onSelect: (p) => handlers.current.onSelect?.(p),
    });
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setView(view);
  }, [view]);

  const eLog = extra?.log ?? 0, eMem = extra?.memory ?? 0, eRef = extra?.reflection ?? 0;
  useEffect(() => {
    sceneRef.current?.setExtraPlants([eLog, eMem, eRef]);
  }, [eLog, eMem, eRef]);

  const hiddenKey = (hiddenKinds ?? []).join(',');
  useEffect(() => {
    sceneRef.current?.setHiddenKinds(hiddenKey ? (hiddenKey.split(',') as PlantKind[]) : []);
  }, [hiddenKey]);

  useImperativeHandle(
    ref,
    () => ({
      clearSelection: () => sceneRef.current?.clearSelection(),
      selectPlant: (p) => sceneRef.current?.selectPlant(p),
    }),
    [],
  );

  return (
    <div
      ref={hostRef}
      className={className}
      role="img"
      aria-label={
        (view === 'terrain'
          ? 'Your garden as an open landscape. '
          : 'Your garden clustered on a sphere. ') +
        'Each plant is one of your logs, memories or reflections; point at one to see it, click to look closer.'
      }
    />
  );
});
