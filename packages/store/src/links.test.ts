// A project can come from anybody: as a folder out of an archive or out of Git,
// with links in it that lead to other places of this computer. Nothing outside
// of the project is read, written, made or removed through them. On Windows the
// folders are redirected with junctions, for which nobody needs special rights.
// Links to files need them there; without them these tests fail, none is left out.

import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { dataFilePath, writeDataFile, type ProjectFiles } from '@platform/core/model';
import type { OpenedProject, ProjectStore } from '@platform/core/ports';
import {
  createFixedClock,
  fixedProcesses,
  loadEdgeCases,
  loadSampleProject,
  referenceSchema,
  sampleFormat,
} from '@platform/testing';
import { problemOf, quietly, valueOf } from '@platform/testing/store-contract';
import { describeOn } from '@platform/testing/systems';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import { contentOfText } from './content.ts';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat, type StoreOptions } from './index.ts';
import { jsonFile } from './json.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();
const files = loadEdgeCases();
const elements = dataFilePath('elements');
const notes = dataFilePath('notes');
const SECRET = 'SECRET-OF-THE-USER\n';
const DAILY = '2026-01-01T00-00-00Z-daily';

type LinkKind = 'file' | 'junction';

const titleIn = (project: ProjectFiles): string =>
  (JSON.parse(project['project.json'] ?? '') as { readonly title: string }).title;

/** Everything below a folder as it is now, with the times that tell of every change. */
async function stateOf(folder: string): Promise<Record<string, string>> {
  const state: Record<string, string> = {};
  for (const name of ['.', ...(await fs.readdir(folder, { recursive: true })).sort()]) {
    const place = path.join(folder, name);
    const stat = await fs.lstat(place, { bigint: true });
    const content = stat.isFile() ? await fs.readFile(place, 'latin1') : '';
    state[name] = [stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs, content].join(' ');
  }
  return state;
}

/** What lies at a path itself. */
async function kindOf(place: string): Promise<'file' | 'folder' | 'link' | 'nothing'> {
  const stat = await fs.lstat(place).catch(() => undefined);
  if (!stat) return 'nothing';
  if (stat.isSymbolicLink()) return 'link';
  return stat.isDirectory() ? 'folder' : 'file';
}

/** Puts a link where perhaps something else is. */
async function link(place: string, target: string, kind: LinkKind): Promise<void> {
  await fs.rm(place, { recursive: true, force: true });
  await fs.mkdir(path.dirname(place), { recursive: true });
  await fs.symlink(target, place, kind);
}

async function writeAll(root: string, contents: ProjectFiles): Promise<void> {
  for (const [name, text] of Object.entries(contents)) {
    const place = path.join(root, ...name.split('/'));
    await fs.mkdir(path.dirname(place), { recursive: true });
    await fs.writeFile(place, text);
  }
}

/** Takes note of every folder outside in which the store looks for names or changes them. */
function watched(outside: string, noted: string[]): Disk {
  const inside = async <T>(action: string, folder: string, run: () => Promise<T>): Promise<T> => {
    const real = await fs.realpath(folder).catch(() => folder);
    if (real === outside || real.startsWith(outside + path.sep)) {
      noted.push(`${action} ${path.relative(outside, real)}`);
    }
    return run();
  };
  const above = (place: string): string => path.dirname(place);
  return {
    ...nodeDisk,
    read: (file) => inside('read', above(file), () => nodeDisk.read(file)),
    readThroughLink: (file) => inside('read', file, () => nodeDisk.readThroughLink(file)),
    list: (folder) => inside('list', folder, () => nodeDisk.list(folder)),
    links: (folder) => inside('links', folder, () => nodeDisk.links(folder)),
    survey: (folder) => inside('survey', folder, () => nodeDisk.survey(folder)),
    makeFolder: (folder) => inside('make', above(folder), () => nodeDisk.makeFolder(folder)),
    write: (file, bytes) => inside('write', above(file), () => nodeDisk.write(file, bytes)),
    create: (file, bytes) => inside('create', above(file), () => nodeDisk.create(file, bytes)),
    rename: (from, to) => inside('rename', above(to), () => nodeDisk.rename(from, to)),
    remove: (place) => inside('remove', above(place), () => nodeDisk.remove(place)),
  };
}

