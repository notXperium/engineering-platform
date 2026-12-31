// What can be done with an object wherever it is shown (docs/design.md, 8.10).

import { keyOf, parseKey, ROOT_TYPE, type Id } from '@platform/core/model';
import { objectMenuTexts } from '@platform/texts';
import { useStandingAction } from '../delete/use-standing-action.ts';
import { findGraphPage } from '../graph/graph-pages.ts';
import { graphLayers } from '../graph/layers.ts';
import { VIEW_TYPE } from '../graph/view-settings.ts';
import type { App } from '../state/app.ts';
import { useApp, useFrame, useGraph, useSelection, useSession } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { LONGEST_KEY } from '../state/shell.ts';

export interface OpenOptions {
  /** They are on the screen already, so the view stays as it is. */
  readonly isShown?: boolean;
}

/** "Open": selects the objects, shows them in the inspector and moves the focus there. */
export function openObjects(
  app: App,
  session: Session,
  ids: readonly Id[],
  { isShown = false }: OpenOptions = {},
): void {
  if (isShown) session.select(ids);
  else app.show(ids);
  session.frame.setState({ inspector: true });
  // A view that has just become active takes the focus first.
  window.setTimeout(() => {
    app.zones.focus('inspector');
  });
}

/** Whether "Show in graph" can bring this object or link into the graph. */
export function canShowInGraph(app: App, session: Session, id: Id): boolean {
  const page = findGraphPage(app)?.page;
  if (!page) return false;
  const { graph } = session.store.getState().visible;
  const link = graph.link(id);
  if (link) {
    return [link.source, link.target].every((end) => graph.object(end)?.type === ROOT_TYPE);
  }
  const types = [
    ...(page.shows ?? []),
    ...graphLayers(app, session).flatMap((layer) => layer.types),
  ];
  const type = graph.object(id)?.type;
  return type !== undefined && type !== VIEW_TYPE && types.includes(type);
}

/** Selects the object, wherever it was found, and shows it in the graph. */
export function showInGraph(app: App, session: Session, id: Id): void {
  session.select([id]);
  // The action follows the selection with the next drawing.
  window.setTimeout(() => {
    app.actions.run('object.show-in-graph');
  });
}

/**
 * "Link to" outside of the graph hangs on the inspector. While that is closed,
 * the action opens it first.
 */
export function LinkToAction() {
  const isClosed = useFrame((frame) => !frame.inspector);
  return isClosed && <LinkToWithInspector />;
}

function LinkToWithInspector() {
  const app = useApp();
  const session = useSession();
  const graph = useGraph();
  const selection = useSelection();
  useStandingAction('object.link-to', {
    enabled: selection.length > 0 && selection.every((id) => graph.object(id) !== undefined),
    run: () => {
      session.frame.setState({ inspector: true });
      // The inspector has registered its own by then.
      window.setTimeout(() => {
        app.actions.beside.run('object.link-to');
      });
    },
  });
  return null;
}

/** "Copy key" for the one object that is selected. Always there while a project is open. */
export function CopyKeyAction() {
  const app = useApp();
  const graph = useGraph();
  const [first, ...others] = useSelection();
  const object = first !== undefined && others.length === 0 ? graph.object(first) : undefined;
  const key = object && keyOf(object);
  // The main process takes nothing but a key in its fixed form.
  const canCopy = key !== undefined && key.length <= LONGEST_KEY && parseKey(key) !== undefined;
  useStandingAction('object.copy-key', {
    enabled: canCopy,
    run: () => {
      if (!canCopy) return;
      app.shell.copyKey(key);
      app.messages.toast({ kind: 'success', text: objectMenuTexts.keyCopied });
    },
  });
  return null;
}
