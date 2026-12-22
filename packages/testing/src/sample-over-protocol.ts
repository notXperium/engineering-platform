// Builds the sample project (docs/handmodell) through the protocol: only
// messages, only general commands.

import {
  compareText,
  keyOf,
  propsOf,
  readProject,
  STRUCTURE_RELATION,
  type Graph,
  type Id,
  type JsonObject,
  type Link,
  type ModelObject,
} from '@platform/core/model';
import type { MethodMap } from '@platform/protocol';
import { referenceSchema } from './comparison-schema.ts';
import type { ProtocolClient } from './protocol-client.ts';
import { loadSampleProject } from './sample-projects.ts';

type Phases = MethodMap['projects.create']['params']['phases'];

/** The fields that a command takes: everything but what the service gives by itself. */
function fieldsOf({ title, status, variants, props, description }: ModelObject): JsonObject {
  const fields = { title, status, variants, props, description };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

/** The sample project as a graph, with these identifiers in the place of others. */
export function sampleWith(replaced: ReadonlyMap<Id, Id> = new Map()): Graph {
  const files = Object.fromEntries(
    Object.entries(loadSampleProject()).map(([path, text]) => [
      path,
      [...replaced].reduce((all, [from, to]) => all.replaceAll(from, to), text),
    ]),
  );
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

/** Creates and opens it. Gives what the service has to show afterwards, down to the byte. */
export async function buildSampleProject(client: ProtocolClient): Promise<Graph> {
  const sample = sampleWith();
  const [firstView] = sample.objects('view');
  if (!firstView) throw new Error('The sample project has no view.');
  const { projectId } = await client.get('projects.create', {
    title: sample.project.title as string,
    description: sample.project.description as string,
    viewTitle: firstView.title as string,
    phases: sample.project.phases as unknown as Phases,
  });
  const { project, objects } = await client.open(projectId);
  const view = objects.find(({ type }) => type === 'view');
  // Three things exist already, with identifiers of their own.
  const graph = sampleWith(
    new Map([
      [sample.project.id, projectId],
      [sample.project.root, project.root],
      [firstView.id, view?.id ?? ''],
    ]),
  );
  const isThere = (id: Id) => id === project.root || id === view?.id;
  // Variants first, because others refer to them; the rest in the order of the short names.
  const order = (object: ModelObject) =>
    `${object.type === 'variant' ? 0 : 1}${keyOf(object) ?? ''}${object.id}`;
  const views = graph.objects('view');
  for (const object of [...graph.objects()].sort((a, b) => compareText(order(a), order(b)))) {
    if (views.includes(object)) continue;
    const { id, type } = object;
    const fields = fieldsOf(object);
    if (isThere(id)) await client.run('object.update', { id, patch: fields });
    else await client.run('object.create', { id, type, ...fields });
  }
  // The links in one step, the structure first, because positions depend on it.
  const links = [...graph.links()].sort(
    (a, b) =>
      Number(b.type === STRUCTURE_RELATION) - Number(a.type === STRUCTURE_RELATION) ||
      compareText(a.id, b.id),
  );
  await client.run('batch', {
    commands: links.map((link) => ({ name: 'link.create', input: { ...link } satisfies Link })),
  });
  for (const object of views) {
    const { nodes, ...props } = propsOf(object);
    const { id, type } = object;
    const fields = { ...fieldsOf(object), props };
    if (isThere(id)) await client.run('object.update', { id, patch: fields });
    else await client.run('object.create', { id, type, ...fields });
    if (nodes) await client.run('view.setNodes', { view: id, nodes });
  }
  return graph;
}
