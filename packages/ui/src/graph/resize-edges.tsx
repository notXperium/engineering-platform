import { graphTexts } from '@platform/texts';
import { useReactFlow } from '@xyflow/react';
import { useRef, type PointerEvent } from 'react';
import { leave } from '../state/session.ts';
import type { Edges } from './editor.ts';
import { useEditor } from './editor-context.ts';
import { GRID, type Point } from './geometry.ts';
import type { SceneBox } from './structure.ts';

const places: readonly (readonly [string, Edges])[] = [
  ['left', { left: true }],
  ['right', { right: true }],
  ['top', { top: true }],
  ['bottom', { bottom: true }],
  ['top-left', { top: true, left: true }],
  ['top-right', { top: true, right: true }],
  ['bottom-left', { bottom: true, left: true }],
  ['bottom-right', { bottom: true, right: true }],
];

const arrows: Readonly<Record<string, Point>> = {
  ArrowLeft: { x: -GRID, y: 0 },
  ArrowRight: { x: GRID, y: 0 },
  ArrowUp: { x: 0, y: -GRID },
  ArrowDown: { x: 0, y: GRID },
};

/** Edges and corners of a frame, which make it bigger and smaller (section 9.3). */
export function ResizeEdges({
  box: { id },
  selected,
}: {
  readonly box: SceneBox;
  readonly selected: boolean;
}) {
  const editor = useEditor();
  const { getZoom } = useReactFlow();
  /** Where the pointer took the edge, on the screen. */
  const start = useRef<Point>(undefined);
  /** How far the keys have moved the corner since the first one was pressed. */
  const byKeys = useRef<Point>(undefined);

  const end = () => {
    start.current = undefined;
    byKeys.current = undefined;
    leave(editor.endResize());
  };

  return (
    <>
      {places.map(([name, edges]) => (
        <div
          key={name}
          className={`g-resize g-resize--${name} nodrag nopan nokey`}
          onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            if (!start.current) return;
            const zoom = getZoom();
            editor.resize(id, edges, {
              x: (event.clientX - start.current.x) / zoom,
              y: (event.clientY - start.current.y) / zoom,
            });
          }}
          onPointerUp={end}
          onLostPointerCapture={() => {
            if (start.current) end();
          }}
        />
      ))}
      {selected && (
        // The keyboard has one corner, as it has the edges of the panels (7.8).
        <div
          className="g-resize-corner nodrag nopan nokey"
          role="separator"
          tabIndex={0}
          aria-label={graphTexts.resize}
          onKeyDown={(event) => {
            const step = arrows[event.key];
            if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
            event.preventDefault();
            const { x, y } = byKeys.current ?? { x: 0, y: 0 };
            byKeys.current = { x: x + step.x, y: y + step.y };
            editor.resize(id, { right: true, bottom: true }, byKeys.current);
          }}
          onKeyUp={(event) => {
            if (arrows[event.key] && byKeys.current) end();
          }}
          onBlur={() => {
            if (byKeys.current) end();
          }}
        />
      )}
    </>
  );
}
