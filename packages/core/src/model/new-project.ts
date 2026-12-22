// A new project: the root element with the title of the project, and a first
// graph view (02-befehle.md, section 8, "projects.create").

import { FORMAT_VERSION } from './format-version.ts';
import { createGraph, type Graph } from './graph.ts';
import { formatKey, type Id } from './identifiers.ts';
import { ROOT_TYPE } from './record.ts';
import { schemaIndex, type Schema } from './schema.ts';
import { objectViolations, projectViolations } from './violation.ts';

export interface NewProject {
  readonly title: string;
  readonly description?: string;
  readonly viewTitle: string;
  /** In their order. */
  readonly phases: readonly { readonly id: string; readonly title: string }[];
  /** New ones: this function makes up none. */
  readonly ids: { readonly project: Id; readonly root: Id; readonly view: Id };
}

export type NewProjectResult =
  | { readonly ok: true; readonly graph: Graph }
  /** The field that would be a mistake from the start: "title", "phases.0.id". */
  | { readonly ok: false; readonly field: string };

export function newProject(
  { title, description, viewTitle, phases, ids }: NewProject,
  schema: Schema,
): NewProjectResult {
  const prefix = schemaIndex(schema).types.get(ROOT_TYPE)?.keyPrefix;
  const graph = createGraph({
    schema,
    project: {
      formatVersion: FORMAT_VERSION,
      id: ids.project,
      title,
      ...(description !== undefined && { description }),
      root: ids.root,
      phases: phases.map(({ id, title: name }) => ({ id, title: name })),
      ...(prefix !== undefined && { counters: { [prefix]: 1 } }),
    },
    objects: [
      {
        id: ids.root,
        type: ROOT_TYPE,
        ...(prefix !== undefined && { key: formatKey(prefix, 1) }),
        title,
      },
      { id: ids.view, type: 'view', title: viewTitle, props: { kind: 'graph' } },
    ],
  });
  const [inProject] = projectViolations(graph.project);
  if (inProject) return { ok: false, field: inProject.path.join('.') };
  const wrong = graph.objects().find((object) => objectViolations(graph, object).length > 0);
  if (wrong) return { ok: false, field: wrong.id === ids.root ? 'title' : 'viewTitle' };
  return { ok: true, graph };
}
