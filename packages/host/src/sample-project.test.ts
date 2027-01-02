// Builds the whole sample project (docs/handmodell/projekt) with nothing but
// commands, starting from an empty project with only the device in it.

import {
  composeSchema,
  createGraph,
  descriptionOf,
  keyOf,
  propsOf,
  readProject,
  statusOf,
  titleOf,
  variantsOf,
  type Graph,
  type Id,
  type JsonObject,
  type JsonValue,
  type Link,
  type ModelObject,
} from '@platform/core/model';
import { CommandBench, fixedId, loadSampleProject } from '@platform/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { moduleEngines, moduleModels } from './modules.ts';

const commands = moduleEngines.flatMap((engine) => engine.commands ?? []);

function openSample(): Graph {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  const read = readProject(loadSampleProject(), composed.schema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

const sample = openSample();

/** What "projects.create" leaves behind: the project and its root element. */
function emptyProject(): Graph {
  const { formatVersion, title, phases } = sample.project;
  const root = fixedId(900_001);
  return createGraph({
    schema: sample.schema,
    project: {
      formatVersion,
      id: fixedId(900_000),
      title: title ?? null,
      root,
      phases: phases ?? null,
      counters: { EL: 1 },
    },
    objects: [{ id: root, type: 'element', key: 'EL-001', title: title ?? null }],
  });
}

/** Short names are the same in both projects, identifiers are not. */
const nameOf = (object: ModelObject): string => keyOf(object) ?? titleOf(object) ?? object.id;

/** The value with every identifier replaced. */
function renamed(value: JsonValue, replace: (id: Id) => string): JsonValue {
  const text = JSON.stringify(value).replace(/\b[0-9A-HJKMNP-TV-Z]{26}\b/g, replace);
  return JSON.parse(text) as JsonValue;
}

class Builder {
  readonly bench = new CommandBench({ graph: emptyProject(), commands, modules: moduleModels });
  readonly used = new Set<string>();
  readonly #newIds = new Map<Id, Id>([[sample.project.root, fixedId(900_001)]]);

  run(name: string, input: Readonly<Record<string, unknown>>): Id {
    // As a client sends it: fields without a value are not there at all.
    const { result } = this.bench.run(name, input);
    this.used.add(name);
    return (result as { readonly id?: Id } | undefined)?.id ?? '';
  }

  /** The new identifier of something in the sample project. */
  id(old: Id): Id {
    const id = this.#newIds.get(old);
    if (id === undefined) throw new Error(`${old} is not there yet.`);
    return id;
  }

  created(old: Id, id: Id): void {
    this.#newIds.set(old, id);
  }

  /** What the object holds, with the new identifiers. */
  fields(object: ModelObject) {
    return {
      title: titleOf(object),
      description: descriptionOf(object),
      status: statusOf(object),
      variants: object.variants && variantsOf(object)?.map((id) => this.id(id)),
      props: renamed(propsOf(object), (id) => this.id(id)) as JsonObject,
    };
  }

  create(object: ModelObject): void {
    this.created(
      object.id,
      this.run('object.create', { type: object.type, ...this.fields(object) }),
    );
  }

  link({ type, source, target, ...link }: Link): void {
    const variants = (link.variants as readonly Id[] | undefined)?.map((id) => this.id(id));
    const ends = { source: this.id(source), target: this.id(target) };
    this.run('link.create', { type, ...ends, variants, props: link.props });
  }
}

const byKey = (type: string): readonly ModelObject[] =>
  [...sample.objects(type)].sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'en'));

const linksFrom = (id: Id, type: string): readonly Link[] =>
  sample.linksOf(id, { type, direction: 'out' });

/** Relations for which the modules have commands of their own. */
const ownWays = new Set(['contains', 'connects', 'derives-from', 'concerns']);