interface Place {
  /** The data folder. */
  readonly data: string;
  /** The folder ".platform" of the project. */
  readonly root: string;
  /** A folder that has nothing to do with the project: it holds another one, and a secret. */
  readonly outside: string;
}

interface World extends Place {
  readonly store: ProjectStore;
  /** As the list names the first project. */
  readonly id: string;
  /** Starts another application with the same data folder. */
  readonly start: (options?: Partial<StoreOptions>) => ProjectStore;
  /** Fails if anything outside was touched. */
  readonly nothingHappenedOutside: () => Promise<void>;
}

/** Lays down a project as if it had come as a folder, and then the links. */
async function begin(
  prepare: (place: Place) => Promise<void> = () => Promise.resolve(),
  project: ProjectFiles = files,
): Promise<World> {
  const [data, outside] = [await newFolder(), await newFolder()];
  const root = path.join(data, 'projects', 'project-000000', '.platform');
  await writeAll(root, project);
  await writeAll(outside, {
    ...project,
    'secret.txt': SECRET,
    'deep/private.txt': SECRET,
    'state.json': '{"lastOpened":"1999-12-31T23:59:59Z"}',
    'ui.json': SECRET,
    lock: SECRET,
  });
  await prepare({ data, root, outside });
  const before = await stateOf(outside);
  const noted: string[] = [];
  const start = (options?: Partial<StoreOptions>): ProjectStore =>
    createProjectStore({
      folder: data,
      format: currentFormat(referenceSchema),
      clock: createFixedClock(),
      disk: watched(outside, noted),
      ...options,
    });
  const store = start();
  const id = (await store.list())[0]?.id ?? '';
  const nothingHappenedOutside = async (): Promise<void> => {
    expect(noted).toEqual([]);
    expect(await stateOf(outside)).toEqual(before);
  };
  return { store, data, root, outside, id, start, nothingHappenedOutside };
}

/** Changes the title of an object and writes its file, as the service does. */
async function edit(store: ProjectStore, opened: OpenedProject, title: string): Promise<void> {
  const [object] = opened.graph.objects('element');
  if (!object) throw new Error('No element');
  const graph = opened.graph.with({ putObjects: [{ ...object, title }] });
  valueOf(await store.write(opened.handle, { [elements]: writeDataFile(graph, 'elements') }));
}

describe('a link with a name that the store keeps for its own work', ON_REAL_DISK, () => {
  const names = [
    'local/lock',
    'local/state.json',
    'local/state.json.next',
    'local/ui.json',
    'local/ui.json.next',
    'pending.json',
    'pending.json.next',
    `${elements}.next`,
    `${notes}.next`,
    'project.json.next',
    'schema.json.next',
  ];
  const targets = [
    ['to a file', 'secret.txt', 'file'],
    ['to nothing', 'not-there.txt', 'file'],
    ['to a folder', 'deep', 'junction'],
  ] as const;
  const cases = names.flatMap((name) => targets.map((target) => [name, ...target] as const));

  it.each(cases)('%s, %s: gives way, and what it leads to stays', async (name, _, target, kind) => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, name), path.join(outside, target), kind),
    );
    const { store, id, root, data } = world;
    // Everything that writes: opening, changing, settings, a backup, and putting it back.
    const opened = valueOf(await store.open(id));
    expect(problemOf(await world.start().open(id))).toBe('project-in-use');
    await edit(store, opened, 'Changed title');
    valueOf(await store.writeLocal(opened.handle, 'ui', '{"left":240}\n'));
    expect(valueOf(await store.readLocal(opened.handle, 'ui'))).toBe('{"left":240}\n');
    valueOf(await store.write(opened.handle, { [notes]: undefined }));
    await store.close(opened.handle);
    await world.nothingHappenedOutside();
    expect(await kindOf(path.join(root, 'local/lock'))).toBe('nothing');

    const again = valueOf(await store.open(id));
    expect(again.graph.objects('element')[0]?.title).toBe('Changed title');
    expect(again.files).not.toHaveProperty([notes]);
    expect((await store.list())[0]?.lastOpened).toBe('2026-01-01T00:00:00Z');
    await store.close(again.handle);
    valueOf(await store.restoreBackup(id, DAILY));
    for (const [file, text] of Object.entries(files)) {
      expect(await fs.readFile(path.join(root, file), 'utf8'), file).toBe(text);
      const copy = path.join(data, 'backups', id, DAILY, file);
      expect(await fs.readFile(copy, 'utf8'), file).toBe(text);
    }
    expect(await kindOf(path.join(root, name))).toBe(
      name === 'local/state.json' || name === 'local/ui.json' ? 'file' : 'nothing',
    );
    await world.nothingHappenedOutside();
  });
});

