// What a service has to do, seen through the protocol. The real one and the one
// for tests of the user interface go through the same tests, so a test of the
// user interface says something about the application (05-teststrategie.md, T5).

import {
  createGraph,
  FORMAT_VERSION,
  isId,
  writeProject,
  type Graph,
  type Id,
  type JsonValue,
} from '@platform/core/model';
import type { Channel, Method, MethodMap, Snapshot } from '@platform/protocol';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fixedId } from './fixed-ports.ts';
import { ProtocolClient } from './protocol-client.ts';
import { buildSampleProject, sampleWith } from './sample-over-protocol.ts';
import { loadBrokenProject, loadSampleProject } from './sample-projects.ts';
import type { StandInProject } from './stand-in-projects.ts';

export interface ServicePlace {
  /** A new window. */
  connect(): Channel;
  /** So much time passes that everything is written that waits for it. */
  passTime(): void;
}

/** Starts a service on a computer with these projects. The modules are those of the application. */
export type StartService = (
  projects: readonly (StandInProject & { readonly folder: string })[],
) => Promise<ServicePlace>;

const sample = sampleWith();
const { id: sampleId, root } = sample.project;
const sampleProject = { files: loadSampleProject(), folder: `tangara-${sampleId.slice(-6)}` };
const graphOf = (snapshot: Snapshot): Graph => createGraph(snapshot);
const filesOf = (graph: Graph | undefined) => graph && writeProject(graph);
const none = { can: false };