function build(): Builder {
  const builder = new Builder();
  const run = builder.run.bind(builder);
  run('project.update', { description: sample.project.description });
  for (const variant of byKey('variant')) builder.create(variant);

  for (const element of byKey('element')) {
    const { title, description, variants, props } = builder.fields(element);
    const fields = { description, variants, props };
    if (element.id === sample.project.root) {
      run('object.update', { id: builder.id(element.id), patch: fields });
      continue;
    }
    const [parent] = sample.linksOf(element.id, { type: 'contains', direction: 'in' });
    const input = { title, ...fields, parent: parent && builder.id(parent.source) };
    builder.created(element.id, run('element.create', input));
  }
  for (const each of byKey('function')) builder.create(each);

  for (const each of byKey('interface')) {
    const { title, props, description } = builder.fields(each);
    const [first, second, ...others] = linksFrom(each.id, 'connects');
    if (!first || !second) throw new Error(`${nameOf(each)} has fewer than two ends.`);
    const ends = { from: builder.id(first.target), to: builder.id(second.target) };
    const id = run('interface.connect', { title, ...ends, ...props });
    builder.created(each.id, id);
    if (description !== undefined) run('object.update', { id, patch: { description } });
    for (const end of [first, second]) {
      const made = builder.bench.graph
        .linksOf(id, { type: 'connects', direction: 'out' })
        .find(({ target }) => target === builder.id(end.target));
      if (end.props) run('link.update', { id: made?.id, patch: { props: end.props } });
    }
    for (const end of others) builder.link(end);
  }

  for (const requirement of byKey('requirement')) {
    const [origin] = linksFrom(requirement.id, 'derives-from');
    if (!origin) {
      builder.create(requirement);
      continue;
    }
    const { title, props, description, status } = builder.fields(requirement);
    const from = builder.id(origin.target);
    const id = run('requirement.derive', { from, title, props, description });
    builder.created(requirement.id, id);
    run('object.update', { id, patch: { status } });
  }

  for (const note of sample.objects('note')) {
    const { title, description, props } = builder.fields(note);
    const about = linksFrom(note.id, 'concerns').map(({ target }) => builder.id(target));
    const id = run('note.create', { text: `${title}\n${description}`, about, date: props['date'] });
    builder.created(note.id, id);
  }

  // What is on the disk, the service has found out before; here it is only believed.
  for (const artifact of byKey('artifact')) {
    const { title, props } = builder.fields(artifact);
    const { kind, ...others } = props;
    const isFile = kind === 'file';
    const id = isFile
      ? run('artifact.register', others)
      : run('artifact.addReference', { title, kind, ...others });
    builder.created(artifact.id, id);
  }

  for (const link of sample.links()) if (!ownWays.has(link.type)) builder.link(link);

  // Positions come last: a new end or parent would drop them again.
  for (const view of sample.objects('view')) {
    const { title, props } = builder.fields(view);
    const { nodes, ...others } = props;
    const id = run('object.create', { type: 'view', title, props: others });
    builder.created(view.id, id);
    if (nodes) run('view.setNodes', { view: id, nodes });
  }
  return builder;
}

/** Everything in a project, with names in the place of identifiers. */
function contentOf(graph: Graph) {
  const replace = (id: Id): string => {
    const object = graph.object(id);
    return object ? nameOf(object) : id;
  };
  const plain = (record: ModelObject | Link): JsonValue =>
    renamed({ ...record, id: null }, replace);
  const sorted = (records: readonly (ModelObject | Link)[]): readonly string[] =>
    records.map((record) => JSON.stringify(plain(record), (_, value) => sortKeys(value))).sort();
  return {
    project: renamed({ ...graph.project, id: null }, replace),
    objects: sorted(graph.objects()),
    links: sorted(graph.links()),
  };
}

/** Positions stand in the order of identifiers, which differs; names give one order. */
function sortKeys(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)));
}

describe('the sample project, built with commands', () => {
  let built: Builder;
  beforeAll(() => {
    built = build();
  });

  it('is the same as the files, by short name, title, properties and links', () => {
    const { graph } = built.bench;
    expect(graph.objects()).toHaveLength(70);
    expect(graph.links()).toHaveLength(121);
    expect(contentOf(graph)).toEqual(contentOf(sample));
  });

  it('needs the commands that create something in one step', () => {
    const own = ['element.create', 'interface.connect', 'note.create', 'requirement.derive'];
    expect([...built.used]).toEqual(expect.arrayContaining(own));
  });
});
