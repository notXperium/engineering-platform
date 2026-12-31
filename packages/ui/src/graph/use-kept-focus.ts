// The focus never leaves the graph by itself (docs/design.md, 14.2). What has
// it can go away: a box or a line is deleted, a box is put into another one, a
// menu or a dialog closes. Then the focus goes to what is nearest, so that the
// next key arrives.

import { useEffect, type RefObject } from 'react';
import { useEditor } from './editor-context.ts';

const BOX = '.react-flow__node';
/** Menus, lists and dialogs lie outside of every zone, at the end of the page. */
const ZONE = '[data-zone]';

export function useKeptFocus(canvas: RefObject<HTMLElement | null>): void {
  const editor = useEditor();
  useEffect(() => {
    /**
     * The box that had the focus last and the boxes around it, from the inside
     * to the outside. Empty: the canvas or a line. undefined: it is elsewhere.
     */
    let last: readonly string[] | undefined;

    const chainOf = (box: string): readonly string[] => {
      const { parents } = editor.store.getState().structure;
      const chain: string[] = [];
      for (let id: string | undefined = box; id !== undefined; id = parents.get(id)) chain.push(id);
      return chain;
    };
    const boxOf = (target: Element) => target.closest<HTMLElement>(BOX)?.dataset['id'];

    const follow = ({ target }: Event) => {
      const area = canvas.current;
      if (!(target instanceof Element) || !area) return;
      if (area.contains(target)) {
        // Where a menu hangs is no place for the focus.
        if (target.classList.contains('g-anchor')) return;
        const box = boxOf(target);
        last = box === undefined ? [] : chainOf(box);
      } else if (target.closest(ZONE)) last = undefined;
    };
    const elsewhere = (event: Event) => {
      const { target } = event;
      if (target instanceof Element && !canvas.current?.contains(target)) follow(event);
    };

    const keep = () => {
      const area = canvas.current;
      if (!area || last === undefined || document.activeElement !== document.body) return;
      const { structure } = editor.store.getState();
      for (const id of last) {
        // A box that cannot be seen any more is inside of a collapsed one.
        const seen = structure.standIn(id);
        const box =
          seen !== undefined &&
          area.querySelector<HTMLElement>(`${BOX}[data-id="${CSS.escape(seen)}"]`);
        if (!box) continue;
        box.focus({ preventScroll: true });
        return;
      }
      area.focus({ preventScroll: true });
    };

    const stop = editor.store.subscribe(({ structure }, before) => {
      const [box] = last ?? [];
      // It may have been put into another box; its neighborhood is the new one.
      if (box === undefined || structure === before.structure) return;
      if (structure.standIn(box) !== undefined) last = chainOf(box);
    });
    // The library takes an element out of the page some time after the change. What
    // else has the focus of the graph lies above the window: a menu, a list, a
    // dialog. Each of them hangs right at the end of the page.
    const changes = new MutationObserver(keep);
    if (canvas.current) changes.observe(canvas.current, { childList: true, subtree: true });
    changes.observe(document.body, { childList: true });
    document.addEventListener('focusin', follow);
    document.addEventListener('pointerdown', elsewhere, true);
    return () => {
      stop();
      changes.disconnect();
      document.removeEventListener('focusin', follow);
      document.removeEventListener('pointerdown', elsewhere, true);
    };
  }, [canvas, editor]);
}