export function describeServiceContract(
  name: string,
  start: StartService,
  options: { readonly timeout?: number } = {},
): void {
  const begin = async (projects: readonly (StandInProject & { folder: string })[] = []) => {
    const place = await start(projects);
    const client = new ProtocolClient(place.connect());
    const isSaved = () => client.eventsAbout('session.saved').some(({ rev }) => rev === client.rev);
    const saved = async () => {
      place.passTime();
      await client.until(isSaved);
    };
    return { place, client, saved };
  };
  const beginWithSample = async () => {
    const begun = await begin([sampleProject]);
    await begun.client.open(sampleId);
    return { ...begun, sessionId: begun.client.sessionId };
  };
  const compare = async (client: ProtocolClient): Promise<void> => {
    const snapshot = await client.snapshot();
    expect(client.rev).toBe(snapshot.rev);
    expect(filesOf(client.copy)).toEqual(filesOf(graphOf(snapshot)));
  };

  describe(`the service ${name}`, options, () => {
    describe('with the sample project, built through the protocol', () => {
      it('shows it byte for byte, also after it was closed and opened again', async () => {
        const { client } = await begin();
        const expected = await buildSampleProject(client);
        const built = await client.snapshot();
        expect(filesOf(graphOf(built))).toEqual(filesOf(expected));
        await client.close();
        const projectId = built.project.id;
        expect(await client.get('projects.list', null)).toMatchObject([
          {
            id: projectId,
            name: 'Tangara',
            formatVersion: FORMAT_VERSION,
            lastOpened: '2026-01-01T00:00:00Z',
            objectCount: 60,
            // From the first opening, when there was hardly anything in it.
            backups: [{ reason: 'daily', time: '2026-01-01T00:00:00Z', objectCount: 2 }],
          },
        ]);
        expect(await client.open(projectId)).toEqual({ ...built, rev: 0, undo: none, redo: none });
      });

      it('gives a copy that equals the model, also after undo and redo', async () => {
        const { client } = await begin();
        await buildSampleProject(client);
        const { sessionId, rev } = client;
        await compare(client);
        for (let step = 0; step < 15; step++) await client.get('session.undo', { sessionId });
        await compare(client);
        for (let step = 0; step < 15; step++) await client.get('session.redo', { sessionId });
        await compare(client);
        // The client has checked that each event raises the revision by one.
        expect(client.rev).toBe(rev + 30);
        expect(client.eventsAbout('session.changed')).toHaveLength(client.rev);
      });
    });

    describe('for any sequence of commands', () => {
      it('gives a copy that equals a new snapshot, and the project opens with it', async () => {
        await fc.assert(
          fc.asyncProperty(fc.array(anyStep, { minLength: 1, maxLength: 25 }), async (steps) => {
            const { client } = await beginWithSample();
            for (const step of steps) await takeStep(client, step);
            await compare(client);
            const last = filesOf(client.copy);
            await client.close();
            expect(filesOf(graphOf(await client.open(sampleId)))).toEqual(last);
          }),
          { seed: 20261222, numRuns: 20 },
        );
      });
    });

    describe('a session', () => {
      it('tells what changed before it answers, and that it is saved after', async () => {
        const { client, sessionId, saved } = await beginWithSample();
        const renamed = await client.run('object.update', { id: root, patch: { title: 'Player' } });
        expect(renamed).toEqual({ rev: 1, result: null });
        await saved();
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
          changes: [
            { kind: 'object', id: root, after: { ...sample.object(root), title: 'Player' } },
          ],
          undo: { can: true, label },
          redo: none,
        };
        expect(client.eventsAbout('session.changed')).toEqual([changed]);
        expect(client.eventsAbout('session.saved')).toEqual([{ sessionId, rev: 1 }]);
        expect(await client.get('session.undo', { sessionId })).toEqual({ rev: 2 });
        const undone = {
          ...changed,
          rev: 2,
          origin: 'undo',
          changes: [{ kind: 'object', id: root, after: sample.object(root) }],
          undo: none,
          redo: { can: true, label },
        };
        expect(client.eventsAbout('session.changed')[1]).toEqual(undone);
        expect(await client.get('session.redo', { sessionId })).toEqual({ rev: 3 });
        expect(client.eventsAbout('session.changed')[2]).toEqual({
          ...changed,
          rev: 3,
          origin: 'redo',
        });
      });

      // 02-befehle.md, section 8, rule 7.
      it('has told all changes of the model when it answers, but not that they are saved', async () => {
        const { place, client, sessionId } = await beginWithSample();
        const { arrivals } = client;
        const since = async (action: () => Promise<unknown>) => {
          const start = arrivals.length;
          await action();
          // What the service still has to say about the call comes before the next answer.
          await client.snapshot();
          return arrivals.slice(start, -1);
        };
        const create = () => client.run('element.create', { title: 'Loose' });
        const told = await since(create);
        expect(told.slice(0, 2)).toEqual(['session.changed', 'answer to session.execute']);
        for (const way of ['undo', 'redo'] as const) {
          const [first, second] = await since(() => client.get(`session.${way}`, { sessionId }));
          expect([first, second]).toEqual(['session.changed', `answer to session.${way}`]);
        }
        // When somebody asks for it, the answer waits until everything is written.
        const saving = await since(() => client.get('session.save', { sessionId }));
        expect(saving.slice(-2)).toEqual(['session.saved', 'answer to session.save']);
        await create();
        place.passTime();
        await client.close();
        expect(arrivals.at(-1)).toBe('answer to projects.close');
        expect(client.eventsAbout('session.saved').at(-1)?.rev).toBe(client.rev);
      });

      it('says in every snapshot what can be undone and redone', async () => {
        const { client, sessionId } = await beginWithSample();
        await client.run('project.update', { title: 'A' });
        await client.run('object.update', { id: root, patch: { title: 'B' } });
        await client.get('session.undo', { sessionId });
        const undo = { can: true, label: { key: 'command.project.rename' } };
        const redo = {
          can: true,
          label: { key: 'command.object.rename', params: { type: 'element' } },
        };
        expect(await client.snapshot()).toMatchObject({ undo, redo });
      });

      it('sends no event if a command changes nothing, and keeps the revision', async () => {
        const { client, saved } = await beginWithSample();
        await client.run('object.update', { id: root, patch: { title: 'Player' } });
        await saved();
        const before = client.events.length;
        expect(await client.run('object.update', { id: root, patch: { title: 'Player' } })).toEqual(
          { rev: 1, result: null },
        );
        await client.snapshot();
        expect(client.events).toHaveLength(before);
      });

      it('changes nothing when it refuses', async () => {
        const { client, sessionId } = await beginWithSample();
        const before = await client.snapshot();
        const command = { name: 'object.update', input: { id: root, patch: { title: '' } } };
        expect(await client.refusal('session.execute', { sessionId, command })).toMatchObject({
          code: 'constraint',
          issues: [{ path: 'title', objectId: root }],
        });
        expect(await client.refusal('session.execute', { sessionId, command, baseRev: 5 })).toEqual(
          { code: 'conflict', message: { key: 'error.conflict.outdated' } },
        );
        for (const way of ['undo', 'redo'] as const) {
          expect(await client.refusal(`session.${way}`, { sessionId })).toMatchObject({
            code: 'constraint',
            message: { key: `error.constraint.nothing-to-${way}` },
          });
        }
        expect(client.events).toEqual([]);
        expect(await client.snapshot()).toEqual(before);
      });

      it('runs a command that was made for the present revision', async () => {
        const { client, sessionId } = await beginWithSample();
        const command = { name: 'project.update', input: { title: 'New' } };
        expect(await client.get('session.execute', { sessionId, command, baseRev: 0 })).toEqual({
          rev: 1,
          result: null,
        });
      });

      it('works on its calls in the order in which they came', async () => {
        const { client, sessionId } = await beginWithSample();
        const execute = (title: string) =>
          client.get('session.execute', {
            sessionId,
            command: { name: 'project.update', input: { title } },
          });
        const answers = await Promise.all([
          execute('A'),
          client.snapshot(),
          execute('B'),
          client.get('session.undo', { sessionId }),
          client.snapshot(),
          client.get('projects.close', { sessionId }),
          client.refusal('session.snapshot', { sessionId }),
        ]);
        expect(answers).toMatchObject([
          { rev: 1 },
          { rev: 1, project: { title: 'A' } },
          { rev: 2 },
          { rev: 3 },
          { rev: 3, project: { title: 'A' } },
          null,
          { code: 'not-found', message: { key: 'error.not-found.session' } },
        ]);
      });

      it('shows what commands would do, without doing it', async () => {
        const { client, sessionId } = await beginWithSample();
        const [note] = sample.objects('note');
        if (!note) throw new Error('The sample project has no note.');
        const commands = [{ name: 'object.delete', input: { ids: [note.id] } }];
        const { changes, issues } = await client.get('session.preview', { sessionId, commands });
        expect(issues).toEqual([]);
        expect(changes[0]).toEqual({ kind: 'object', id: note.id, before: note, after: null });
        expect(changes).toHaveLength(1 + sample.linksOf(note.id).length);
        const refused = [{ name: 'object.delete', input: { ids: [root] } }];
        expect(await client.get('session.preview', { sessionId, commands: refused })).toMatchObject(
          { changes: [], issues: [{ code: 'root-element', objectId: root }] },
        );
        expect(client.events).toEqual([]);
        expect((await client.snapshot()).rev).toBe(0);
      });

      it('tells when the findings are others', async () => {
        const { client, sessionId } = await beginWithSample();
        expect(await client.get('session.findings', { sessionId })).toEqual([]);
        await client.run('project.update', { title: 'New' });
        const { result } = await client.run('element.create', { title: 'Loose' });
        await client.event('session.findingsChanged');
        const { id } = result as { readonly id: Id };
        const [finding, ...others] = await client.get('session.findings', { sessionId });
        expect(others).toEqual([]);
        expect(finding).toMatchObject({ severity: 'warning', objects: [id] });
        await client.get('session.undo', { sessionId });
        await client.event('session.findingsChanged', 2);
        expect(await client.get('session.findings', { sessionId })).toEqual([]);
        expect(client.eventsAbout('session.findingsChanged')).toHaveLength(2);
      });

      it('tells every window that the findings are others, also if one has asked at once', async () => {
        const { place, client, sessionId } = await beginWithSample();
        const other = new ProtocolClient(place.connect());
        await other.open(sampleId);
        await Promise.all([
          client.run('element.create', { title: 'Loose' }),
          client.get('session.findings', { sessionId }),
        ]);
        await other.event('session.findingsChanged');
        expect(await other.get('session.findings', { sessionId })).toHaveLength(1);
      });

      it('saves at once when it is asked to, and says so before it answers', async () => {
        const { client, sessionId } = await beginWithSample();
        await client.run('project.update', { title: 'New' });
        expect(await client.get('session.save', { sessionId })).toBeNull();
        expect(client.eventsAbout('session.saved').at(-1)).toEqual({ sessionId, rev: 1 });
        expect(client.arrivals.at(-1)).toBe('answer to session.save');
        // Also if everything was saved before.
        const before = client.eventsAbout('session.saved').length;
        await client.get('session.save', { sessionId });
        expect(client.eventsAbout('session.saved')).toHaveLength(before + 1);
      });

      it('keeps settings of this computer until the project is opened again', async () => {
        const { client, sessionId } = await beginWithSample();
        const key = 'ui';
        expect(await client.get('local.get', { sessionId, key })).toBeNull();
        const value = { tabs: ['graph'], '10': null, '9': 'ä' };
        await client.get('local.set', { sessionId, key, value });
        await client.close();
        await client.open(sampleId);
        const again = { sessionId: client.sessionId, key };
        expect(await client.get('local.get', again)).toEqual(value);
        await client.get('local.set', { ...again, value: null });
        expect(await client.get('local.get', again)).toBeNull();
        expect(client.events).toEqual([]);
      });

      it.each(['lock', 'state', 'device', 'files-index', 'NUL'])(
        'takes no setting with the name %s',
        async (key) => {
          const { client, sessionId } = await beginWithSample();
          const error = { code: 'invalid-input', message: { key: 'error.store.invalid-name' } };
          expect(await client.refusal('local.get', { sessionId, key })).toEqual(error);
          expect(await client.refusal('local.set', { sessionId, key, value: 1 })).toEqual(error);
        },
      );

      it('is one for all windows that show the project, and tells all of them', async () => {
        const { place, client, sessionId } = await beginWithSample();
        await client.run('project.update', { title: 'New' });
        const other = new ProtocolClient(place.connect());
        expect(await other.open(sampleId)).toMatchObject({ rev: 1, project: { title: 'New' } });
        expect(other.sessionId).toBe(sessionId);
        await client.run('project.update', { title: 'Newer' });
        await compare(other);
        // It closes for both.
        await other.close();
        expect(await client.refusal('session.snapshot', { sessionId })).toMatchObject({
          code: 'not-found',
        });
      });
    });

    describe('the search', () => {
      const search = async (what: Omit<MethodMap['session.search']['params'], 'sessionId'>) => {
        const { client, sessionId } = await beginWithSample();
        return client.get('session.search', { sessionId, ...what });
      };

      it('finds an object by its short name, with the best one first', async () => {
        const title = sample.object(root)?.title;
        const [first] = await search({ text: ' el-001 ' });
        expect(first).toEqual({
          id: root,
          type: 'element',
          title,
          matches: [{ field: 'key', start: 0, length: 6 }],
        });
      });

      it('finds every object by its title and by a part of its text', async () => {
        const { client, sessionId } = await beginWithSample();
        for (const { id, title, description } of sample.objects()) {
          for (const [field, text] of Object.entries({ title, description })) {
            if (typeof text !== 'string') continue;
            const part = field === 'title' ? text : text.slice(3, 40).trim();
            const hits = await client.get('session.search', { sessionId, text: part });
            const hit = hits.find((each) => each.id === id);
            const match = hit?.matches.find((each) => each.field === field);
            const { start = 0, length = 0 } = match ?? {};
            expect(text.slice(start, start + length).toLowerCase()).toBe(part.toLowerCase());
          }
        }
      });

      it('gives titles before descriptions, and the start of a word before its middle', async () => {
        const hits = await search({ text: 'power' });
        const places = hits.map(({ matches, title }) => {
          const isInTitle = matches.some(({ field }) => field === 'title');
          return isInTitle ? (/\bpower/i.test(title) ? 'word' : 'title') : 'description';
        });
        expect(new Set(places).size).toBeGreaterThan(1);
        expect(places).toEqual([...places].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
      });
      const order = ['word', 'title', 'description'];

      it('keeps to the types and the number that are asked for', async () => {
        const some = await search({ text: 'the', types: ['requirement'], limit: 1 });
        expect(some.map(({ type }) => type)).toEqual(['requirement']);
        expect(await search({ text: ' ' })).toEqual([]);
        expect(await search({ text: 'gyroscope' })).toEqual([]);
      });

      it('names the place in the text as it is, also behind a letter that gets longer', async () => {
        const { client, sessionId } = await beginWithSample();
        await client.run('object.update', { id: root, patch: { title: 'İİ Zebra' } });
        const hits = await client.get('session.search', { sessionId, text: 'zebra' });
        expect(hits.map(({ matches }) => matches)).toEqual([
          [{ field: 'title', start: 3, length: 5 }],
        ]);
      });

      it('leaves out what belongs to a hidden module', async () => {
        const { client, sessionId } = await beginWithSample();
        const text = 'req-001';
        expect(await client.get('session.search', { sessionId, text })).toHaveLength(1);
        await client.run('project.setModules', { hidden: ['requirements'] });
        expect(await client.get('session.search', { sessionId, text })).toEqual([]);
      });
    });

    describe('the projects', () => {
      const init = {
        title: 'Lamp',
        viewTitle: 'System graph',
        phases: [
          { id: 'second', title: 'Second' },
          { id: 'first', title: 'First' },
        ],
      };

      it('start with the root element, the phases and a first view', async () => {
        const { client } = await begin();
        const modules = { hidden: ['requirements'] };
        const { projectId } = await client.get('projects.create', { ...init, modules });
        const [entry] = await client.get('projects.list', null);
        expect(entry).toEqual({
          id: projectId,
          name: 'Lamp',
          formatVersion: FORMAT_VERSION,
          objectCount: 2,
          backups: [],
        });
        const { project, objects, links } = await client.open(projectId);
        expect(project).toEqual({
          formatVersion: FORMAT_VERSION,
          id: projectId,
          title: 'Lamp',
          root: project.root,
          phases: init.phases,
          modules,
          counters: { EL: 1 },
        });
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
        const { client } = await begin();
        const message = { key: 'error.invalid-input.wrong-value', params: { field: path } };
        expect(await client.refusal('projects.create', { ...init, ...wrong })).toEqual({
          code: 'invalid-input',
          message,
          issues: [{ path, code: 'wrong-value', message }],
        });
        expect(await client.get('projects.list', null)).toEqual([]);
      });

      it.each([
        ['unknown-module', 'gadgets'],
        ['module-not-hideable', 'architecture'],
      ])('take only modules that can be hidden: %s', async (code, module) => {
        const { client } = await begin();
        const modules = { hidden: [module] };
        expect(await client.refusal('projects.create', { ...init, modules })).toMatchObject({
          code: 'constraint',
          issues: [{ code, path: 'hidden.0', message: { params: { module } } }],
        });
        expect(await client.get('projects.list', null)).toEqual([]);
      });

      const time = '2025-12-01T08:00:00Z';
      const backup = {
        id: '2025-12-01T08-00-00Z-daily',
        time,
        reason: 'daily',
        files: loadSampleProject(),
      } as const;
      const damaged = { ...sampleProject, files: loadBrokenProject('project-not-json') };

      it('are in the list with their backups, also those that cannot be opened', async () => {
        const { client } = await begin([
          { ...sampleProject, lastOpened: time, backups: [backup] },
          { files: loadBrokenProject('project-not-json'), folder: 'lamp' },
        ]);
        const entries = await client.get('projects.list', null);
        const { id, reason } = backup;
        const message = {
          key: 'error.open-project.unreadable-file',
          params: { file: 'project.json' },
        };
        expect(entries.find((entry) => entry.id === sampleId)).toEqual({
          id: sampleId,
          name: 'Tangara',
          formatVersion: FORMAT_VERSION,
          lastOpened: time,
          objectCount: 60,
          backups: [{ id, time, reason, objectCount: 60 }],
        });
        expect(entries.find((entry) => entry.id !== sampleId)).toEqual({
          id: 'lamp',
          name: 'lamp',
          problem: { code: 'unreadable-file', message },
          backups: [],
        });
        expect(await client.refusal('projects.open', { projectId: 'lamp' })).toEqual({
          code: 'internal',
          message,
        });
      });

      it('say in the list that they are open, for as long as they are', async () => {
        const { client } = await begin([
          sampleProject,
          { files: loadBrokenProject('project-not-json'), folder: 'lamp' },
        ]);
        const open = async () =>
          (await client.get('projects.list', null))
            .filter((entry) => 'isOpen' in entry)
            .map(({ id, isOpen }) => [id, isOpen]);
        expect(await open()).toEqual([]);
        await client.open(sampleId);
        const { sessionId } = client;
        expect(await open()).toEqual([[sampleId, true]]);
        // Whoever opens it because of that gets the same session, not a second one.
        expect(await client.get('projects.open', { projectId: sampleId })).toMatchObject({
          sessionId,
        });
        await client.close();
        expect(await open()).toEqual([]);
      });

      it('are in the list in the order of their ids', async () => {
        const { client } = await begin([
          { files: loadBrokenProject('project-not-json'), folder: 'b' },
          { files: loadBrokenProject('project-not-json'), folder: 'c' },
          { ...sampleProject, folder: 'z' },
          { files: loadBrokenProject('project-not-json'), folder: '0' },
        ]);
        await client.get('projects.create', init);
        const ids = (await client.get('projects.list', null)).map(({ id }) => id);
        expect(ids).toHaveLength(5);
        expect(ids).toEqual([...ids].sort());
      });

      it('go back to a backup, after a copy of what is there now', async () => {
        const { client } = await begin([{ ...damaged, backups: [backup] }]);
        const restore = (backupId: string) => ({ projectId: sampleId, backupId });
        expect(await client.refusal('projects.restoreBackup', restore('b2'))).toEqual({
          code: 'not-found',
          message: { key: 'error.store.unknown-backup' },
        });
        // The backup knows the id that the damaged file does not tell any more.
        expect(await client.get('projects.list', null)).toMatchObject([
          { id: sampleId, name: damaged.folder, problem: { code: 'unreadable-file' } },
        ]);
        await client.get('projects.restoreBackup', restore(backup.id));
        const [entry] = await client.get('projects.list', null);
        expect(entry).toMatchObject({ name: 'Tangara', objectCount: 60 });
        expect(entry?.backups).toMatchObject([
          { id: '2026-01-01T00-00-00Z-restore', reason: 'restore' },
          { id: backup.id },
        ]);
        expect(filesOf(graphOf(await client.open(sampleId)))).toEqual(filesOf(sample));
        expect(await client.refusal('projects.restoreBackup', restore(backup.id))).toEqual({
          code: 'conflict',
          message: { key: 'error.store.project-in-use' },
        });
        // And back again, with the copy.
        await client.close();
        await client.get('projects.restoreBackup', restore(entry?.backups[0]?.id ?? ''));
        expect(await client.get('projects.list', null)).toMatchObject([
          { problem: { code: 'unreadable-file' } },
        ]);
      });

      it.each([[true], [false]])(
        'disappear from the list, but not while they are open (files as well: %s)',
        async (deleteFiles) => {
          const { client } = await beginWithSample();
          const remove = { projectId: sampleId, ...(deleteFiles && { deleteFiles }) };
          expect(await client.refusal('projects.remove', remove)).toEqual({
            code: 'conflict',
            message: { key: 'error.store.project-in-use' },
          });
          await client.close();
          expect(await client.get('projects.remove', remove)).toBeNull();
          expect(await client.get('projects.list', null)).toEqual([]);
        },
      );

      it('are shown outside of the application, open or not, with a file that is there', async () => {
        const { client } = await begin([sampleProject]);
        const reveal = (file?: string) =>
          client.ask('projects.reveal', { projectId: sampleId, ...(file && { file }) });
        const good = { ok: true, result: null };
        const lookAround = async () => {
          for (const file of [undefined, 'elements.jsonl', 'project.json', 'schema.json']) {
            expect(await reveal(file)).toEqual(good);
          }
          for (const file of ['gadgets.jsonl', 'constructor', 'toString', '__proto__']) {
            expect(await reveal(file)).toEqual({
              ok: false,
              error: { code: 'not-found', message: { key: 'error.not-found.file' } },
            });
          }
        };
        await lookAround();
        await client.open(sampleId);
        await lookAround();
      });
    });

    describe('a project with damaged lines', () => {
      const openBroken = async (broken: string) => {
        const begun = await begin([{ files: loadBrokenProject(broken), folder: 'broken' }]);
        const [entry] = await begun.client.get('projects.list', null);
        await begun.client.open(entry?.id ?? '');
        return { ...begun, sessionId: begun.client.sessionId };
      };

      it('names the lines where they stand after a command, and tells that they moved', async () => {
        const { client, sessionId } = await openBroken('line-not-json');
        const lines = async () =>
          (await client.get('session.findings', { sessionId })).map(({ source }) => source?.line);
        const before = await lines();
        const parent = client.copy?.project.root ?? '';
        await client.run('element.create', { title: 'New', parent });
        await client.event('session.findingsChanged');
        expect(await lines()).toEqual([6]);
        expect(before).not.toEqual([6]);
        expect(client.eventsAbout('session.reloaded')).toEqual([]);
        expect(await client.snapshot()).toMatchObject({ undo: { can: true } });
      });

      it('is loaded again when a command brings a line back, and says why', async () => {
        const { client, sessionId } = await openBroken('two-parents');
        const [child] = client.copy?.objectsWithKey('EL-003') ?? [];
        const [other] = client.copy?.objectsWithKey('EL-004') ?? [];
        const { rev } = await client.run('element.move', { id: child?.id ?? '', parent: null });
        expect(client.arrivals.slice(2, 5)).toEqual([
          'session.changed',
          'session.reloaded',
          'answer to session.execute',
        ]);
        const { snapshot, ...event } = await client.event('session.reloaded');
        expect(event).toEqual({ sessionId, reason: 'damaged-lines' });
        expect(snapshot).toMatchObject({ rev, undo: none, redo: none });
        const parents = client.copy?.linksOf(child?.id ?? '', {
          type: 'contains',
          direction: 'in',
        });
        expect(parents?.map(({ source }) => source)).toEqual([other?.id]);
        await compare(client);
      });
    });

    describe('every call', () => {
      const sessionId = 'unknown';
      const projectId = fixedId(1);
      it.each<{ [M in Method]: [M, MethodMap[M]['params']] }[Method]>([
        ['projects.open', { projectId }],
        ['projects.remove', { projectId }],
        ['projects.remove', { projectId, deleteFiles: true }],
        ['projects.reveal', { projectId }],
        ['projects.restoreBackup', { projectId, backupId: 'b' }],
        ['projects.close', { sessionId }],
        ['app.saveDiagnostics', { sessionId }],
        ['session.snapshot', { sessionId }],
        ['session.execute', { sessionId, command: { name: 'x', input: null } }],
        ['session.preview', { sessionId, commands: [] }],
        ['session.undo', { sessionId }],
        ['session.redo', { sessionId }],
        ['session.save', { sessionId }],
        ['session.search', { sessionId, text: 'x' }],
        ['session.findings', { sessionId }],
        ['local.get', { sessionId, key: 'ui' }],
        ['local.set', { sessionId, key: 'ui', value: 1 }],
      ])('is refused for something unknown: %s', async (method, params) => {
        const { client } = await begin();
        const key =
          params && 'sessionId' in params
            ? 'error.not-found.session'
            : 'error.store.unknown-project';
        expect(await client.askAnything(method, params)).toEqual({
          ok: false,
          error: { code: 'not-found', message: { key } },
        });
      });

      it('is checked with the rules of the protocol', async () => {
        const { client } = await begin();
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
      });

      it('that needs no project is answered', async () => {
        const { client } = await begin();
        expect(await client.get('app.info', null)).toMatchObject({
          formatVersion: FORMAT_VERSION,
          protocolVersion: 1,
        });
        expect(await client.get('app.saveDiagnostics', {})).toEqual({ saved: true });
        expect(await client.get('projects.list', null)).toEqual([]);
        expect(await client.refusal('app.saveDiagnostics', { includeProject: true })).toMatchObject(
          {
            code: 'invalid-input',
            issues: [{ path: 'sessionId', code: 'missing' }],
          },
        );
      });
    });
  });
}