describe('a file that the store reads and that is a link', ON_REAL_DISK, () => {
  it('is no lock, also if it leads to one that counts', async () => {
    const other = await begin();
    const held = valueOf(await other.store.open(other.id));
    const lock = path.join(other.root, 'local', 'lock');
    const content = await fs.readFile(lock, 'utf8');
    const { store, id, root } = await begin((place) =>
      link(path.join(place.root, 'local', 'lock'), lock, 'file'),
    );
    const own = path.join(root, 'local', 'lock');
    // Whoever only asks is not kept waiting either, and removes nothing.
    valueOf(await store.locate(id));
    expect(await kindOf(own)).toBe('link');
    const { handle } = valueOf(await store.open(id));
    expect(await kindOf(own)).toBe('file');
    await store.close(handle);
    expect(await kindOf(own)).toBe('nothing');
    expect(await fs.readFile(lock, 'utf8')).toBe(content);
    await other.store.close(held.handle);
  });

  it('goes only if it is still the link: another application can have just put its lock there', async () => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, 'local', 'lock'), path.join(outside, 'lock'), 'file'),
    );
    const lock = path.join(world.root, 'local', 'lock');
    const ofAnother = jsonFile({ process: 2, started: 0, number: 1 });
    const disk: Disk = {
      ...nodeDisk,
      rename: async (from, to) => {
        // At the last moment.
        if (from === lock && (await kindOf(lock)) === 'link') {
          await fs.rm(lock);
          await fs.writeFile(lock, ofAnother);
        }
        await nodeDisk.rename(from, to);
      },
    };
    const store = world.start({ disk, processes: fixedProcesses(1, { 2: 0 }) });
    expect(problemOf(await store.open(world.id))).toBe('project-in-use');
    expect(await fs.readFile(lock)).toEqual(Buffer.from(ofAnother));
    await world.nothingHappenedOutside();
  });

  it('tells nothing of an interrupted write', async () => {
    const world = await begin(async ({ root, outside }) => {
      const removed = { [notes]: contentOfText(files[notes] ?? '').hash };
      await fs.writeFile(path.join(outside, 'pending.json'), jsonFile({ files: {}, removed }));
      await link(path.join(root, 'pending.json'), path.join(outside, 'pending.json'), 'file');
    });
    const opened = valueOf(await world.store.open(world.id));
    expect(opened.files).toEqual(files);
    await world.store.close(opened.handle);
    expect(await fs.readFile(path.join(world.root, notes), 'utf8')).toBe(files[notes]);
    await world.nothingHappenedOutside();
  });

  it('does not tell when the project was opened', async () => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, 'local', 'state.json'), path.join(outside, 'state.json'), 'file'),
    );
    expect((await world.store.list())[0]).not.toHaveProperty('lastOpened');
    await world.nothingHappenedOutside();
  });

  it('is no setting, and its content goes nowhere', async () => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, 'local', 'ui.json'), path.join(outside, 'ui.json'), 'file'),
    );
    const { handle } = valueOf(await world.store.open(world.id));
    expect(valueOf(await world.store.readLocal(handle, 'ui'))).toBeUndefined();
    await world.store.close(handle);
    await world.nothingHappenedOutside();
  });
});

