import { ROOT_TYPE, type GraphReader, type Id } from '@platform/core/model';
import type { PageDef } from '@platform/extension-api/ui';
import { useStandingAction } from '../delete/use-standing-action.ts';
import { useApp, useGraph, useSelection, useSession } from '../state/context.ts';
import { isGraphPage } from './graph-pages.ts';
import { graphLayers } from './layers.ts';
import { requestsOf } from './requests.ts';
import { VIEW_TYPE } from './view-settings.ts';

/** "Show in graph" for whatever is selected, wherever that was. */
export function ShowInGraph() {
  const app = useApp();
  const session = useSession();
  const selection = useSelection();
  const graph = useGraph();
  const page = app.moduleUis
    .flatMap(({ pages = [] }): readonly PageDef[] => pages)
    .find(({ content }) => content !== undefined && isGraphPage(content));
  const layered = graphLayers(app, session).flatMap(({ types }) => types);
  const types = [...(page?.shows ?? []), ...layered].filter((type) => type !== VIEW_TYPE);

  useStandingAction('object.show-in-graph', {
    enabled: page !== undefined && selection.some((id) => canBeShown(graph, id, types)),
    run: () => {
      if (!page) return;
      requestsOf(session).setState({ ids: selection });
      app.openPage(page.id);
    },
  });
  return null;
}

function canBeShown(graph: GraphReader, id: Id, types: readonly string[]): boolean {
  const object = graph.object(id);
  if (object) return types.includes(object.type);
  const link = graph.link(id);
  return (
    link !== undefined &&
    [link.source, link.target].every((end) => graph.object(end)?.type === ROOT_TYPE)
  );
}