/** What to do next, chosen by numbers, because it depends on what is there. */
export interface Step {
  readonly way: number;
  readonly one: number;
  readonly two: number;
  readonly title: string;
}

/** Some of the commands are refused. That must do no harm either. */
export const anyStep: fc.Arbitrary<Step> = fc.record({
  way: fc.nat(11),
  one: fc.nat(10_000),
  two: fc.nat(10_000),
  title: fc.string({ minLength: 1, maxLength: 8 }),
});

function callFor(
  { way, one, two, title }: Step,
  graph: Graph | undefined,
): 'session.undo' | 'session.redo' | 'session.save' | { name: string; input: JsonValue } {
  const nth = (number: number, type?: string): Id => {
    const objects = graph?.objects(type) ?? [];
    return objects[number % Math.max(objects.length, 1)]?.id ?? '';
  };
  const link = graph?.links()[one % Math.max(graph.links().length, 1)]?.id ?? '';
  const element = nth(one, 'element');
  switch (way) {
    case 0:
    case 1:
      return 'session.undo';
    case 2:
      return 'session.redo';
    case 3:
      return { name: 'element.create', input: { title, parent: element } };
    case 4:
      return { name: 'element.move', input: { id: element, parent: nth(two, 'element') } };
    case 5:
      return { name: 'element.move', input: { id: element, parent: null } };
    case 6:
      return {
        name: 'element.delete',
        input: { id: element, children: two % 2 === 0 ? 'lift' : 'delete' },
      };
    case 7:
      return { name: 'object.update', input: { id: nth(one), patch: { title } } };
    case 8:
      return { name: 'link.delete', input: { ids: [link] } };
    case 9:
      return {
        name: 'link.create',
        input: { type: 'relates-to', source: nth(one), target: nth(two) },
      };
    case 10:
      return { name: 'project.update', input: { title } };
    default:
      return 'session.save';
  }
}

/** Does it in the project that is open there. */
export async function takeStep(client: ProtocolClient, step: Step): Promise<void> {
  const { sessionId } = client;
  const call = callFor(step, client.copy);
  if (typeof call === 'string') await client.ask(call, { sessionId });
  else await client.ask('session.execute', { sessionId, command: call });
}