/** Nothing is written into the project or made from it, whatever the user tries. */
async function staysShut(world: World, reason: 'linked-folder' | 'linked-file'): Promise<void> {
  const { store, id, root, data } = world;
  const before = await stateOf(path.dirname(root));
  const [entry] = await store.list();
  expect(entry?.id).toBe(id);
  expect(entry?.problem).toEqual({ code: reason, message: { key: `error.store.${reason}` } });
  expect(entry).not.toHaveProperty('objectCount');
  expect(entry).not.toHaveProperty('lastOpened');
  expect(problemOf(await store.open(id))).toBe(reason);
  expect(await kindOf(path.join(data, 'backups'))).toBe('nothing');

  await writeAll(path.join(data, 'backups', id, DAILY), files);
  expect((await store.list())[0]?.backups).toMatchObject([{ id: DAILY }]);
  expect(problemOf(await store.restoreBackup(id, DAILY))).toBe(reason);
  expect(await fs.readdir(path.join(data, 'backups', id))).toEqual([DAILY]);

  // It can be put into the trash or taken off the list all the same.
  expect(valueOf(await store.locate(id)).folder).toBe(path.dirname(root));
  valueOf(await store.setListed(id, false));
  expect(await store.list()).toEqual([]);
  expect(await stateOf(path.dirname(root))).toEqual(before);
  await world.nothingHappenedOutside();
}

describe('a folder of a project that is a link', ON_REAL_DISK, () => {
  const folders = ['.', 'data', 'local'] as const;

  it.each(folders)('%s: the project does not open, and the list says why', async (folder) => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, folder), outside, 'junction'),
    );
    // What lies in a real folder still says which project it is.
    expect((await world.store.list())[0]?.name).toBe(
      folder === '.' ? 'project-000000' : titleIn(files),
    );
    await staysShut(world, 'linked-folder');
  });

  it.each(folders)('%s: nothing more happens once it is one while it is open', async (folder) => {
    const world = await begin();
    const { store, id, root, outside } = world;
    const { handle } = valueOf(await store.open(id));
    await fs.rename(path.join(root, folder), path.join(world.data, 'aside'));
    await link(path.join(root, folder), outside, 'junction');
    const results = [
      await store.write(handle, { [elements]: `${files[elements] ?? ''}\n` }),
      await store.readLocal(handle, 'ui'),
      await store.writeLocal(handle, 'ui', 'x'),
      await store.checkpoint(handle, 'daily'),
      await store.checkForChanges(handle),
      await store.reload(handle),
    ];
    expect(results.map(problemOf)).toEqual(results.map(() => 'linked-folder'));
    await store.close(handle);
    await world.nothingHappenedOutside();
  });

  it('to the data of another project of the user: that one keeps its data', async () => {
    const world = await begin(async ({ data, root }) => {
      const own = path.join(data, 'projects', 'my-product-aaaaaa', '.platform');
      const other = JSON.parse(files['project.json'] ?? '') as object;
      const id = '01MA81NE40G4WXZ92EXJWH1MN6';
      await writeAll(own, { ...files, 'project.json': JSON.stringify({ ...other, id }) });
      await link(path.join(root, 'data'), path.join(own, 'data'), 'junction');
    });
    const own = path.join(world.data, 'projects', 'my-product-aaaaaa');
    const before = await stateOf(own);
    const entries = await world.store.list();
    const [linked, ...others] = entries.filter(({ problem }) => problem !== undefined);
    expect(others).toEqual([]);
    expect(linked?.problem?.code).toBe('linked-folder');
    expect(problemOf(await world.store.open(linked?.id ?? ''))).toBe('linked-folder');
    expect(await stateOf(own)).toEqual(before);
  });

  it('is moved as the link it is, and nothing is written where it leads', async () => {
    const places = {
      'project-000000/.platform/local': 'junction',
      'project-000000/.platform/data/elements.jsonl.next': 'file',
      'project-000000/link-to-file': 'file',
      'project-000000/link-to-folder': 'junction',
      'folder-000000': 'junction',
    } as const;
    const world = await begin(async ({ data, outside }) => {
      for (const [place, kind] of Object.entries(places)) {
        const target = kind === 'file' ? path.join(outside, 'secret.txt') : outside;
        await link(path.join(data, 'projects', place), target, kind);
      }
    });
    const to = path.join(await newFolder(), 'new place');
    expect(await world.store.moveProjects(to, quietly)).toMatchObject({ ok: true });
    for (const place of Object.keys(places)) {
      expect(await kindOf(path.join(to, place)), place).toBe('link');
    }
    await world.nothingHappenedOutside();
  });
});

