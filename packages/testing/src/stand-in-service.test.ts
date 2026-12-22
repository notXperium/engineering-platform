import { defineCommand, kernelCommands } from '@platform/core/engine';
import {
  compareText,
  createGraph,
  isId,
  keyOf,
  propsOf,
  readProject,
  STRUCTURE_RELATION,
  writeProject,
  z,
  type Graph,
  type Id,
  type JsonObject,
  type JsonValue,
  type Link,
  type ModelObject,
} from '@platform/core/model';
import {
  checkServiceMessage,
  type CommandError,
  type Event,
  type Method,
  type MethodMap,
  type Snapshot,
  type TopicMap,
} from '@platform/protocol';
import { describe, expect, it } from 'vitest';
import { createChannelPair } from './channel-pair.ts';
import { referenceSchema } from './comparison-schema.ts';
import { createLargeProject } from './large-project.ts';
import { loadBrokenProject, loadSampleProject } from './sample-projects.ts';
import { createStandInService, type StandInServiceOptions } from './stand-in-service.ts';

type Answer<M extends Method> =
  | { readonly ok: true; readonly result: MethodMap[M]['result'] }
  | { readonly ok: false; readonly error: CommandError };

/**
 * The other end, the way a user interface does it: it only sends and receives
 * messages, and keeps a copy of the model that follows "session.changed".
 */
class Client {
  readonly events: Event[] = [];
  /** The topics of the events and the methods of the answers, as they came in. */
  readonly arrivals: string[] = [];
  readonly service;
  readonly #channel;
  readonly #waiting = new Map<number, { method: Method; settle: (answer: never) => void }>();
  #nextId = 1;
  sessionId = '';
  copy: Graph | undefined;
  rev = -1;

  constructor(options: StandInServiceOptions = {}) {
    const pair = createChannelPair();
    this.service = createStandInService(options);
    this.service.serve(pair.service);
    this.#channel = pair.client;
    this.#channel.onMessage((received) => {
      const checked = checkServiceMessage(received, (id) => this.#waiting.get(id)?.method);
      if (!checked.ok) throw new Error(JSON.stringify([received, checked.error]));
      const { message } = checked;
      if (message.kind === 'response') {
        const { id } = message;
        this.arrivals.push(`answer to ${this.#waiting.get(id)?.method ?? 'nothing'}`);
        const answer = message.ok
          ? { ok: true, result: message.result }
          : { ok: false, error: message.error };
        this.#waiting.get(id)?.settle(answer as never);
        this.#waiting.delete(id);
        return;
      }
      this.events.push(message);
      this.arrivals.push(message.topic);
      if (message.topic === 'session.changed') this.#follow(message.payload);
    });
  }

  ask<M extends Method>(method: M, params: MethodMap[M]['params']): Promise<Answer<M>> {
    return this.askAnything(method, params) as Promise<Answer<M>>;
  }

  askAnything(method: Method, params: unknown): Promise<Answer<Method>> {
    const id = this.#nextId++;
    return new Promise((settle) => {
      this.#waiting.set(id, { method, settle });
      this.#channel.send({ v: 1, kind: 'request', id, method, params });
    });
  }

  async get<M extends Method>(
    method: M,
    params: MethodMap[M]['params'],
  ): Promise<MethodMap[M]['result']> {
    const answer = await this.ask(method, params);
    if (!answer.ok) throw new Error(`${method}: ${JSON.stringify(answer.error)}`);
    return answer.result;
  }

  async refusal<M extends Method>(method: M, params: MethodMap[M]['params']) {
    const answer = await this.ask(method, params);
    return answer.ok ? undefined : answer.error;
  }

  async open(projectId: string): Promise<Snapshot> {
    const { sessionId, snapshot } = await this.get('projects.open', { projectId });
    this.sessionId = sessionId;
    this.copy = graphOf(snapshot);
    this.rev = snapshot.rev;
    return snapshot;
  }

  async run(name: string, input: JsonValue): Promise<MethodMap['session.execute']['result']> {
    return this.get('session.execute', { sessionId: this.sessionId, command: { name, input } });
  }

  async snapshot(): Promise<Snapshot> {
    return this.get('session.snapshot', { sessionId: this.sessionId });
  }

  topics(): string[] {
    return this.events.map(({ topic }) => topic);
  }

  #follow({ sessionId, rev, changes }: TopicMap['session.changed']): void {
    expect(sessionId).toBe(this.sessionId);
    expect(rev).toBe(this.rev + 1);
    this.rev = rev;
    for (const change of changes) {
      const { copy } = this;
      if (change.kind === 'project') this.copy = copy?.with({ project: change.after });
      else if (change.kind === 'object') {
        const { id, after } = change;
        this.copy = copy?.with(after ? { putObjects: [after] } : { deleteObjects: [id] });
      } else {
        const { id, after } = change;
        this.copy = copy?.with(after ? { putLinks: [after] } : { deleteLinks: [id] });
      }
    }
  }
}

