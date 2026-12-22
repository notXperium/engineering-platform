// A new project: the root element with the title of the project, and a first
// graph view (02-befehle.md, section 8, "projects.create").

import { createModelState, type Engine, type Refusal } from '@platform/core/engine';
import {
  createGraph,
  FORMAT_VERSION,
  formatKey,
  objectViolations,
  projectViolations,
  ROOT_TYPE,
  schemaIndex,
  type Graph,
  type Schema,
} from '@platform/core/model';
import type { IdSource } from '@platform/core/ports';
import type { MethodMap } from '@platform/protocol';
import { wrongInput } from './problems.ts';

/** Refused if the core would have something to say about it from the start. */
export function newProject(
  { title, description, modules, viewTitle, phases }: MethodMap['projects.create']['params'],
  schema: Schema,
  ids: IdSource,
  engine: Engine,
): { readonly ok: true; readonly graph: Graph } | Refusal {
  const root = ids.next();
  const prefix = schemaIndex(schema).types.get(ROOT_TYPE)?.keyPrefix;
  const graph = createGraph({
    schema,
    project: {
      formatVersion: FORMAT_VERSION,
      id: ids.next(),
      title,
      ...(description !== undefined && { description }),
      root,
      phases: phases.map(({ id, title: name }) => ({ id, title: name })),
      ...(prefix !== undefined && { counters: { [prefix]: 1 } }),
    },
    objects: [
      {
        id: root,
        type: ROOT_TYPE,
        ...(prefix !== undefined && { key: formatKey(prefix, 1) }),
        title,
      },
      { id: ids.next(), type: 'view', title: viewTitle, props: { kind: 'graph' } },
    ],
  });
  const [inProject] = projectViolations(graph.project);
  if (inProject) return wrongInput(inProject.path.join('.'));
  const wrong = graph.objects().find((object) => objectViolations(graph, object).length > 0);
  if (wrong) return wrongInput(wrong.id === root ? 'title' : 'viewTitle');
  if (!modules) return { ok: true, graph };
  // The command knows which modules there are and which of them can be hidden.
  const input = { name: 'project.setModules', input: modules };
  const done = engine.execute(createModelState(graph), input);
  return done.ok ? { ok: true, graph: done.state.graph } : done;
}