// Elsewhere there is nothing like it. Node takes such a junction for a folder.
describeOn(
  ['win32'],
  'a folder of a project that leads elsewhere by the name of the volume',
  () => {
    it.each(['.', 'data', 'local'])(
      '%s: the project does not open',
      ON_REAL_DISK,
      async (folder) => {
        const world = await begin(async ({ root, outside }) => {
          const { root: drive } = path.parse(outside);
          const volume = execFileSync('mountvol', [drive, '/L'], { encoding: 'utf8' }).trim();
          const target = volume + outside.slice(drive.length);
          await link(path.join(root, folder), target, 'junction');
          // It is none that Node would name.
          expect(await kindOf(path.join(root, folder))).toBe('folder');
        });
        await staysShut(world, 'linked-folder');
      },
    );
  },
);

describe('a file of a project that is a link', ON_REAL_DISK, () => {
  const sample = loadSampleProject();

  // With the links of the sample project, it opened without any of them, and without a word.
  it.each(Object.keys(sample))('%s: the project does not open half', async (file) => {
    const world = await begin(
      ({ root, outside }) => link(path.join(root, file), path.join(outside, file), 'file'),
      sample,
    );
    expect((await world.store.list())[0]?.name).toBe(
      file === 'project.json' ? 'project-000000' : titleIn(sample),
    );
    await staysShut(world, 'linked-file');
  });

  it('is found also if it leads nowhere, and if no type of the schema knows it', async () => {
    for (const name of [notes, dataFilePath('gadgets')]) {
      const world = await begin(({ root, outside }) =>
        link(path.join(root, name), path.join(outside, 'not-there.jsonl'), 'file'),
      );
      await staysShut(world, 'linked-file');
    }
  });

  it('is not written or replaced once it is one while the project is open', async () => {
    const world = await begin();
    const { store, id, root, outside } = world;
    const { handle } = valueOf(await store.open(id));
    await link(path.join(root, elements), path.join(outside, elements), 'file');
    const results = [
      await store.write(handle, { [notes]: undefined }),
      await store.checkpoint(handle, 'daily'),
      await store.checkForChanges(handle),
      await store.reload(handle),
    ];
    expect(results.map(problemOf)).toEqual(results.map(() => 'linked-file'));
    await store.close(handle);
    expect(await kindOf(path.join(root, elements))).toBe('link');
    expect(await kindOf(path.join(root, notes))).toBe('file');
    await world.nothingHappenedOutside();
  });

  it('is moved as the link it is, and no lock is put beside it', async () => {
    const world = await begin(({ root, outside }) =>
      link(path.join(root, elements), path.join(outside, elements), 'file'),
    );
    const before = await stateOf(path.dirname(world.root));
    const to = path.join(await newFolder(), 'new place');
    expect(await world.store.moveProjects(to, quietly)).toMatchObject({ ok: true });
    expect(await kindOf(path.join(to, 'project-000000', '.platform', elements))).toBe('link');
    expect(await stateOf(path.dirname(world.root))).toEqual(before);
    await world.nothingHappenedOutside();
  });

  it('is no matter if it is none that the project has', async () => {
    const names = ['notes.txt', 'data/picture.png', 'data/more/x.jsonl', '.hidden', 'x.json'];
    const world = await begin(async ({ root, outside }) => {
      for (const name of names) {
        await link(path.join(root, name), path.join(outside, 'secret.txt'), 'file');
      }
      await link(path.join(root, 'more'), path.join(outside, 'deep'), 'junction');
    });
    const { store, id, root, data } = world;
    const opened = valueOf(await store.open(id));
    expect(opened.files).toEqual(files);
    await edit(store, opened, 'Changed title');
    await store.close(opened.handle);
    for (const name of [...names, 'more']) expect(await kindOf(path.join(root, name))).toBe('link');
    const backup = await fs.readdir(path.join(data, 'backups', id, DAILY), { recursive: true });
    const contents = backup.map((name) => name.split(path.sep).join('/'));
    expect(contents.filter((name) => name !== 'data').sort()).toEqual(Object.keys(files).sort());
    await world.nothingHappenedOutside();
  });
});

