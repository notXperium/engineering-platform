// Builds the sample project (docs/handmodell) through the protocol: only
// messages, only general commands, and for its files the calls about files.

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
  type ProjectFiles,
} from '@platform/core/model';
import type { MethodMap } from '@platform/protocol';
import { referenceSchema } from './comparison-schema.ts';
import type { ProtocolClient } from './protocol-client.ts';
import { loadSampleFiles, loadSampleProject, loadSampleWithoutFiles } from './sample-projects.ts';

type Phases = MethodMap['projects.create']['params']['phases'];

/** The fields that a command takes: everything but what the service gives by itself. */
function fieldsOf({ title, status, variants, props, description }: ModelObject): JsonObject {
  const fields = { title, status, variants, props, description };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

/** The sample project as a graph, with these identifiers in the place of others. */
export function sampleWith(
  replaced: ReadonlyMap<Id, Id> = new Map(),
  files: ProjectFiles = loadSampleProject(),
): Graph {
  const all = Object.fromEntries(
    Object.entries(files).map(([path, text]) => [
      path,
      [...replaced].reduce((all, [from, to]) => all.replaceAll(from, to), text),
    ]),
  );
  const read = readProject(all, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

/** Brings a file to this path and gives the artifact that it has then. */
export type AddFile = (path: string, content: Uint8Array) => Promise<Id>;

/**
 * Creates and opens it. Gives what the service has to show afterwards, down to the
 * byte. Without `addFile` it is the sample project without files and web links.
 */
export async function buildSampleProject(
  client: ProtocolClient,
  addFile?: AddFile,
): Promise<Graph> {
  const source = addFile ? loadSampleProject() : loadSampleWithoutFiles();
  const sample = sampleWith(new Map(), source);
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
  const replaced = new Map([
    [sample.project.id, projectId],
    [sample.project.root, project.root],
    [firstView.id, view?.id ?? ''],
  ]);
  let graph = sampleWith(replaced, source);
  const isThere = (id: Id) => id === project.root || id === view?.id;
  // Variants first, because others refer to them; the rest in the order of the short names.
  const order = (object: ModelObject) =>
    `${object.type === 'variant' ? 0 : 1}${keyOf(object) ?? ''}${object.id}`;
  const ownWay = [...graph.objects('view'), ...graph.objects('artifact')];
  for (const object of [...graph.objects()].sort((a, b) => compareText(order(a), order(b)))) {
    if (ownWay.includes(object)) continue;
    const { id, type } = object;
    const fields = fieldsOf(object);
    if (isThere(id)) await client.run('object.update', { id, patch: fields });
    else await client.run('object.create', { id, type, ...fields });
  }
  // The service alone gives an identifier to a file, so links come after them.
  const contents = loadSampleFiles();
  for (const artifact of [...graph.objects('artifact')].sort((a, b) =>
    compareText(order(a), order(b)),
  )) {
    const { path, url } = propsOf(artifact);
    if (typeof url === 'string') {
      const title = artifact.title as string;
      await client.run('artifact.addReference', { id: artifact.id, title, url });
    } else if (typeof path === 'string' && addFile) {
      const content = contents.get(path);
      if (!content) throw new Error(`The sample project has no file ${path}.`);
      replaced.set(artifact.id, await addFile(path, content));
    }
  }
  graph = sampleWith(replaced, source);
  // The links in one step, the structure first, because positions depend on it.
  const links = [...graph.links()].sort(
    (a, b) =>
      Number(b.type === STRUCTURE_RELATION) - Number(a.type === STRUCTURE_RELATION) ||
      compareText(a.id, b.id),
  );
  await client.run('batch', {
    commands: links.map((link) => ({ name: 'link.create', input: { ...link } satisfies Link })),
  });
  for (const object of graph.objects('view')) {
    const { nodes, ...props } = propsOf(object);
    const { id, type } = object;
    const fields = { ...fieldsOf(object), props };
    if (isThere(id)) await client.run('object.update', { id, patch: fields });
    else await client.run('object.create', { id, type, ...fields });
    if (nodes) await client.run('view.setNodes', { view: id, nodes });
  }
  return graph;
}
