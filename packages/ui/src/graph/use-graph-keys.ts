// The keys of the graph that belong to no entry of a menu (docs/design.md,
// sections 14.2 and 14.4).

import { useEffect, type RefObject } from 'react';
import { isDialogOpen } from '../components/dialog.tsx';
import { useApp, useSession } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { isTextField } from '../window/text-field-undo.ts';
import { useDesk } from './editor-context.ts';

const steps: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
/** With Shift, a box moves by this many steps. */
const FAR = 4;

export function useGraphKeys(canvas: RefObject<HTMLElement | null>): void {
  const app = useApp();
  const session = useSession();
  const { editor } = useDesk();

  useEffect(() => {
    /** The space bar selects when it is let go: until then it may pull the canvas. */
    let pressedAt: string | undefined;

    const boxOf = (target: EventTarget | null) =>
      target instanceof Element && target.classList.contains('react-flow__node')
        ? (target as HTMLElement).dataset['id']
        : undefined;
    const lineOf = (target: EventTarget | null) => {
      const element = target instanceof Element ? target.closest('.react-flow__edge') : null;
      const id = element instanceof SVGElement ? element.dataset['id'] : undefined;
      return editor.store.getState().structure.lines.find((line) => line.id === id);
    };
    /** What a box or a line with the focus stands for. */
    const standsFor = (target: EventTarget | null) => {
      const line = lineOf(target);
      return line && line.kind !== 'merged' ? line.stands : boxOf(target);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const { target, key } = event;
      const area = canvas.current;
      // The library takes the space bar for pulling the canvas; it means a box as well.
      const isTaken = event.defaultPrevented && key !== ' ';
      if (!area || isTaken || isDialogOpen() || isTextField(target)) return;
      if (!(target instanceof Element)) return;
      // The view itself has the focus right after its tab became active.
      if (!area.contains(target) && !(target.contains(area) && target !== document.body)) return;
      const isMain = event.metaKey || event.ctrlKey;
      const isPlain = !isMain && !event.altKey;

      if (key === 'Escape') {
        if (!editor.cancel()) editor.select([]);
      } else if (isMain && !event.altKey && !event.shiftKey && key.toLowerCase() === 'a') {
        editor.selectAll();
      } else if (isPlain && steps[key]) {
        const [x, y] = steps[key];
        const by = event.shiftKey ? FAR : 1;
        if (!editor.nudge(x * by, y * by)) return;
      } else if (isPlain && key === ' ') {
        pressedAt = standsFor(target);
        return;
      } else if (isPlain && key === 'Enter') {
        const line = lineOf(target);
        const id = standsFor(target);
        if (line?.kind === 'merged') editor.setOpenLine(line.id);
        else if (id === undefined) return;
        else {
          editor.select([id]);
          session.frame.setState({ inspector: true });
          requestAnimationFrame(() => {
            app.zones.focus('inspector');
          });
        }
      } else if (isPlain && key === 'F2') {
        const id = standsFor(target);
        if (id === undefined || !session.store.getState().graph.object(id)) return;
        editor.startNaming(id);
      } else if (event.altKey && !isMain && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        const id = boxOf(target);
        const { selection } = editor.store.getState();
        const ids = [...new Set([...selection, ...(id === undefined ? [] : [id])])];
        leave(editor.fold(ids, key === 'ArrowLeft'));
      } else if (isPlain && key === 'Tab') {
        if (!goOn(area, target, event.shiftKey ? -1 : 1)) return;
      } else return;
      event.preventDefault();
    };

    const onKeyUp = ({ key, target }: KeyboardEvent) => {
      if (steps[key]) leave(editor.settle());
      if (key !== ' ' || pressedAt === undefined) return;
      if (standsFor(target) === pressedAt) editor.toggleAmongShown(pressedAt);
      pressedAt = undefined;
    };
    /** The space bar was there to pull the canvas. */
    const onPointerDown = () => {
      pressedAt = undefined;
    };
    /** The focus can go while an arrow key is still down. */
    const onBlur = () => {
      leave(editor.settle());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('blur', onBlur);
    };
  }, [app, canvas, editor, session]);
}

/**
 * Tab goes from box to box and then through the lines, although the library
 * lays the lines below the boxes and therefore before them in the page. Past
 * the last one it leaves the canvas as everywhere.
 */
function goOn(area: HTMLElement, from: Element, by: 1 | -1): boolean {
  const stops = [
    ...area.querySelectorAll<HTMLElement>('.react-flow__node[tabindex="0"], .g-resize-corner'),
    ...area.querySelectorAll<SVGElement>('.react-flow__edge'),
  ];
  const place = stops.findIndex((stop) => stop === from);
  if (place < 0) return false;
  const next = stops[place + by];
  if (next) {
    next.focus();
    return true;
  }
  // From the edge of the canvas the browser finds the way itself.
  area.querySelector<HTMLElement>(by === 1 ? '[data-end]' : '[data-start]')?.focus();
  return false;
}