describe('the folder of a project that is a link', ON_REAL_DISK, () => {
  it('is no project, as before', async () => {
    const world = await begin(async ({ data, outside }) => {
      await writeAll(path.join(outside, '.platform'), files);
      await link(path.join(data, 'projects', 'project-000000'), outside, 'junction');
    });
    expect(await world.store.list()).toEqual([]);
    expect(problemOf(await world.store.open('project-000000'))).toBe('unknown-project');
    await world.nothingHappenedOutside();
  });

  it('is not gone through to clear away what was left behind, as before', async () => {
    const world = await begin(async ({ data, root, outside }) => {
      await fs.rm(path.dirname(root), { recursive: true });
      const left = path.join(data, 'projects', '.unfinished-left');
      await link(path.join(left, 'folder'), outside, 'junction');
      await link(path.join(left, 'file'), path.join(outside, 'secret.txt'), 'file');
      await link(path.join(data, 'projects', '.unfinished-link'), outside, 'junction');
    });
    await world.store.close(valueOf(await world.store.create({ files })));
    const names = await fs.readdir(path.join(world.data, 'projects'));
    expect(names).toHaveLength(2);
    expect(names).toContain('.unfinished-link');
    await world.nothingHappenedOutside();
  });

  it('is not filled if a new project needs its name while it is made', async () => {
    const world = await begin();
    const projects = path.join(world.data, 'projects');
    await fs.rm(path.dirname(world.root), { recursive: true });
    await world.store.close(valueOf(await world.store.create({ files })));
    const [name = ''] = await fs.readdir(projects);
    await fs.rm(path.join(projects, name), { recursive: true });
    await link(path.join(projects, `.unfinished-${name}`), world.outside, 'junction');
    expect(problemOf(await world.store.create({ files }))).toBe('linked-folder');
    await world.nothingHappenedOutside();
  });
});

describe('links among the backups', ON_REAL_DISK, () => {
  it.each(['of the project', 'unfinished', 'in the unfinished one'])(
    '%s: no backup is made there, and the project opens all the same',
    async (which) => {
      const world = await begin();
      const { store, id, data, outside } = world;
      const backups = path.join(data, 'backups');
      const places: Readonly<Record<string, string>> = {
        'of the project': path.join(backups, id),
        unfinished: path.join(backups, id, `.unfinished-${DAILY}`),
        'in the unfinished one': path.join(backups, id, `.unfinished-${DAILY}`, 'data'),
      };
      await link(places[which] ?? '', outside, 'junction');
      const opened = valueOf(await store.open(id));
      expect(opened.backupProblem?.code).toBe('disk-failed');
      expect(problemOf(await store.checkpoint(opened.handle, 'daily'))).toBe('disk-failed');
      await store.close(opened.handle);
      expect((await store.list())[0]).toMatchObject({ id, backups: [] });
      await world.nothingHappenedOutside();
    },
  );

  it('a link in the place of a backup is none, as before', async () => {
    const world = await begin();
    const { store, id, data, outside } = world;
    const folder = path.join(data, 'backups', id);
    await link(path.join(folder, '2025-12-31T00-00-00Z-daily'), outside, 'junction');
    await link(path.join(folder, '.unfinished-2025-12-30T00-00-00Z-daily'), outside, 'junction');
    expect((await store.list())[0]?.backups).toEqual([]);
    const restored = await store.restoreBackup(id, '2025-12-31T00-00-00Z-daily');
    expect(problemOf(restored)).toBe('unknown-backup');
    await store.close(valueOf(await store.open(id)).handle);
    await world.nothingHappenedOutside();
  });

  it('one with a link in it does not hide the others', async () => {
    const world = await begin();
    const { store, id, data, outside } = world;
    await store.close(valueOf(await store.open(id)).handle);
    const folder = path.join(data, 'backups', id);
    await writeAll(path.join(folder, '2025-12-31T00-00-00Z-daily'), files);
    await link(path.join(folder, DAILY, 'data'), outside, 'junction');
    expect((await store.list())[0]?.backups).toMatchObject([{ id: '2025-12-31T00-00-00Z-daily' }]);
    await world.nothingHappenedOutside();
  });

  it('one with a link in it is not the copy from before a migration', async () => {
    const world = await begin();
    const { id, data, outside } = world;
    const broken = { from: 2, migrate: () => ({}) };
    const format = sampleFormat([broken]);
    expect(problemOf(await world.start({ format }).open(id))).toBe('migration-failed');
    const folder = path.join(data, 'backups', id);
    const [first = '', ...others] = await fs.readdir(folder);
    expect(others).toEqual([]);
    await link(path.join(folder, first, 'data'), outside, 'junction');
    const later = world.start({ format, clock: createFixedClock('2026-01-02T00:00:00Z') });
    expect(problemOf(await later.open(id))).toBe('migration-failed');
    expect((await fs.readdir(folder)).sort()).toEqual([first, '2026-01-02T00-00-00Z-migration']);
    await world.nothingHappenedOutside();
  });

  it.each([
    ['data', '.', 'junction'],
    [elements, elements, 'file'],
  ] as const)(
    'one in which %s leads elsewhere is not offered and not put in place',
    async (name, target, kind) => {
      const world = await begin();
      const { store, id, data, root, outside } = world;
      await store.close(valueOf(await store.open(id)).handle);
      const folder = path.join(data, 'backups', id);
      await link(path.join(folder, DAILY, name), path.join(outside, target), kind);
      expect((await store.list())[0]?.backups).toEqual([]);
      expect(problemOf(await store.restoreBackup(id, DAILY))).toBe('unknown-backup');
      expect(await fs.readdir(folder)).toEqual([DAILY]);
      expect(await fs.readFile(path.join(root, elements), 'utf8')).toBe(files[elements]);
      await world.nothingHappenedOutside();
    },
  );
});

