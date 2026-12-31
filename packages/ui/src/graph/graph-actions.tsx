// The actions that the graph carries out while it is on the screen
// (docs/design.md, section 14.4).

import { ROOT_TYPE, type Id } from '@platform/core/model';
import { graphTexts } from '@platform/texts';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { OwnAction } from '../actions/registry.ts';
import { DeleteShown } from '../delete/delete-selection.tsx';
import { useAction, useApp, useGraph } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { useEditor, useEditorState } from './editor-context.ts';
import type { GraphEditor } from './editor.ts';
import { around } from './geometry.ts';
import { choicesFor } from './link-options.ts';
import { useZoom } from './stage.ts';
import { shownIn } from './structure.ts';

export function GraphActions() {
  const editor = useEditor();
  const graph = useGraph();
  const zoom = useZoom();
  const selected = useEditorState((state) => state.selection);
  const isLocked = useEditorState(({ arrangement }) => arrangement?.kind === 'shown');
  const isArranging = useEditorState(({ arrangement }) => arrangement?.kind === 'running');
  const structure = useEditorState((state) => state.structure);
  const { boxes } = structure;

  // Selected elsewhere, a requirement can be among them that has no box here.
  // No action of the graph means what the user does not see in it.
  const selection = useMemo(() => {
    if (selected.size === 0) return [];
    const shown = shownIn(structure);
    return [...selected].filter((id) => shown.has(id));
  }, [selected, structure]);
  const isPartial = selection.length < selected.size;
  const [first, ...others] = selection;
  const only = others.length === 0 ? first : undefined;
  const object = only === undefined ? undefined : graph.object(only);
  const scope = useEditorState(({ settings }) => settings.scope);
  const canLink =
    only !== undefined &&
    !isLocked &&
    choicesFor(graph, only, scope === undefined, scope).length > 0;
  const chosen = selection.flatMap((id) => boxes.get(id) ?? []);

  useAction('object.new-element', {
    enabled: !isLocked,
    run: () => {
      editor.startCreating(object?.type === ROOT_TYPE ? object.id : undefined);
    },
  });
  useAction('object.rename', {
    enabled: object !== undefined && !isLocked,
    isPartial,
    run: () => {
      if (object) editor.startNaming(object.id);
    },
  });
  // Several at once are linked by the inspector, as in every other view.
  useAction(
    'object.link-to',
    others.length > 0 && !isLocked && !isPartial
      ? undefined
      : {
          enabled: canLink,
          isPartial,
          run: () => {
            if (only !== undefined) leave(startLinking(editor, only));
          },
        },
  );
  useAction('edit.find', {
    run: () => {
      const { search } = editor.store.getState();
      if (search) document.querySelector<HTMLInputElement>('.g-search input')?.select();
      else editor.setSearch('');
    },
  });
  useAction('graph.zoom-in', { run: zoom.closer });
  useAction('graph.zoom-out', { run: zoom.farther });
  useAction('graph.actual-size', { run: zoom.actualSize });
  useAction('graph.zoom-to-fit', { run: zoom.fit });
  useAction('graph.arrange', {
    enabled: !isLocked && !isArranging,
    run: () => {
      leave(editor.arrange());
    },
  });

  useOwnAction('graph.zoom-to-selection', {
    title: graphTexts.zoomToSelection,
    shortcuts: { mac: ['Shift+2'], windows: ['Shift+2'] },
    enabled: chosen.length > 0,
    run: () => {
      const { placement } = editor.store.getState();
      const rect = around(chosen.flatMap(({ id }) => placement.onCanvas.get(id) ?? []));
      if (rect) leave(zoom.showRect(rect, 'center'));
    },
  });
  const fold = (kind: 'frame' | 'collapsed', isCollapsed: boolean) => ({
    enabled: !isLocked && chosen.some((box) => box.kind === kind && box.childCount > 0),
    run: () => {
      leave(
        editor.fold(
          chosen.map(({ id }) => id),
          isCollapsed,
        ),
      );
    },
  });
  useOwnAction('graph.collapse', {
    title: graphTexts.collapse,
    shortcuts: { mac: ['Alt+ArrowLeft'], windows: ['Alt+ArrowLeft'] },
    ...fold('frame', true),
  });
  useOwnAction('graph.expand', {
    title: graphTexts.expand,
    shortcuts: { mac: ['Alt+ArrowRight'], windows: ['Alt+ArrowRight'] },
    ...fold('collapsed', false),
  });
  return <DeleteShown ids={selection} isPartial={isPartial} />;
}

/** The box, the label or the line itself that stands for this object, as it is drawn. */
function drawnFor(id: string, canvas: Element): DOMRect | undefined {
  const name = CSS.escape(id);
  return canvas
    .querySelector(
      `.react-flow__node[data-id="${name}"], [data-line="${name}"], .react-flow__edge[data-id="${name}"]`,
    )
    ?.getBoundingClientRect();
}

/**
 * Asks what the object is to be linked with, in a menu right below it. An object
 * that lies outside of what can be seen comes into sight first: the user has to
 * see what he links. If only a part of it can be seen, nothing moves, and the
 * menu opens at the edge of the canvas.
 */
async function startLinking(editor: GraphEditor, id: Id): Promise<void> {
  const canvas = document.querySelector('.g-canvas');
  if (!canvas) return;
  const seen = canvas.getBoundingClientRect();
  const isSeen = (rect: DOMRect) =>
    rect.right > seen.left &&
    rect.left < seen.right &&
    rect.bottom > seen.top &&
    rect.top < seen.bottom;
  const before = drawnFor(id, canvas);
  if (before && !isSeen(before)) await editor.bringIntoView(id);
  const { left, bottom } = drawnFor(id, canvas) ?? seen;
  editor.startLinking(id, {
    x: Math.max(seen.left, Math.min(left, seen.right)),
    y: Math.max(seen.top, Math.min(bottom, seen.bottom)),
  });
}

/** For an action that is not in the menu of the stage: it brings its name along. */
function useOwnAction(id: string, action: OwnAction): void {
  const { actions } = useApp();
  const latest = useRef(action);
  useLayoutEffect(() => {
    latest.current = action;
  });
  const { title, shortcuts, enabled = true } = action;
  const keys = JSON.stringify(shortcuts);
  useEffect(
    () =>
      actions.registerOwn(id, {
        title,
        enabled,
        ...(keys !== undefined && { shortcuts: JSON.parse(keys) as NonNullable<typeof shortcuts> }),
        run: () => {
          latest.current.run();
        },
      }),
    [actions, id, title, enabled, keys],
  );
}
