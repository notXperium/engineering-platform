// What every store has to do, whatever it keeps the projects on. The store on
// the disk and the one in memory go through the same tests, so a test of the
// service with the one in memory says something about the other
// (05-teststrategie.md, T5).

import path from 'node:path';
import { createGraph, dataFilePath, writeProject, type ProjectFiles } from '@platform/core/model';
import type {
  OpenedProject,
  ProjectEntry,
  ProjectStore,
  StoreProblem,
  StoreResult,
} from '@platform/core/ports';
import type { Disk, Processes, ProjectFormat } from '@platform/store';
import { describe, expect, it } from 'vitest';
import { referenceSchema } from './comparison-schema.ts';
import { createFixedClock, fixedId, type FixedClock } from './fixed-ports.ts';
import { fixedProcesses } from './memory-store.ts';
import { loadBrokenProject, loadEdgeCases, loadSampleProject } from './sample-projects.ts';

export interface StartOptions {
  readonly clock: FixedClock;
  /** Default: the process the tests run in. */
  readonly processes?: Processes;
  readonly format?: ProjectFormat;
}

export interface StorePlace {
  /** The data folder. It need not be there yet, and nothing else stands beside it. */
  readonly folder: string;
  /** To look at the files and to change them behind the back of the store. */
  readonly disk: Disk;
  /** Starts an application with this data folder. Several can run at the same time. */
  start(options: StartOptions): ProjectStore;
}

export function valueOf<T>(result: StoreResult<T>): T {
  if (result.ok) return result.value;
  const { problem } = result;
  // A mistake in the program is best seen where it happened.
  if (problem.code === 'unexpected' && problem.cause instanceof Error) throw problem.cause;
  throw new Error(`Unexpected problem: ${JSON.stringify(problem)}`);
}

export function problemOf(result: StoreResult<unknown>): StoreProblem['code'] | undefined {
  return result.ok ? undefined : result.problem.code;
}

/** Every file below a folder, with its bytes as text. */
export async function allFiles(disk: Disk, folder: string): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const { name, isFolder } of await disk.list(folder)) {
    const place = path.join(folder, name);
    if (isFolder) {
      const inside = await allFiles(disk, place);
      for (const [key, text] of Object.entries(inside)) files[`${name}/${key}`] = text;
    } else {
      files[name] = Buffer.from((await disk.read(place)) ?? []).toString('latin1');
    }
  }
  return files;
}

const notes = dataFilePath('notes');
const elements = dataFilePath('elements');
const links = dataFilePath('links');

/** What one test works with. No other test has any of it. */
interface World {
  readonly place: StorePlace;
  readonly clock: FixedClock;
  readonly store: ProjectStore;
  /** Creates a project the way the service does and closes it again. */
  readonly add: (files?: ProjectFiles) => Promise<string>;
  readonly addAndOpen: (files?: ProjectFiles) => Promise<OpenedProject>;
  readonly onlyEntry: () => Promise<ProjectEntry>;
  /** The folder ".platform" of the only project. */
  readonly modelFolder: () => Promise<string>;
  /** Changes a file of the only project behind the back of the store. */
  readonly change: (file: string, text: string | undefined) => Promise<void>;
}

function createWorld(place: StorePlace): World {
  const clock = createFixedClock('2026-03-01T08:00:00Z');
  const store = place.start({ clock });
  const add = async (files = loadEdgeCases()): Promise<string> => {
    const handle = valueOf(await store.create({ files }));
    await store.close(handle);
    return handle.projectId;
  };
  const modelFolder = async (): Promise<string> => {
    const projects = path.join(place.folder, 'projects');
    const [folder] = await place.disk.list(projects);
    return path.join(projects, folder?.name ?? '', '.platform');
  };
  return {
    place,
    clock,
    store,
    add,
    addAndOpen: async (files) => valueOf(await store.open(await add(files))),
    onlyEntry: async () => {
      const [entry, ...others] = await store.list();
      if (!entry || others.length > 0) throw new Error(`${others.length + 1} projects`);
      return entry;
    },
    modelFolder,
    change: async (file, text) => {
      const target = path.join(await modelFolder(), file);
      if (text === undefined) await place.disk.remove(target);
      else await place.disk.write(target, Buffer.from(text));
    },
  };
}