// No project brings these along: the user himself has put them on another disk.
describe('what lies beside the projects and is a link of the user', ON_REAL_DISK, () => {
  const begun = async () => {
    const [world, disk] = [await begin(), await newFolder()];
    return { ...world, disk, at: (name: string) => path.join(world.data, name) };
  };

  it('is followed where it leads to the settings, until they are saved here', async () => {
    const { store, id, disk, at } = await begun();
    const elsewhere = path.join(disk, 'my settings.json');
    const before = `{"theme":"dark","unlistedProjects":["${id}"]}`;
    await fs.writeFile(elsewhere, before);
    await link(at('settings.json'), elsewhere, 'file');
    expect(await store.list()).toEqual([]);
    valueOf(await store.setListed(id, true));
    expect(await store.list()).toHaveLength(1);
    expect(await kindOf(at('settings.json'))).toBe('file');
    const saved = JSON.parse(await fs.readFile(at('settings.json'), 'utf8')) as unknown;
    expect(saved).toEqual({ theme: 'dark', unlistedProjects: [] });
    expect(await fs.readFile(elsewhere, 'utf8')).toBe(before);
  });

  it('is followed where it leads to the backups, and to the projects', async () => {
    const { store, id, root, disk, at } = await begun();
    await fs.rename(at('projects'), path.join(disk, 'projects'));
    await fs.mkdir(path.join(disk, 'backups'));
    for (const name of ['projects', 'backups']) {
      await link(at(name), path.join(disk, name), 'junction');
    }
    const opened = valueOf(await store.open(id));
    expect(opened).not.toHaveProperty('backupProblem');
    await edit(store, opened, 'Changed title');
    await store.close(opened.handle);
    expect((await store.list())[0]?.backups).toMatchObject([{ id: DAILY }]);
    expect(await fs.readdir(path.join(disk, 'backups', id))).toEqual([DAILY]);
    valueOf(await store.restoreBackup(id, DAILY));
    expect(await fs.readFile(path.join(root, elements), 'utf8')).toBe(files[elements]);
    for (const name of ['projects', 'backups']) expect(await kindOf(at(name))).toBe('link');
  });
});