type Phases = MethodMap['projects.create']['params']['phases'];

const graphOf = (snapshot: Snapshot): Graph => createGraph(snapshot);
const filesOf = (graph: Graph | undefined) => graph && writeProject(graph);

/** The fields that a command takes: everything but what the service gives by itself. */
function fieldsOf({ title, status, variants, props, description }: ModelObject): JsonObject {
  const fields = { title, status, variants, props, description };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

/** The sample project as a graph, with these identifiers in the place of others. */
function sampleWith(replaced: ReadonlyMap<Id, Id>): Graph {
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

const sample = sampleWith(new Map());
const [firstView] = sample.objects('view');
if (!firstView) throw new Error('The sample project has no view.');

describe('the sample project, built through the channel', () => {
  /** Follows docs/handmodell: only messages, only general commands. */
  async function build(client: Client): Promise<Graph> {
    const { projectId } = await client.get('projects.create', {
      title: sample.project.title as string,
      description: sample.project.description as string,
      viewTitle: firstView?.title as string,
      phases: sample.project.phases as unknown as Phases,
    });
    const { project, objects } = await client.open(projectId);
    const view = objects.find(({ type }) => type === 'view');
    // Three things exist already, with identifiers of their own.
    const graph = sampleWith(
      new Map([
        [sample.project.id, projectId],
        [sample.project.root, project.root],
        [firstView?.id ?? '', view?.id ?? ''],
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

  it('is the sample project afterwards, also when it is opened again', async () => {
    const client = new Client();
    const expected = await build(client);
    expect(client.rev).toBeGreaterThan(60);
    const built = await client.snapshot();
    expect(built.rev).toBe(client.rev);
    // Byte for byte, with all short names, positions and counters.
    expect(filesOf(graphOf(built))).toEqual(filesOf(expected));

    await client.get('projects.close', { sessionId: client.sessionId });
    const projectId = built.project.id;
    expect(await client.get('projects.list', null)).toEqual([
      {
        id: projectId,
        name: 'Tangara',
        formatVersion: 1,
        lastOpened: '2026-01-01T00:00:00Z',
        objectCount: sample.objects().length,
        backups: [],
      },
    ]);
    const past = { undo: { can: false }, redo: { can: false } };
    expect(await client.open(projectId)).toEqual({ ...built, rev: 0, ...past });
  });

  it('gives a copy that equals the model after every step, also of undo and redo', async () => {
    const client = new Client();
    await build(client);
    const { sessionId } = client;
    const compare = async () => {
      const snapshot = await client.snapshot();
      expect(client.rev).toBe(snapshot.rev);
      expect(filesOf(client.copy)).toEqual(filesOf(graphOf(snapshot)));
    };
    await compare();
    const { rev } = client;
    for (let step = 0; step < 15; step++) await client.get('session.undo', { sessionId });
    await compare();
    for (let step = 0; step < 15; step++) await client.get('session.redo', { sessionId });
    await compare();
    expect(client.rev).toBe(rev + 30);
    // "expect" in the client has checked that each event raises the revision by one.
    expect(client.topics().filter((topic) => topic === 'session.changed')).toHaveLength(client.rev);
  });
});

describe('a session', () => {
  async function openSample(options: StandInServiceOptions = {}) {
    const client = new Client({ projects: [{ files: loadSampleProject() }], ...options });
    await client.open(sample.project.id);
    return client;
  }
  const { root } = sample.project;

  it('tells what changed before it answers, with what can be undone', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const renamed = await client.run('object.update', { id: root, patch: { title: 'Player' } });
    expect(renamed).toEqual({ rev: 1, result: null });
    expect(client.arrivals).toEqual([
      'answer to projects.open',
      'session.changed',
      'session.saved',
      'answer to session.execute',
    ]);
    const label = { key: 'command.object.rename', params: { type: 'element' } };
    const changed = {
      sessionId,
      rev: 1,
      origin: 'user',
      label,
      changes: [{ kind: 'object', id: root, after: { ...sample.object(root), title: 'Player' } }],
      undo: { can: true, label },
      redo: { can: false },
    };
    expect(client.events[0]?.payload).toEqual(changed);
    expect(await client.get('session.undo', { sessionId })).toEqual({ rev: 2 });
    expect(client.arrivals.slice(4)).toEqual([
      'session.changed',
      'session.saved',
      'answer to session.undo',
    ]);
    expect(client.events[2]?.payload).toEqual({
      ...changed,
      rev: 2,
      origin: 'undo',
      changes: [{ kind: 'object', id: root, after: sample.object(root) }],
      undo: { can: false },
      redo: { can: true, label },
    });
  });

  it('says in every snapshot what can be undone and redone', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const none = { can: false };
    expect(await client.snapshot()).toMatchObject({ undo: none, redo: none });
    await client.run('project.update', { title: 'A' });
    await client.run('object.update', { id: root, patch: { title: 'B' } });
    await client.get('session.undo', { sessionId });
    const undo = { can: true, label: { key: 'command.project.rename' } };
    const redo = {
      can: true,
      label: { key: 'command.object.rename', params: { type: 'element' } },
    };
    expect(await client.snapshot()).toMatchObject({ undo, redo });
    // As a window does it that was loaded again.
    expect(await client.open(sample.project.id)).toMatchObject({ rev: 3, undo, redo });
  });

  it('sends no event if a command changes nothing, and keeps the revision', async () => {
    const client = await openSample();
    await client.run('object.update', { id: root, patch: { title: 'Player' } });
    const before = client.events.length;
    expect(await client.run('object.update', { id: root, patch: { title: 'Player' } })).toEqual({
      rev: 1,
      result: null,
    });
    expect(client.events).toHaveLength(before);
  });

  it('changes nothing when it refuses', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const before = await client.snapshot();
    const command = { name: 'object.update', input: { id: root, patch: { title: '' } } };
    expect(await client.refusal('session.execute', { sessionId, command })).toMatchObject({
      code: 'constraint',
      issues: [{ path: 'title', objectId: root }],
    });
    expect(
      await client.refusal('session.execute', { sessionId, command, baseRev: 5 }),
    ).toMatchObject({ code: 'conflict' });
    expect(await client.refusal('session.undo', { sessionId })).toMatchObject({
      code: 'constraint',
      message: { key: 'error.constraint.nothing-to-undo' },
    });
    expect(client.events).toEqual([]);
    expect(await client.snapshot()).toEqual(before);
  });

  it('runs a command that was made for the present revision', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const command = { name: 'project.update', input: { title: 'New' } };
    const params = { sessionId, command, baseRev: 0 };
    expect(await client.get('session.execute', params)).toMatchObject({ rev: 1 });
  });

  it('shows what commands would do, without doing it', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const [note] = sample.objects('note');
    if (!note) throw new Error('The sample project has no note.');
    const input = { ids: [note.id] };
    const commands = [{ name: 'object.delete', input }];
    const { changes, issues } = await client.get('session.preview', { sessionId, commands });
    expect(issues).toEqual([]);
    expect(changes[0]).toEqual({ kind: 'object', id: note.id, before: note, after: null });
    expect(changes.slice(1).map(({ kind }) => kind)).toEqual(
      sample.linksOf(note.id).map(() => 'link'),
    );
    const refused = [{ name: 'object.delete', input: { ids: [root] } }];
    expect(await client.get('session.preview', { sessionId, commands: refused })).toMatchObject({
      changes: [],
      issues: [{ code: 'root-element', objectId: root }],
    });
    expect(client.events).toEqual([]);
    expect((await client.snapshot()).rev).toBe(0);
  });

  it('finds objects by short name, title and text, and says where', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const title = sample.object(root)?.title as string;
    expect(await client.get('session.search', { sessionId, text: 'el-001' })).toEqual([
      { id: root, type: 'element', title, matches: [{ field: 'key', start: 0, length: 6 }] },
    ]);
    const all = await client.get('session.search', { sessionId, text: 'the' });
    expect(new Set(all.flatMap(({ matches }) => matches.map(({ field }) => field)))).toContain(
      'description',
    );
    const search = { sessionId, text: 'the', types: ['requirement'], limit: 1 };
    const some = await client.get('session.search', search);
    expect(some.map(({ type }) => type)).toEqual(['requirement']);
    expect(await client.get('session.search', { sessionId, text: ' ' })).toEqual([]);
  });

  it('keeps settings of this computer until the project is opened again', async () => {
    const client = await openSample();
    const key = 'ui';
    expect(await client.get('local.get', { sessionId: client.sessionId, key })).toBeNull();
    const value = { tabs: ['graph'] };
    await client.get('local.set', { sessionId: client.sessionId, key, value });
    await client.get('projects.close', { sessionId: client.sessionId });
    await client.open(sample.project.id);
    expect(await client.get('local.get', { sessionId: client.sessionId, key })).toEqual(value);
    await client.get('local.set', { sessionId: client.sessionId, key, value: null });
    expect(await client.get('local.get', { sessionId: client.sessionId, key })).toBeNull();
  });

  it('works with the schema, the commands and the rules that it is given', async () => {
    const crashes: unknown[] = [];
    const rename = defineCommand({
      name: 'probe.rename',
      module: 'probe',
      input: z.strictObject({ title: z.string() }),
      run(tx, { title }) {
        if (title === 'crash') throw new TypeError('secret');
        tx.patchProject({ title });
        return { was: tx.graph.project.id };
      },
      label: () => ({ key: 'command.probe.rename' }),
    });
    const client = await openSample({
      schema: { ...referenceSchema, metrics: [] },
      modules: [{ id: 'probe' }],
      commands: [...kernelCommands, rename],
      rules: [
        {
          id: 'probe.short-title',
          evaluate: ({ project: { id, title } }) =>
            title === 'X'
              ? [
                  {
                    rule: 'probe.short-title',
                    severity: 'info',
                    objects: [id],
                    message: { key: 'x' },
                  },
                ]
              : [],
        },
      ],
      onCrash: (cause) => crashes.push(cause),
    });
    const { sessionId } = client;
    expect((await client.snapshot()).schema.metrics).toEqual([]);
    expect(await client.get('session.findings', { sessionId })).toEqual([]);
    expect(await client.run('probe.rename', { title: 'X' })).toMatchObject({
      result: { was: sample.project.id },
    });
    expect(client.topics()).toEqual([
      'session.changed',
      'session.saved',
      'session.findingsChanged',
    ]);
    expect(await client.get('session.findings', { sessionId })).toMatchObject([
      { rule: 'probe.short-title' },
    ]);

    const command = { name: 'probe.rename', input: { title: 'crash' } };
    expect(await client.refusal('session.execute', { sessionId, command })).toEqual({
      code: 'internal',
      message: { key: 'error.internal' },
    });
    expect(crashes).toEqual([new TypeError('secret')]);
  });

  it('is one for all windows that show the project', async () => {
    const client = await openSample();
    const { sessionId } = client;
    await client.run('project.update', { title: 'New' });
    const again = await client.get('projects.open', { projectId: sample.project.id });
    expect(again).toMatchObject({ sessionId, snapshot: { rev: 1, project: { title: 'New' } } });
  });

  it('sends whatever else a test needs', async () => {
    const client = await openSample();
    const { sessionId } = client;
    const error = { code: 'internal', message: { key: 'error.store.disk-failed' } } as const;
    client.service.send('session.saveFailed', { sessionId, error });
    await client.snapshot();
    expect(client.events).toMatchObject([
      { topic: 'session.saveFailed', payload: { sessionId, error } },
    ]);
  });
});

