import { defineCommand, kernelCommands } from '@platform/core/engine';
import {
  createGraph,
  FORMAT_VERSION,
  isId,
  writeProject,
  z,
  type Graph,
} from '@platform/core/model';
import type { Method, MethodMap, Snapshot } from '@platform/protocol';
import { describe, expect, it } from 'vitest';
import { createChannelPair } from './channel-pair.ts';
import { referenceSchema } from './comparison-schema.ts';
import { createLargeProject } from './large-project.ts';
import { ProtocolClient } from './protocol-client.ts';
import { buildSampleProject, sampleWith } from './sample-over-protocol.ts';
import { loadBrokenProject, loadSampleProject, loadSampleWithoutFiles } from './sample-projects.ts';
import {
  createStandInService,
  type StandInService,
  type StandInServiceOptions,
} from './stand-in-service.ts';

/** A window with a service of its own. */
class Client extends ProtocolClient {
  readonly service: StandInService;

  constructor(options: StandInServiceOptions = {}) {
    const pair = createChannelPair();
    const service = createStandInService(options);
    service.serve(pair.service);
    super(pair.client);
    this.service = service;
  }
}

const graphOf = (snapshot: Snapshot): Graph => createGraph(snapshot);
const filesOf = (graph: Graph | undefined) => graph && writeProject(graph);

const sample = sampleWith(new Map(), loadSampleWithoutFiles());

describe('the sample project, built through the channel', () => {
  it('is the sample project afterwards, also when it is opened again', async () => {
    const client = new Client();
    const expected = await buildSampleProject(client);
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
        formatVersion: FORMAT_VERSION,
        lastOpened: '2026-01-01T00:00:00Z',
        objectCount: sample.objects().length,
        // Opening makes a copy the first time on a day, like the store.
        backups: [
          {
            id: '2026-01-01T00-00-00Z-daily',
            time: '2026-01-01T00:00:00Z',
            reason: 'daily',
            objectCount: 2,
          },
        ],
      },
    ]);
    const past = { undo: { can: false }, redo: { can: false } };
    expect(await client.open(projectId)).toEqual({ ...built, rev: 0, ...past });
  });

  it('gives a copy that equals the model after every step, also of undo and redo', async () => {
    const client = new Client();
    await buildSampleProject(client);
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
      'answer to session.execute',
      'session.saved',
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
      'answer to session.undo',
      'session.saved',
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
      'session.findingsChanged',
      'session.saved',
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
    const objectCount = sampleWith().objects().length;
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
    expect(entry).toMatchObject({ name: 'Tangara', objectCount: sampleWith().objects().length });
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
    ['app.saveDiagnostics', { sessionId }],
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
    expect(await client.get('app.saveDiagnostics', {})).toEqual({ saved: true });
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

  it('refuses to close or to save when a test wants it, and closes without what is unsaved', async () => {
    const client = new Client({ projects: [{ files: loadSampleProject() }] });
    await client.open(sample.project.id);
    const { sessionId } = client;
    const unsaved = {
      code: 'conflict',
      message: { key: 'error.conflict.unsaved-changes' },
    } as const;
    client.service.failNext('projects.close', unsaved);
    expect(await client.refusal('projects.close', { sessionId })).toEqual(unsaved);
    const failed = { code: 'internal', message: { key: 'error.store.disk-failed' } } as const;
    client.service.failNext('session.save', failed);
    expect(await client.refusal('session.save', { sessionId })).toEqual(failed);
    expect(await client.snapshot()).toMatchObject({ rev: 0 });
    await client.get('projects.close', { sessionId, discardUnsaved: true });
    expect(await client.refusal('session.snapshot', { sessionId })).toMatchObject({
      code: 'not-found',
    });
  });
});