/**
 * "timeout" is for each test, in milliseconds. A test that exceeds it goes on
 * in the background. So every test makes its own world in its first line, and
 * nothing is kept in variables that several tests see.
 */
export function describeStoreContract(
  name: string,
  makePlace: () => Promise<StorePlace>,
  options: { readonly timeout?: number } = {},
): void {
  const begin = async (): Promise<World> => createWorld(await makePlace());

  describe(`a project store (${name})`, options, () => {
    describe('creating, listing and opening', () => {
      it('knows no projects at first', async () => {
        const { place, store } = await begin();
        expect(await store.list()).toEqual([]);
        expect(problemOf(await store.open(fixedId(1)))).toBe('unknown-project');
        expect(await allFiles(place.disk, place.folder)).toEqual({});
      });

      it('gives back the files a project was created with', async () => {
        const { addAndOpen } = await begin();
        const files = loadSampleProject();
        const opened = await addAndOpen(files);
        expect(opened.files).toEqual(files);
        expect(opened.graph.objects()).toHaveLength(60);
        expect(opened.findings).toEqual([]);
        expect(opened).not.toHaveProperty('rootReplacement');
        expect(opened).not.toHaveProperty('backupProblem');
      });

      it('lists a project with what the list shows', async () => {
        const { clock, store, add } = await begin();
        const id = await add(loadSampleProject());
        const entry = {
          id,
          name: 'Tangara',
          formatVersion: 1,
          objectCount: 60,
          backups: [],
        };
        expect(await store.list()).toEqual([entry]);
        clock.set('2026-03-02T09:30:00Z');
        valueOf(await store.open(id));
        const backup = {
          id: '2026-03-02T09-30-00Z-daily',
          time: '2026-03-02T09:30:00Z',
          reason: 'daily',
          objectCount: 60,
        };
        expect(await store.list()).toEqual([
          { ...entry, lastOpened: '2026-03-02T09:30:00Z', backups: [backup] },
        ]);
      });

      it.each([
        '{"lastOpened":"yesterday"}',
        '{"lastOpened":"2026-02-30T08:00:00Z"}',
        '{"lastOpened":"2026-03-01"}',
        '{"lastOpened":""}',
        '{"lastOpened":5}',
        '{"lastOpened":',
      ])('leaves out when a project was opened if state.json says: %s', async (text) => {
        const { store, addAndOpen, onlyEntry, change } = await begin();
        const { handle } = await addAndOpen();
        await store.close(handle);
        const { lastOpened, ...others } = await onlyEntry();
        expect(lastOpened).toBe('2026-03-01T08:00:00Z');
        await change('local/state.json', text);
        expect(await onlyEntry()).toEqual(others);
      });

      it('writes nothing for the list', async () => {
        const { place, store, add } = await begin();
        await add();
        const before = await allFiles(place.disk, place.folder);
        await store.list();
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
      });

      it('changes only files of this computer when a project is opened', async () => {
        const { place, store, add, onlyEntry, modelFolder } = await begin();
        await add();
        const before = await allFiles(place.disk, await modelFolder());
        await store.open((await onlyEntry()).id);
        const after = await allFiles(place.disk, await modelFolder());
        const added = Object.keys(after).filter((file) => after[file] !== before[file]);
        expect(added.sort()).toEqual(['local/lock', 'local/state.json']);
        expect(after).toMatchObject(before);
      });

      it('names the folder after the title and the id, and keeps it for good', async () => {
        const { place, store, addAndOpen, onlyEntry } = await begin();
        const root = fixedId(2);
        const project = {
          formatVersion: 1,
          id: fixedId(40),
          title: 'Prüf­stand: Größe No. 3',
          root,
        };
        const graph = createGraph({
          schema: referenceSchema,
          project: { ...project, phases: [{ id: 'concept', title: 'Concept' }] },
          objects: [{ id: root, type: 'element', key: 'EL-001', title: 'Device' }],
        });
        const { handle } = await addAndOpen(writeProject(graph));
        const folders = await place.disk.list(path.join(place.folder, 'projects'));
        expect(folders).toEqual([{ name: 'pruf-stand-gro-e-no-3-000018', isFolder: true }]);
        const renamed = graph.with({ project: { ...graph.project, title: 'Another' } });
        const written = { 'project.json': writeProject(renamed)['project.json'] };
        valueOf(await store.write(handle, written));
        expect(await place.disk.list(path.join(place.folder, 'projects'))).toEqual(folders);
        expect((await onlyEntry()).name).toBe('Another');
      });

      it('creates no project twice and none that cannot be read', async () => {
        const { store, add } = await begin();
        const id = await add();
        const again = await store.create({ files: loadEdgeCases() });
        expect(problemOf(again)).toBe('project-exists');
        const broken = await store.create({ files: { 'project.json': '{}' } });
        expect(problemOf(broken)).toBe('invalid-project');
        expect((await store.list()).map((entry) => entry.id)).toEqual([id]);
      });

      it.each([
        '../outside.jsonl',
        '../../../outside.txt',
        'data/../../outside.jsonl',
        'data/..\\..\\outside.jsonl',
        'data/a:b.jsonl',
        'data/con.jsonl',
        '/outside.txt',
        'local/lock',
        'local/state.json',
        'pending.json',
        '.hidden',
        'other.json',
        'data/more/notes.jsonl',
        'project.json.next',
      ])('neither creates nor writes a file with the name %s', async (file) => {
        const { place, store, addAndOpen } = await begin();
        const before = await allFiles(place.disk, path.dirname(place.folder));
        const created = await store.create({ files: { ...loadEdgeCases(), [file]: '{}\n' } });
        expect(problemOf(created)).toBe('invalid-name');
        expect(await allFiles(place.disk, path.dirname(place.folder))).toEqual(before);
        expect(await store.list()).toEqual([]);

        const { handle } = await addAndOpen();
        const opened = await allFiles(place.disk, path.dirname(place.folder));
        expect(problemOf(await store.write(handle, { [file]: '{}\n' }))).toBe('invalid-name');
        expect(await allFiles(place.disk, path.dirname(place.folder))).toEqual(opened);
      });

      it('counts a new project as open until it is closed', async () => {
        const { store, onlyEntry } = await begin();
        const handle = valueOf(await store.create({ files: loadEdgeCases() }));
        expect(problemOf(await store.open(handle.projectId))).toBe('project-in-use');
        expect(await onlyEntry()).not.toHaveProperty('lastOpened');
        valueOf(await store.write(handle, { [notes]: undefined }));
        await store.close(handle);
        const opened = valueOf(await store.open(handle.projectId));
        expect(opened.files).not.toHaveProperty([notes]);
      });
    });

    describe('writing', () => {
      it('writes the files that changed and leaves the others', async () => {
        const { store, addAndOpen } = await begin();
        const { handle, files } = await addAndOpen();
        const changed = {
          [elements]: files[elements]?.replace('"title":"', '"title":"Changed: '),
          [links]: undefined,
          [notes]: '',
        };
        valueOf(await store.write(handle, changed));
        await store.close(handle);
        const expected = Object.entries({ ...files, ...changed }).filter(([, text]) => text);
        const opened = valueOf(await store.open(handle.projectId));
        expect(opened.files).toEqual(Object.fromEntries(expected));
      });

      it('creates a file that was not there', async () => {
        const { store, addAndOpen } = await begin();
        const all = loadEdgeCases();
        const others = Object.entries(all).filter(([file]) => file !== notes);
        const { handle } = await addAndOpen(Object.fromEntries(others));
        valueOf(await store.write(handle, { [notes]: all[notes] }));
        expect(valueOf(await store.reload(handle)).files).toEqual(all);
      });

      it('leaves nothing behind but the files of the project', async () => {
        const { place, store, addAndOpen, modelFolder } = await begin();
        const { handle, files } = await addAndOpen();
        valueOf(await store.write(handle, { [notes]: undefined }));
        await store.close(handle);
        const left = Object.keys(await allFiles(place.disk, await modelFolder()));
        const expected = Object.keys(files).filter((file) => file !== notes);
        expect(left.sort()).toEqual([...expected, 'local/state.json'].sort());
      });

      it('writes one after the other, in the order of the calls', async () => {
        const { store, addAndOpen } = await begin();
        const { handle, files } = await addAndOpen();
        const texts = ['A', 'B', 'C'].map((title) =>
          files[notes]?.replace(/"title":"[^"]*"/, `"title":"${title}"`),
        );
        const results = texts.map((text) => store.write(handle, { [notes]: text }));
        for (const result of await Promise.all(results)) valueOf(result);
        expect(valueOf(await store.reload(handle)).files[notes]).toBe(texts[2]);
      });

      it.each([
        ['out of the folder', '../outside.jsonl', 'x'],
        ['a place of its own', 'other.json', '{}'],
        ['a folder in the data', 'data/more/notes.jsonl', 'x'],
        ['the files of this computer', 'local/state.json', '{}'],
        ['no project.json', 'project.json', undefined],
        ['an empty schema.json', 'schema.json', ''],
      ])('refuses a wrong name: %s', async (_, file, text) => {
        const { place, store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        const before = await allFiles(place.disk, place.folder);
        const result = await store.write(handle, { [notes]: undefined, [file]: text });
        expect(problemOf(result)).toBe('invalid-name');
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
      });

      it('never touches a data file the schema does not know', async () => {
        const { store, addAndOpen } = await begin();
        const unknown = 'data/tasks.jsonl';
        const files = { ...loadEdgeCases(), [unknown]: '{"id":"of a newer application"}\n' };
        const { handle, findings } = await addAndOpen(files);
        const keys = findings.map(({ message }) => message.key);
        expect(keys).toContain('finding.unknown-file');
        expect(problemOf(await store.write(handle, { [unknown]: undefined }))).toBe('invalid-name');
        valueOf(await store.write(handle, { [notes]: undefined }));
        expect(valueOf(await store.reload(handle)).files[unknown]).toBe(files[unknown]);
      });
    });

    describe('changes from outside', () => {
      it('finds nothing after opening and after writing', async () => {
        const { store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        expect(valueOf(await store.checkForChanges(handle))).toBe(false);
        valueOf(await store.write(handle, { [notes]: undefined }));
        expect(valueOf(await store.checkForChanges(handle))).toBe(false);
      });

      it.each([
        ['a file it is not about to write', links, '\n'],
        ['a file it is about to write', notes, '\n'],
        ['a file that is gone', 'data/variants.jsonl', undefined],
        ['a new file', 'data/later.jsonl', '{}\n'],
        ['project.json', 'project.json', '{}'],
      ])('does not write over %s', async (_, file, text) => {
        const { place, store, addAndOpen, change } = await begin();
        const { handle, files } = await addAndOpen();
        let calls = 0;
        store.onExternalChange(handle, () => calls++);
        const added = text === undefined ? undefined : (files[file] ?? '') + text;
        await change(file, added);
        const before = await allFiles(place.disk, place.folder);
        expect(problemOf(await store.write(handle, { [notes]: undefined }))).toBe(
          'changed-outside',
        );
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
        expect(calls).toBe(1);
      });

      it('takes a file that was written again with the same content for unchanged', async () => {
        const { store, addAndOpen, change } = await begin();
        const { handle, files } = await addAndOpen();
        await change(links, files[links]);
        expect(valueOf(await store.checkForChanges(handle))).toBe(false);
        valueOf(await store.write(handle, { [notes]: undefined }));
      });

      it('tells every listener once, until the project is loaded again', async () => {
        const { store, addAndOpen, change } = await begin();
        const { handle, files } = await addAndOpen();
        const calls: string[] = [];
        const stop = store.onExternalChange(handle, () => calls.push('first'));
        store.onExternalChange(handle, () => calls.push('second'));
        await change(notes, undefined);
        expect(valueOf(await store.checkForChanges(handle))).toBe(true);
        expect(valueOf(await store.checkForChanges(handle))).toBe(true);
        expect(problemOf(await store.write(handle, { [links]: undefined }))).toBe(
          'changed-outside',
        );
        expect(calls).toEqual(['first', 'second']);

        const reloaded = valueOf(await store.reload(handle));
        expect(reloaded.handle).toBe(handle);
        expect(reloaded.files).not.toHaveProperty([notes]);
        valueOf(await store.write(handle, { [notes]: files[notes] }));
        stop();
        await change(notes, undefined);
        expect(valueOf(await store.checkForChanges(handle))).toBe(true);
        expect(calls).toEqual(['first', 'second', 'second']);
      });

      it('keeps the project open if it cannot be loaded again', async () => {
        const { store, addAndOpen, change } = await begin();
        const { handle, files } = await addAndOpen();
        await change('project.json', '{"title":');
        expect(problemOf(await store.reload(handle))).toBe('unreadable-file');
        expect(problemOf(await store.write(handle, { [notes]: undefined }))).toBe(
          'changed-outside',
        );
        await change('project.json', files['project.json']);
        expect(valueOf(await store.reload(handle)).files).toEqual(files);
      });
    });

    describe('backups', () => {
      it('makes a copy when asked, and puts it back in place', async () => {
        const { clock, store, addAndOpen, onlyEntry } = await begin();
        const { handle, files } = await addAndOpen();
        clock.set('2026-03-01T10:00:00Z');
        valueOf(await store.checkpoint(handle, 'migration'));
        const later = { [notes]: undefined, [links]: files[links]?.split('\n', 1)[0] };
        valueOf(await store.write(handle, later));
        await store.close(handle);

        clock.set('2026-03-01T11:00:00Z');
        valueOf(await store.restoreBackup(handle.projectId, '2026-03-01T10-00-00Z-migration'));
        const { backups } = await onlyEntry();
        expect(backups.map(({ id }) => id)).toEqual([
          '2026-03-01T11-00-00Z-restore',
          '2026-03-01T10-00-00Z-migration',
          '2026-03-01T08-00-00Z-daily',
        ]);
        const opened = valueOf(await store.open(handle.projectId));
        expect(opened.files).toEqual(files);
        await store.close(opened.handle);

        // The state from before is a backup as well.
        valueOf(await store.restoreBackup(handle.projectId, '2026-03-01T11-00-00Z-restore'));
        const again = valueOf(await store.open(handle.projectId));
        expect(again.files).not.toHaveProperty([notes]);
      });

      it('counts the objects in each copy', async () => {
        const { store, addAndOpen, onlyEntry } = await begin();
        const { handle, graph } = await addAndOpen();
        valueOf(await store.write(handle, { [elements]: undefined, [links]: undefined }));
        valueOf(await store.checkpoint(handle, 'restore'));
        const all = graph.objects().length;
        const counts = (await onlyEntry()).backups.map(({ objectCount }) => objectCount);
        expect(counts).toEqual([all - graph.objects('element').length, all]);
      });

      it('gives two copies of the same second different names', async () => {
        const { clock, store, addAndOpen, onlyEntry } = await begin();
        const { handle } = await addAndOpen();
        valueOf(await store.checkpoint(handle, 'migration'));
        valueOf(await store.checkpoint(handle, 'migration'));
        const { backups } = await onlyEntry();
        expect(backups.map(({ id }) => id)).toEqual([
          '2026-03-01T08-00-00Z-migration-3',
          '2026-03-01T08-00-00Z-migration-2',
          '2026-03-01T08-00-00Z-daily',
        ]);
        // Also if the clock has been set back in between.
        clock.set('2026-03-02T08:00:00Z');
        valueOf(await store.checkpoint(handle, 'migration'));
        clock.set('2026-03-01T08:00:00Z');
        valueOf(await store.checkpoint(handle, 'daily'));
        expect((await onlyEntry()).backups.map(({ id }) => id).slice(0, 2)).toEqual([
          '2026-03-02T08-00-00Z-migration',
          '2026-03-01T08-00-00Z-daily-4',
        ]);
      });

      it.each([
        ['with milliseconds', '2026-03-02T09:30:15.123Z', '2026-03-02T09:30:15Z'],
        ['with the distance to UTC', '2026-03-03T00:30:15+01:00', '2026-03-02T23:30:15Z'],
      ])('understands a clock that tells the time %s', async (_, told, time) => {
        const { clock, store, add, onlyEntry } = await begin();
        const id = await add();
        clock.set(told);
        const { handle } = valueOf(await store.open(id));
        valueOf(await store.checkpoint(handle, 'migration'));
        await store.close(handle);
        const { backups, lastOpened } = await onlyEntry();
        expect(backups.map((backup) => backup.time)).toEqual([time, time]);
        expect(lastOpened).toBe(time);
        const daily = backups.find(({ reason }) => reason === 'daily');
        valueOf(await store.restoreBackup(id, daily?.id ?? ''));
      });

      it('makes a daily copy the first time on a day, and keeps the last 14', async () => {
        const { clock, store, add, onlyEntry } = await begin();
        const id = await add();
        const open = async (time: string): Promise<void> => {
          clock.set(time);
          await store.close(valueOf(await store.open(id)).handle);
        };
        await open('2026-03-01T00:00:00Z');
        await open('2026-03-01T23:59:59Z');
        const handle = valueOf(await store.open(id)).handle;
        valueOf(await store.checkpoint(handle, 'migration'));
        valueOf(await store.checkpoint(handle, 'restore'));
        await store.close(handle);
        for (let day = 2; day <= 20; day++) {
          await open(`2026-03-${String(day).padStart(2, '0')}T12:00:00Z`);
          await open(`2026-03-${String(day).padStart(2, '0')}T13:00:00Z`);
        }
        const { backups } = await onlyEntry();
        const daily = backups.filter(({ reason }) => reason === 'daily');
        expect(daily.map(({ time }) => time.slice(8, 13))).toEqual(
          Array.from({ length: 14 }, (_, index) => `${String(20 - index).padStart(2, '0')}T12`),
        );
        const others = backups.filter(({ reason }) => reason !== 'daily');
        expect(others.map(({ reason }) => reason).sort()).toEqual(['migration', 'restore']);
      });

      it('does not restore what it does not know, nor a project that is open', async () => {
        const { place, store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        const daily = '2026-03-01T08-00-00Z-daily';
        const before = await allFiles(place.disk, place.folder);
        expect(problemOf(await store.restoreBackup(handle.projectId, daily))).toBe(
          'project-in-use',
        );
        for (const id of ['2026-03-01T09-00-00Z-daily', '..', '', `../${handle.projectId}`]) {
          expect(problemOf(await store.restoreBackup(handle.projectId, id))).toBe('unknown-backup');
        }
        expect(problemOf(await store.restoreBackup(fixedId(99), daily))).toBe('unknown-project');
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
      });
    });

    describe('damaged projects', () => {
      it.each([
        ['is missing', undefined, 'missing-file'],
        ['is no JSON', '{"formatVersion":1,', 'unreadable-file'],
        ['is not one', '[]', 'unreadable-file'],
        ['has no version', '{}', 'invalid-project'],
        ['is of a newer application', '{"formatVersion":2}', 'newer-format'],
      ])('lists a project whose project.json %s, and writes nothing', async (_, text, code) => {
        const { place, store, addAndOpen, onlyEntry, change } = await begin();
        const { handle } = await addAndOpen();
        await store.close(handle);
        await change('project.json', text);
        const before = await allFiles(place.disk, place.folder);
        const entry = await onlyEntry();
        expect(entry).toMatchObject({
          id: handle.projectId,
          problem: { code, message: { key: `error.open-project.${code}` } },
          backups: [{ reason: 'daily' }],
        });
        expect(entry).not.toHaveProperty('objectCount');
        expect(problemOf(await store.open(handle.projectId))).toBe(code);
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
      });

      it.each(['project.json', 'schema.json'])('repairs %s with a backup', async (file) => {
        const { store, addAndOpen, onlyEntry, change } = await begin();
        const { handle, files } = await addAndOpen();
        await store.close(handle);
        await change(file, 'no JSON');
        const { id, problem, backups } = await onlyEntry();
        expect(problem).toMatchObject({ code: 'unreadable-file', file });
        valueOf(await store.restoreBackup(id, backups[0]?.id ?? ''));
        expect(valueOf(await store.open(id)).files).toEqual(files);
      });

      it('uses the name of the folder if project.json and backups tell nothing', async () => {
        const { place, store, add, onlyEntry, change } = await begin();
        await add();
        await change('project.json', undefined);
        const [folder] = await place.disk.list(path.join(place.folder, 'projects'));
        const entry = await onlyEntry();
        expect(entry).toMatchObject({ id: folder?.name, name: folder?.name, backups: [] });
        expect(valueOf(await store.locate(entry.id)).folder).toMatch(/projects/);
        valueOf(await store.setListed(entry.id, false));
        expect(await store.list()).toEqual([]);
      });

      it('opens a project without a sound root element, with a replacement', async () => {
        const { store, add } = await begin();
        const files = loadBrokenProject('root-line-damaged');
        const id = await add(files);
        const opened = valueOf(await store.open(id));
        expect(opened.files).toEqual(files);
        expect(opened.rootReplacement?.object.id).toBe(opened.graph.project.root);
        expect(opened.findings).toContainEqual(
          expect.objectContaining({
            severity: 'problem',
            message: { key: 'finding.root-replaced' },
          }),
        );
      });

      it.each([
        ['behind', (name: string) => `${name} copy`],
        ['before', (name: string) => `0 Copy of ${name}`],
      ])('lists the copy of a folder as what it is, also %s the original', async (_, copyName) => {
        const { place, store, add, modelFolder } = await begin();
        const id = await add();
        const folder = path.dirname(await modelFolder());
        const copy = copyName(path.basename(folder));
        for (const above of ['', '.platform', '.platform/data']) {
          await place.disk.makeFolder(path.join(path.dirname(folder), copy, above));
        }
        for (const [file, text] of Object.entries(await allFiles(place.disk, folder))) {
          const target = path.join(path.dirname(folder), copy, file);
          await place.disk.write(target, Buffer.from(text, 'latin1'));
        }
        const entries = await store.list();
        const problems = entries.map((entry) => [entry.id, entry.problem?.code]);
        expect(Object.fromEntries(problems)).toEqual({
          [id]: undefined,
          [copy]: 'duplicate-project',
        });
        expect(problemOf(await store.open(copy))).toBe('duplicate-project');
      });
    });

    describe('a project that is open', () => {
      it('cannot be opened again, here or in another application', async () => {
        const { place, clock, store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        const other = place.start({ clock });
        expect(problemOf(await store.open(handle.projectId))).toBe('project-in-use');
        expect(problemOf(await other.open(handle.projectId))).toBe('project-in-use');
        expect(problemOf(await other.setListed(handle.projectId, false))).toBe('project-in-use');
        expect(problemOf(await other.locate(handle.projectId))).toBe('project-in-use');
        await store.close(handle);
        const opened = valueOf(await other.open(handle.projectId));
        expect(problemOf(await store.open(handle.projectId))).toBe('project-in-use');
        await other.close(opened.handle);
        valueOf(await store.open(handle.projectId));
      });

      it('is opened once if two calls come at the same time', async () => {
        const { store, add } = await begin();
        const id = await add();
        const results = await Promise.all([store.open(id), store.open(id)]);
        expect(results.filter(({ ok }) => ok)).toHaveLength(1);
      });

      it('is free again when its application has ended without closing it', async () => {
        const { place, clock, add } = await begin();
        const ended = place.start({ clock, processes: fixedProcesses(4711) });
        const id = await add();
        valueOf(await ended.open(id));
        const while4711Runs = fixedProcesses(4712, { 4711: 0 });
        const blocked = await place.start({ clock, processes: while4711Runs }).open(id);
        expect(problemOf(blocked)).toBe('project-in-use');
        valueOf(await place.start({ clock, processes: fixedProcesses(4712) }).open(id));
      });

      it('is not written to any more once it is being closed', async () => {
        const { store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        const before = store.write(handle, { [notes]: undefined });
        const closing = store.close(handle);
        const after = store.write(handle, { [links]: undefined });
        valueOf(await before);
        await closing;
        expect(problemOf(await after)).toBe('project-not-open');
        const { files } = valueOf(await store.open(handle.projectId));
        expect(files).not.toHaveProperty([notes]);
        expect(files).toHaveProperty([links]);
      });

      it('cannot be used any more after it was closed', async () => {
        const { store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        await store.close(handle);
        await store.close(handle);
        const results = [
          await store.write(handle, { [notes]: undefined }),
          await store.checkpoint(handle, 'daily'),
          await store.checkForChanges(handle),
          await store.reload(handle),
          await store.readLocal(handle, 'ui'),
          await store.writeLocal(handle, 'ui', '{}'),
        ];
        expect(results.map(problemOf)).toEqual(results.map(() => 'project-not-open'));
      });
    });

    describe('what belongs to this computer', () => {
      it('takes a project off the list and puts it back', async () => {
        const { place, clock, store, add } = await begin();
        const id = await add();
        const other = await add(loadSampleProject());
        const files = await allFiles(place.disk, path.join(place.folder, 'projects'));
        valueOf(await store.setListed(id, false));
        const listed = async (from: ProjectStore) => (await from.list()).map((entry) => entry.id);
        expect(await listed(store)).toEqual([other]);
        expect(await listed(place.start({ clock }))).toEqual([other]);
        expect(await allFiles(place.disk, path.join(place.folder, 'projects'))).toEqual(files);
        valueOf(await store.setListed(id, true));
        expect((await listed(store)).sort()).toEqual([id, other].sort());
        expect(problemOf(await store.setListed(fixedId(99), false))).toBe('unknown-project');
      });

      it('keeps the other settings of the application', async () => {
        const { place, store, add } = await begin();
        const id = await add();
        const file = path.join(place.folder, 'settings.json');
        await place.disk.write(file, Buffer.from('{"theme":"dark"}'));
        valueOf(await store.setListed(id, false));
        const settings: unknown = JSON.parse(
          Buffer.from((await place.disk.read(file)) ?? []).toString(),
        );
        expect(settings).toEqual({ theme: 'dark', unlistedProjects: [id] });
      });

      it('tells the folder of a project', async () => {
        const { store, add, modelFolder } = await begin();
        const id = await add();
        const { folder } = valueOf(await store.locate(id));
        expect(path.join(folder, '.platform')).toBe(await modelFolder());
        expect(problemOf(await store.locate(fixedId(99)))).toBe('unknown-project');
      });

      it('keeps settings of this computer for a project', async () => {
        const { store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        expect(valueOf(await store.readLocal(handle, 'ui'))).toBeUndefined();
        valueOf(await store.writeLocal(handle, 'ui', '{"tabs":["Größe"]}'));
        await store.close(handle);
        const opened = valueOf(await store.open(handle.projectId));
        expect(valueOf(await store.readLocal(opened.handle, 'ui'))).toBe('{"tabs":["Größe"]}');
        expect(opened.files).not.toHaveProperty(['local/ui.json']);
        expect(valueOf(await store.checkForChanges(opened.handle))).toBe(false);
      });

      it.each([
        '',
        '..',
        '../project',
        'a/b',
        'a\\b',
        'ui.json',
        'ü',
        'lock',
        'state',
        'State',
        'NUL',
      ])('refuses "%s" as the name of such settings', async (setting) => {
        const { place, store, addAndOpen } = await begin();
        const { handle } = await addAndOpen();
        const before = await allFiles(place.disk, place.folder);
        expect(problemOf(await store.readLocal(handle, setting))).toBe('invalid-name');
        expect(problemOf(await store.writeLocal(handle, setting, '{}'))).toBe('invalid-name');
        expect(await allFiles(place.disk, place.folder)).toEqual(before);
      });
    });
  });
}