describe('the projects', () => {
  it('start with the root element, the phases and a first view', async () => {
    const client = new Client();
    const { projectId } = await client.get('projects.create', {
      title: 'Lamp',
      modules: { hidden: ['requirements'] },
      viewTitle: 'System graph',
      phases: [
        { id: 'second', title: 'Second' },
        { id: 'first', title: 'First' },
      ],
    });
    const { project, objects, links } = await client.open(projectId);
    expect(project).toMatchObject({ title: 'Lamp', modules: { hidden: ['requirements'] } });
    expect(project.phases).toEqual([
      { id: 'second', title: 'Second' },
      { id: 'first', title: 'First' },
    ]);
    expect([project.id, project.root].every(isId)).toBe(true);
    expect(objects).toMatchObject([
      { id: project.root, type: 'element', key: 'EL-001', title: 'Lamp' },
      { type: 'view', title: 'System graph', props: { kind: 'graph' } },
    ]);
    expect(links).toEqual([]);
    const { result } = await client.run('object.create', { type: 'element', title: 'Bulb' });
    expect(result).toMatchObject({ key: 'EL-002' });
  });

  it.each([
    ['title', { title: ' Lamp' }],
    ['title', { title: 'L'.repeat(201) }],
    ['viewTitle', { viewTitle: 'two\nlines' }],
    ['phases.0.id', { phases: [{ id: 'Not valid', title: 'A' }] }],
  ])('do not start with a mistake: %s', async (path, wrong) => {
    const client = new Client();
    const init = { title: 'Lamp', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };
    expect(await client.refusal('projects.create', { ...init, ...wrong })).toMatchObject({
      code: 'invalid-input',
      message: { key: 'error.invalid-input.wrong-value', params: { field: path } },
      issues: [{ path, code: 'wrong-value' }],
    });
    expect(await client.get('projects.list', null)).toEqual([]);
  });

  it('are in the list with their backups, also those that cannot be opened', async () => {
    const files = loadSampleProject();
    const client = new Client({
      projects: [
        {
          files,
          lastOpened: '2026-12-01T08:00:00Z',
          backups: [{ id: 'b1', time: '2026-12-01T08:00:00Z', reason: 'daily', files }],
        },
        { files: loadBrokenProject('project-not-json'), folder: 'lamp' },
      ],
    });
    const objectCount = sample.objects().length;
    const time = '2026-12-01T08:00:00Z';
    expect(await client.get('projects.list', null)).toMatchObject([
      {
        name: 'Tangara',
        lastOpened: time,
        objectCount,
        backups: [{ id: 'b1', time, reason: 'daily', objectCount }],
      },
      { id: 'lamp', name: 'lamp', problem: { code: 'unreadable-file' }, backups: [] },
    ]);
    expect(await client.refusal('projects.open', { projectId: 'lamp' })).toMatchObject({
      message: { key: 'error.open-project.unreadable-file' },
    });
  });

  it('open although their daily backup failed, and say so once', async () => {
    const backupProblem = { code: 'disk-failed', message: { key: 'error.store.disk-failed' } };
    const client = new Client({ projects: [{ files: loadSampleProject(), backupProblem }] });
    const open = { projectId: sample.project.id };
    const opened = await client.get('projects.open', open);
    expect(opened.backupProblem).toEqual(backupProblem);
    // The session is there already; nothing was tried again.
    expect(await client.get('projects.open', open)).not.toHaveProperty('backupProblem');
  });

  it('are shown outside of the application, which only leaves a note', async () => {
    const client = new Client({ projects: [{ files: loadSampleProject() }] });
    const projectId = sample.project.id;
    const file = 'elements.jsonl';
    expect(await client.get('projects.reveal', { projectId })).toBeNull();
    expect(await client.get('projects.reveal', { projectId, file })).toBeNull();
    expect(client.service.revealed).toEqual([{ projectId }, { projectId, file }]);
  });

  it('go back to a backup, but not while they are open', async () => {
    const files = loadBrokenProject('project-not-json');
    const time = '2026-12-01T08:00:00Z';
    const backup = { id: 'b1', time, reason: 'daily', files: loadSampleProject() } as const;
    const client = new Client({ projects: [{ files, folder: 'lamp', backups: [backup] }] });
    const projectId = 'lamp';
    const restore = (backupId: string) => ({ projectId, backupId });
    expect(await client.refusal('projects.restoreBackup', restore('b2'))).toMatchObject({
      code: 'not-found',
    });
    await client.get('projects.restoreBackup', restore('b1'));
    const [entry] = await client.get('projects.list', null);
    expect(entry).toMatchObject({ name: 'Tangara', objectCount: sample.objects().length });
    expect(entry?.backups.map(({ reason }) => reason)).toEqual(['restore', 'daily']);
    await client.open(projectId);
    expect(await client.refusal('projects.restoreBackup', restore('b1'))).toMatchObject({
      code: 'conflict',
    });
  });

  it('disappear from the list, but not while they are open', async () => {
    const client = new Client({ projects: [{ files: loadSampleProject() }] });
    const projectId = sample.project.id;
    await client.open(projectId);
    const remove = { projectId, deleteFiles: true };
    expect(await client.refusal('projects.remove', remove)).toMatchObject({ code: 'conflict' });
    await client.get('projects.close', { sessionId: client.sessionId });
    await client.get('projects.remove', remove);
    expect(await client.get('projects.list', null)).toEqual([]);
    expect(await client.refusal('projects.open', { projectId })).toMatchObject({
      code: 'not-found',
    });
  });

  it('can be large', async () => {
    const files = writeProject(createLargeProject({ objects: 500, links: 1500 }));
    const client = new Client({ projects: [{ files }] });
    const [entry] = await client.get('projects.list', null);
    const { objects } = await client.open(entry?.id ?? '');
    expect(objects).toHaveLength(entry?.objectCount ?? 0);
  });
});

