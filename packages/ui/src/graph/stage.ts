// The part of the canvas that is on the screen: showing something, fitting
// everything, zooming (docs/design.md, sections 9.1, 9.11 and 9.12).

import { useReactFlow, useReactFlowStoreApi, useViewportStore } from '@xyflow/react';
import { useEffect, useMemo, type RefObject } from 'react';
import { tokens } from '../tokens/values.ts';
import { holdKeys } from './early-keys.ts';
import { useEditor } from './editor-context.ts';
import { centerOf, contains, PADDING, type Rect } from './geometry.ts';

/** From 10 % to 200 % */
export const FARTHEST = 0.1;
export const NEAREST = 2;

/** Whether everything is so small that boxes show only their title (9.10). */
export const useIsFar = (): boolean =>
  useViewportStore(({ transform }) => transform[2] < tokens['graph.lod.zoom-threshold']);

/** Whether everything is smaller than it is, but not yet so small. Thin edges then lie between two pixels. */
export const useIsReduced = (): boolean =>
  useViewportStore(
    ({ transform }) => transform[2] < 1 && transform[2] >= tokens['graph.lod.zoom-threshold'],
  );

/**
 * How far everything is away: 0 from half the size on, then 1 more for each time
 * that the zoom gets smaller by a factor of 1.41. "graph.css" keeps lines
 * recognizable with it. It is a step and not the zoom itself, because each new
 * value costs time.
 */
export const useFarStep = (): number =>
  useViewportStore(({ transform }) => {
    const threshold = tokens['graph.lod.zoom-threshold'];
    return transform[2] < threshold ? Math.ceil(2 * Math.log2(threshold / transform[2])) : 0;
  });

/** The canvas glides to an object, unless the system asks for less motion. */
function glide(): { readonly duration: number } {
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { duration: isCalm ? 0 : tokens['motion.duration.slow'] };
}

export interface Zoom {
  readonly closer: () => void;
  readonly farther: () => void;
  readonly actualSize: () => void;
  readonly fit: () => void;
  /** Done once the canvas is there. */
  readonly showRect: (rect: Rect, how: 'center' | 'nearest') => Promise<void>;
}

export function useZoom(): Zoom {
  const flow = useReactFlow();
  const stores = useReactFlowStoreApi();
  return useMemo(() => {
    const run = (work: Promise<boolean>) => {
      work.catch((cause: unknown) => {
        queueMicrotask(() => {
          throw cause;
        });
      });
    };
    const seen = (): Rect => {
      const { width, height, transform } = stores.viewportStore.getState();
      const [x, y, zoom] = transform;
      return { x: -x / zoom, y: -y / zoom, w: width / zoom, h: height / zoom };
    };
    return {
      closer: () => {
        run(flow.zoomIn(glide()));
      },
      farther: () => {
        run(flow.zoomOut(glide()));
      },
      actualSize: () => {
        const { x, y } = centerOf(seen());
        run(flow.setCenter(x, y, { ...glide(), zoom: 1 }));
      },
      fit: () => {
        run(flow.fitView({ ...glide(), maxZoom: 1 }));
      },
      showRect: async (rect, how) => {
        const view = seen();
        const isSeen =
          contains(view, rect) && contains(view, { x: rect.x + rect.w, y: rect.y + rect.h });
        if (how === 'nearest' && isSeen) return;
        const zoom = flow.getZoom();
        const fits = rect.w + 2 * PADDING <= view.w && rect.h + 2 * PADDING <= view.h;
        const { x, y } = centerOf(rect);
        if (fits) await flow.setCenter(x, y, { ...glide(), zoom });
        else {
          await flow.fitBounds({ x: rect.x, y: rect.y, width: rect.w, height: rect.h }, glide());
        }
      },
    };
  }, [flow, stores]);
}

/** Lets the editor move what is on the screen. */
export function useStage(canvas: RefObject<HTMLElement | null>): void {
  const editor = useEditor();
  const zoom = useZoom();
  useEffect(
    () =>
      editor.attach({
        show: zoom.showRect,
        fit: () => {
          // A banner that comes or goes changes the height; the library knows
          // about it a frame later.
          requestAnimationFrame(() => {
            requestAnimationFrame(zoom.fit);
          });
        },
        holdKeys,
        focus: (id, isWanted = () => true) => {
          // The box may be on its way to the screen.
          requestAnimationFrame(() => {
            if (!isWanted()) return;
            const area = canvas.current;
            const box =
              id === undefined
                ? area
                : area?.querySelector<HTMLElement>(
                    `.react-flow__node[data-id="${CSS.escape(id)}"]`,
                  );
            box?.focus({ preventScroll: true });
          });
        },
      }),
    [editor, zoom, canvas],
  );
}