describe('every call', () => {
  const sessionId = 'unknown';
  it.each<{ [M in Method]: [M, MethodMap[M]['params']] }[Method]>([
    ['projects.open', { projectId: 'unknown' }],
    ['projects.remove', { projectId: 'unknown' }],
    ['projects.reveal', { projectId: 'unknown' }],
    ['projects.restoreBackup', { projectId: 'unknown', backupId: 'b' }],
    ['projects.close', { sessionId }],
    ['app.saveDiagnostics', { path: '/tmp/x', sessionId }],
    ['session.snapshot', { sessionId }],
    ['session.execute', { sessionId, command: { name: 'x', input: null } }],
    ['session.preview', { sessionId, commands: [] }],
    ['session.undo', { sessionId }],
    ['session.redo', { sessionId }],
    ['session.search', { sessionId, text: 'x' }],
    ['session.findings', { sessionId }],
    ['local.get', { sessionId, key: 'ui' }],
    ['local.set', { sessionId, key: 'ui', value: 1 }],
  ])('is refused for something unknown: %s', async (method, params) => {
    const answer = await new Client().askAnything(method, params);
    expect(answer).toMatchObject({ ok: false, error: { code: 'not-found' } });
  });

  it('is checked with the rules of the protocol', async () => {
    const client = new Client();
    expect(await client.askAnything('projects.create', { title: 'Lamp' })).toMatchObject({
      ok: false,
      error: {
        code: 'invalid-input',
        issues: [
          { path: 'viewTitle', code: 'missing' },
          { path: 'phases', code: 'missing' },
        ],
      },
    });
    expect(await client.askAnything('app.info', {})).toMatchObject({
      ok: false,
      error: { code: 'invalid-input' },
    });
  });

  it('that needs no project is answered', async () => {
    const client = new Client();
    expect(await client.get('app.info', null)).toMatchObject({ protocolVersion: 1 });
    expect(await client.get('app.saveDiagnostics', { path: '/tmp/x' })).toBeNull();
    expect(await client.get('projects.list', null)).toEqual([]);
  });
});

describe('for a test, the service', () => {
  const init = { title: 'Lamp', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };

  it('holds back a call, and everything after it, until it is let go', async () => {
    const client = new Client();
    const letGo = client.service.hold('projects.create');
    const created = client.get('projects.create', init);
    const listed = client.get('projects.list', null);
    for (let turn = 0; turn < 10; turn++) await Promise.resolve();
    expect(client.arrivals).toEqual([]);
    letGo();
    const { projectId } = await created;
    expect(await listed).toMatchObject([{ id: projectId }]);
    expect(client.arrivals).toEqual(['answer to projects.create', 'answer to projects.list']);
    await client.get('projects.create', init);
  });

  it('lets the next call of a method fail, and nothing happens', async () => {
    const client = new Client();
    const error = { code: 'internal', message: { key: 'error.store.disk-failed' } } as const;
    client.service.failNext('projects.create', error);
    expect(await client.get('projects.list', null)).toEqual([]);
    expect(await client.refusal('projects.create', init)).toEqual(error);
    expect(await client.get('projects.list', null)).toEqual([]);
    await client.get('projects.create', init);
    expect(await client.get('projects.list', null)).toHaveLength(1);
  });
});
