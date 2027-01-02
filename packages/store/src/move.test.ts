// Moving all projects to another folder (06-speicher.md, section 1). What
// every store does is in the contract; here are the files of a real computer,
// and everything that can go wrong on the way.

import { writeFileSync } from 'node:fs';
import { mkdir, readFile, rm, stat, symlink, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { MoveControl, MoveResult, ProjectStore } from '@platform/core/ports';
import {
  createFailingDisk,
  createFixedClock,
  fixedProcesses,
  interruptDisk,
  loadEdgeCases,
  loadSampleProject,
  MemoryDisk,
  memoryFolder,
  referenceSchema,
  systemError,
  type Interruption,
} from '@platform/testing';
import { TIME_TOLERANCE } from '@platform/testing/disk-contract';
import { allFiles, quietly, valueOf } from '@platform/testing/store-contract';
import { describeOn } from '@platform/testing/systems';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import type { Disk, FolderIdentity } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const LONG = { timeout: 300_000 };
const newFolder = temporaryFolders();

function startStore(folder: string, disk: Disk, application = 1): ProjectStore {
  return createProjectStore({
    folder,
    format: currentFormat(referenceSchema),
    clock: createFixedClock(),
    disk,
    processes: fixedProcesses(application),
    pause: () => Promise.resolve(),
  });
}

describe('moving the projects on the disk of this computer', ON_REAL_DISK, () => {
  const umlaut = 'Gehäuse größer.step';
  const deep = Array.from({ length: 12 }, (_, level) => `Ebene ${level}`);

  async function begin() {
    const above = await newFolder();
    const data = path.join(above, 'data');
    const store = startStore(data, nodeDisk);
    for (const files of [loadEdgeCases(), loadSampleProject()]) {
      await store.close(valueOf(await store.create({ files })));
    }
    const from = path.join(data, 'projects');
    const names = (await nodeDisk.list(from)).map(({ name }) => name).sort();
    return { above, data, store, from, names, project: path.join(from, names[0] ?? '') };
  }

  async function addFiles(project: string): Promise<readonly string[]> {
    const files = [
      path.join('files', umlaut),
      path.join('files', ...deep, 'deep.txt'),
      path.join('files', 'large.bin'),
      path.join('files', '.hidden'),
      path.join('files', 'no content'),
    ];
    for (const [number, file] of files.entries()) {
      const place = path.join(project, file);
      await mkdir(path.dirname(place), { recursive: true });
      const size = file.endsWith('bin') ? 3_000_000 : number === 4 ? 0 : 20;
      await writeFile(place, Buffer.alloc(size, file));
      // The last one keeps the time the system gave it, with all its digits.
      if (number < 4) await utimes(place, 1_600_000_000, 1_500_000_000 + number * 86_400);
    }
    await mkdir(path.join(project, 'files', 'an empty folder'));
    return files;
  }

  /** Every file with its time, in nanoseconds. */
  async function timesIn(folder: string): Promise<Record<string, bigint>> {
    const times = Object.keys(await allFiles(nodeDisk, folder)).map(
      async (name) =>
        [name, (await stat(path.join(folder, name), { bigint: true })).mtimeNs] as const,
    );
    return Object.fromEntries(await Promise.all(times));
  }

  it('takes along the files of the user, with the times of their last changes', async () => {
    const { above, store, from, names, project } = await begin();
    await addFiles(project);
    const list = await store.list();
    const files = await allFiles(nodeDisk, from);
    const times = await timesIn(from);
    expect(Object.keys(files)).toContain(`${names[0]}/files/${umlaut}`);
    expect(Object.keys(files)).toContain(`${names[0]}/files/${deep.join('/')}/deep.txt`);

    const to = path.join(above, 'Meine Projekte');
    const result = await store.moveProjects(to, quietly);
    expect(result).toEqual({ ok: true, forTrash: names.map((name) => path.join(from, name)) });
    expect(await allFiles(nodeDisk, to)).toEqual(files);
    const copied = await timesIn(to);
    expect(Object.keys(copied)).toEqual(Object.keys(times));
    for (const [name, time] of Object.entries(times)) {
      const difference = (copied[name] ?? 0n) - time;
      expect(difference, name).toBeLessThanOrEqual(TIME_TOLERANCE);
      expect(-difference, name).toBeLessThanOrEqual(TIME_TOLERANCE);
    }
    expect(await nodeDisk.list(path.join(to, names[0] ?? '', 'files', 'an empty folder'))).toEqual(
      [],
    );
    expect(await stat(path.join(to, names[0] ?? '', 'files', 'an empty folder'))).toBeTruthy();

    for (const folder of result.forTrash) await rm(folder, { recursive: true });
    expect(await store.list()).toEqual(list);
    for (const { id } of list) {
      const { handle } = valueOf(await store.open(id));
      await store.close(handle);
      expect(path.dirname(valueOf(await store.locate(id)).folder)).toBe(to);
    }
  });

  it.each(['.DS_Store', 'desktop.ini', 'Thumbs.db', '._case.step'])(
    'goes on if the system puts "%s" into the old folders meanwhile',
    async (name) => {
      const { above, store, project } = await begin();
      await addFiles(project);
      const result = await store.moveProjects(path.join(above, 'visible'), {
        ...quietly,
        onProgress: ({ files, totalFiles }) => {
          if (files !== totalFiles) return;
          for (const folder of [project, path.join(project, 'files')]) {
            writeFileSync(path.join(folder, name), 'x');
          }
        },
      });
      expect(result.ok).toBe(true);
    },
  );

  it('takes along a link as a link', async () => {
    const { above, store, project, names } = await begin();
    await addFiles(project);
    const outside = path.join(above, 'outside');
    await mkdir(outside);
    await writeFile(path.join(outside, 'of somebody'), 'x');
    await symlink(outside, path.join(project, 'files', 'link'), 'junction');
    const to = path.join(above, 'visible');
    const result = await store.moveProjects(to, quietly);
    expect(result.ok).toBe(true);
    for (const folder of result.forTrash) await rm(folder, { recursive: true });
    const through = path.join(to, names[0] ?? '', 'files', 'link', 'of somebody');
    expect(await readFile(through, 'utf8')).toBe('x');
    expect(await readFile(path.join(outside, 'of somebody'), 'utf8')).toBe('x');
  });

  it('is refused if a link leads to the present folder', async () => {
    const { above, store, from } = await begin();
    await symlink(from, path.join(above, 'link'), 'junction');
    await symlink(path.dirname(from), path.join(above, 'above'), 'junction');
    for (const names of [['link'], ['link', 'new', 'deep'], ['above'], ['above', 'projects']]) {
      const result = await store.moveProjects(path.join(above, ...names), quietly);
      expect(result, names.join('/')).toMatchObject({ problem: { code: 'folder-overlaps' } });
    }
  });
});

describeOn(['darwin', 'win32'], 'the present folder in capital letters', () => {
  it('is no other folder', ON_REAL_DISK, async () => {
    const data = path.join(await newFolder(), 'data');
    const store = startStore(data, nodeDisk);
    await store.close(valueOf(await store.create({ files: loadEdgeCases() })));
    for (const names of [['PROJECTS'], ['Projects', 'new']]) {
      const result = await store.moveProjects(path.join(data, ...names), quietly);
      expect(result).toEqual({ ok: false, problem: { code: 'folder-overlaps' }, forTrash: [] });
    }
  });
});

// The same with a disk in memory, where every step can be refused or interrupted.

const from = path.join(memoryFolder, 'projects');
const to = path.resolve('/visible');

/** Two projects, one of them with files of the user, and a file beside them. */
async function preparedDisk(): Promise<MemoryDisk> {
  const disk = new MemoryDisk();
  const store = startStore(memoryFolder, disk);
  for (const files of [loadEdgeCases(), loadSampleProject()]) {
    await store.close(valueOf(await store.create({ files })));
  }
  const [first] = await disk.list(from);
  const folder = path.join(from, first?.name ?? '', 'files');
  await disk.makeFolder(folder);
  await disk.write(path.join(folder, 'case.step'), Buffer.from('a case'));
  await disk.write(path.join(from, 'notes.txt'), Buffer.from('mine'));
  disk.syncAll();
  return disk;
}

const withoutLocks = (files: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(files).filter(([name]) => !name.endsWith('/local/lock')));

const topOf = async (disk: Disk, folder: string): Promise<string[]> =>
  (await disk.list(folder)).map(({ name }) => path.join(folder, name)).sort();

/** The next start: exactly one place counts, and everything is there. Gives the place. */
async function placeAfter(disk: MemoryDisk, files: Record<string, string>): Promise<string> {
  const store = startStore(memoryFolder, disk, 9);
  const { folder, problem } = valueOf(await store.projectsFolder());
  expect(problem).toBeUndefined();
  expect([from, to]).toContain(folder);
  expect(withoutLocks(await allFiles(disk, folder))).toEqual(files);
  return folder;
}

async function everyProjectOpens(disk: MemoryDisk): Promise<void> {
  const store = startStore(memoryFolder, disk, 9);
  const list = await store.list();
  expect(list).toHaveLength(2);
  for (const { id } of list) await store.close(valueOf(await store.open(id)).handle);
}

describe('a step of moving that the disk refuses', LONG, () => {
  const settings = path.join(memoryFolder, 'settings.json');

  /** Moves once for every step, with this one or all from this one on refused. */
  async function refuseEach(
    fails: (number: number, step: number) => boolean,
    judge: (step: string, disk: MemoryDisk, result: MoveResult) => Promise<void>,
  ): Promise<readonly string[]> {
    const prepared = await preparedDisk();
    const all = createFailingDisk(prepared.copy(), { withLooking: true });
    expect((await startStore(memoryFolder, all.disk).moveProjects(to, quietly)).ok).toBe(true);
    const steps = [...all.steps];
    for (const [step, name] of steps.entries()) {
      const disk = prepared.copy();
      const failing = createFailingDisk(disk, { withLooking: true });
      failing.failWith((_, number) => (fails(number, step) ? systemError('EIO') : undefined));
      const result = await startStore(memoryFolder, failing.disk).moveProjects(to, quietly);
      await judge(`step ${step}, ${name}`, disk, result);
    }
    return steps;
  }

  it('leaves everything as it was, and the begun copies are named', async () => {
    const files = await allFiles(await preparedDisk(), from);
    const outcomes = new Map<string, string>();
    const steps = await refuseEach(
      (number, step) => number === step,
      async (step, disk, result) => {
        outcomes.set(step, result.ok ? 'moved' : result.problem.code);
        // Releasing a lock can fail, and it is found to be abandoned later.
        expect(withoutLocks(await allFiles(disk, from)), step).toEqual(files);
        if (result.ok) {
          expect(await placeAfter(disk, files), step).toBe(to);
          // Without certainty about the setting, nothing is for the trash.
          if (result.forTrash.length > 0) {
            expect(result.forTrash, step).toEqual(await topOf(disk, from));
          }
        } else {
          expect(await disk.read(settings), step).toBeUndefined();
          expect(JSON.stringify(result.problem), step).not.toMatch(/visible|projects\W/);
          expect(result.forTrash, step).toEqual(await topOf(disk, to));
        }
        for (const folder of result.forTrash) await disk.remove(folder);
        await placeAfter(disk, files);
        await everyProjectOpens(disk);
      },
    );
    // Every step of copying and of checking was among them.
    for (const action of ['copy', 'make folder', 'force folder', 'survey', 'read', 'rename']) {
      expect(
        steps.some((step) => step.startsWith(`${action} `)),
        action,
      ).toBe(true);
    }
    const first = steps.findIndex((step) => step.startsWith('copy '));
    const last = steps.indexOf('rename settings.json.next');
    const between = [...outcomes].filter((_, number) => number >= first && number <= last);
    const moved = between.filter(([, outcome]) => outcome === 'moved').map(([step]) => step);
    // Only the folders above the new one may be refused: the system can own them.
    expect(moved.every((step) => step.includes('force folder'))).toBe(true);
    expect(moved).toHaveLength(1);
  });

  it('loses nothing if the disk does not come back', async () => {
    const files = await allFiles(await preparedDisk(), from);
    await refuseEach(
      (number, step) => number >= step,
      async (_, disk, result) => {
        for (const folder of result.forTrash) await disk.remove(folder);
        await placeAfter(disk, files);
        await everyProjectOpens(disk);
      },
    );
  });
});

describe('moving that the caller stops', LONG, () => {
  it('leaves everything as it was, at every question', async () => {
    const prepared = await preparedDisk();
    const files = await allFiles(prepared, from);
    let questions = 0;
    const control: MoveControl = { ...quietly, isCancelled: () => (questions++, false) };
    expect((await startStore(memoryFolder, prepared.copy()).moveProjects(to, control)).ok).toBe(
      true,
    );
    // Once for every folder and file, while copying and while checking, and once at the end.
    expect(questions).toBeGreaterThan(Object.keys(files).length * 2);
    for (let number = 0; number < questions; number++) {
      const disk = prepared.copy();
      let count = 0;
      const result = await startStore(memoryFolder, disk).moveProjects(to, {
        ...quietly,
        isCancelled: () => count++ >= number,
      });
      expect(result).toEqual({
        ok: false,
        problem: { code: 'cancelled' },
        forTrash: await topOf(disk, to),
      });
      expect(await allFiles(disk, from)).toEqual(files);
      for (const folder of result.forTrash) await disk.remove(folder);
      expect(await placeAfter(disk, files)).toBe(from);
    }
  });
});

describe('moving that the caller stops at the very end', () => {
  it('leaves everything as it was, also during the last look at the old place', async () => {
    const disk = await preparedDisk();
    const files = await allFiles(disk, from);
    const survey = disk.survey.bind(disk);
    let [isCopied, isCancelled] = [false, false];
    disk.survey = (folder) => {
      // After this look nothing is asked any more but one last question.
      if (isCopied && folder === from) isCancelled = true;
      return survey(folder);
    };
    const result = await startStore(memoryFolder, disk).moveProjects(to, {
      onProgress: (progress) => {
        isCopied = progress.files === progress.totalFiles;
      },
      isCancelled: () => isCancelled,
    });
    expect(result).toMatchObject({ ok: false, problem: { code: 'cancelled' } });
    expect(result.forTrash).toEqual(await topOf(disk, to));
    expect(await placeAfter(disk, files)).toBe(from);
  });
});

describe('moving that is interrupted', LONG, () => {
  async function interruptAt(
    disk: MemoryDisk,
    interruption?: Interruption,
  ): Promise<{ readonly steps: readonly string[]; readonly result: MoveResult }> {
    const interrupted = interruptDisk(disk, interruption);
    const result = await startStore(memoryFolder, interrupted).moveProjects(to, quietly);
    return { steps: interrupted.steps, result };
  }

  async function everyInterruption(): Promise<readonly Interruption[]> {
    const { steps } = await interruptAt(await preparedDisk());
    return steps.flatMap((name, step) => {
      const isWriting = /^(write|create|copy) /.test(name);
      const moments = isWriting
        ? (['before', 'halfway', 'after'] as const)
        : (['before', 'after'] as const);
      return moments.map((when) => ({ step, when }));
    });
  }

  it('leaves one place that counts, with everything in it', async () => {
    const prepared = await preparedDisk();
    const files = await allFiles(prepared, from);
    const seen = new Set<string>();
    for (const interruption of await everyInterruption()) {
      const disk = prepared.copy();
      await interruptAt(disk, interruption);
      seen.add(await placeAfter(disk, files));
      await everyProjectOpens(disk);
    }
    expect([...seen].sort()).toEqual([from, to].sort());
  });

  it('does so as well if the power fails at any step', async () => {
    const prepared = await preparedDisk();
    const files = await allFiles(prepared, from);
    const seen = new Set<string>();
    const judged = new Set<string>();
    for (const interruption of await everyInterruption()) {
      const disk = prepared.copy();
      await interruptAt(disk, interruption);
      for (const state of disk.afterPowerFailure()) {
        if (judged.has(state.fingerprint)) continue;
        judged.add(state.fingerprint);
        seen.add(await placeAfter(state, files));
      }
    }
    console.log(`${judged.size} different states after a power failure while moving`);
    expect([...seen].sort()).toEqual([from, to].sort());
  });

  it('is safe from a power failure once the old folders are for the trash', async () => {
    const disk = await preparedDisk();
    const files = await allFiles(disk, from);
    // The user has just made this folder in the dialog, and its name is not safe yet.
    await disk.makeFolder(to);
    const { result } = await interruptAt(disk);
    expect(result.forTrash).toHaveLength(3);
    for (const folder of result.forTrash) await disk.remove(folder);
    for (const state of disk.afterPowerFailure()) expect(await placeAfter(state, files)).toBe(to);
  });

  it('is in the way of another try to the same folder, and nothing is cleared away', async () => {
    const disk = await preparedDisk();
    const { steps } = await interruptAt(disk.copy());
    await interruptAt(disk, {
      step: steps.findIndex((name) => name.startsWith('copy ')),
      when: 'after',
    });
    const left = await allFiles(disk, to);
    const again = await startStore(memoryFolder, disk, 9).moveProjects(to, quietly);
    expect(again).toEqual({ ok: false, problem: { code: 'folder-not-empty' }, forTrash: [] });
    expect(await allFiles(disk, to)).toEqual(left);
  });
});

describe('what an interrupted write or an ended application has left in a project', () => {
  it('means the same at the new place', async () => {
    const disk = await preparedDisk();
    const store = startStore(memoryFolder, disk);
    const [entry] = await store.list();
    const id = entry?.id ?? '';
    const { handle, files } = valueOf(await store.open(id));
    const title = '"title": "Changed while the computer stopped"';
    const changed = {
      'project.json': files['project.json']?.replace(/"title": "[^"]*"/, title) ?? '',
      'data/elements.jsonl': files['data/elements.jsonl']?.replace(/^.*\n/, '') ?? '',
    };
    await store.close(handle);
    // The application ends while the files take their places.
    const { steps } = await (async () => {
      const interrupted = interruptDisk(disk.copy());
      const other = startStore(memoryFolder, interrupted);
      const opened = valueOf(await other.open(id));
      valueOf(await other.write(opened.handle, changed));
      return interrupted;
    })();
    const step = steps.lastIndexOf('rename project.json.next');
    const ended = startStore(memoryFolder, interruptDisk(disk, { step, when: 'before' }));
    await ended.write(valueOf(await ended.open(id)).handle, changed);

    const names = Object.keys(await allFiles(disk, from));
    for (const end of ['/pending.json', '/project.json.next', '/local/lock']) {
      expect(
        names.some((name) => name.endsWith(end)),
        end,
      ).toBe(true);
    }
    const next = startStore(memoryFolder, disk, 9);
    const list = await next.list();
    const result = await next.moveProjects(to, quietly);
    expect(result.ok).toBe(true);
    for (const folder of result.forTrash) await disk.remove(folder);
    const moved = Object.keys(await allFiles(disk, to));
    expect(moved.some((name) => name.endsWith('/pending.json'))).toBe(true);
    expect(moved.some((name) => name.endsWith('/local/lock'))).toBe(false);
    expect(await next.list()).toEqual(list);
    expect(valueOf(await next.open(id)).files).toEqual({ ...files, ...changed });
  });
});

describe('moving while something else happens', () => {
  /** Does something after the last file has been copied. */
  const during = async (
    disk: MemoryDisk,
    action: (place: (folder: string, name: string) => string) => Promise<unknown>,
  ): Promise<MoveResult> => {
    const [first] = await topOf(disk, from);
    const place = (folder: string, name: string): string =>
      path.join(folder, path.basename(first ?? ''), name);
    let doing: Promise<unknown> | undefined;
    const result = await startStore(memoryFolder, disk).moveProjects(to, {
      ...quietly,
      onProgress: ({ files, totalFiles }) => {
        if (files === totalFiles) doing ??= action(place);
      },
    });
    expect(doing).toBeDefined();
    await doing;
    return result;
  };
  const schema = path.join('.platform', 'schema.json');

  it.each([
    ['changes a file, but not its size', path.join('files', 'case.step'), 'A CASE'],
    ['adds a file', path.join('files', 'new.step'), 'new'],
  ])('is given up if another program %s', async (_, name, text) => {
    const disk = await preparedDisk();
    const result = await during(disk, (place) => disk.write(place(from, name), Buffer.from(text)));
    expect(result).toMatchObject({ ok: false, problem: { code: 'projects-changed' } });
    expect(result.forTrash).toEqual(await topOf(disk, to));
  });

  it('is given up if another program adds a folder with something in it', async () => {
    const disk = await preparedDisk();
    const result = await during(disk, async (place) => {
      await disk.makeFolder(place(from, 'more'));
      await disk.write(place(from, path.join('more', 'new.step')), Buffer.from('new'));
    });
    expect(result).toMatchObject({ ok: false, problem: { code: 'projects-changed' } });
  });

  it('is given up if a file goes', async () => {
    const disk = await preparedDisk();
    const result = await during(disk, (place) => disk.remove(place(from, 'files')));
    expect(result).toMatchObject({ ok: false, problem: { code: 'projects-changed' } });
  });

  it('is given up if the drive goes, and nothing counts as moved', async () => {
    const disk = await preparedDisk();
    const store = startStore(memoryFolder, disk);
    for (const folder of (await store.moveProjects(to, quietly)).forTrash)
      await disk.remove(folder);
    const survey = disk.survey.bind(disk);
    const third = path.resolve('/third');
    // Gone after the first look.
    disk.survey = (folder) => (folder === to ? Promise.resolve(undefined) : survey(folder));
    const result = await store.moveProjects(third, quietly);
    expect(result).toEqual({ ok: false, problem: { code: 'projects-changed' }, forTrash: [] });
    expect(valueOf(await store.projectsFolder())).toEqual({ folder: to });
  });

  it('is given up if the first project of all comes meanwhile', async () => {
    const disk = new MemoryDisk();
    const store = startStore(memoryFolder, disk);
    const theirs = path.join(from, 'theirs');
    let doing: Promise<unknown> | undefined;
    const result = await store.moveProjects(to, {
      ...quietly,
      onProgress: () => {
        doing = Promise.all([memoryFolder, from, theirs].map((name) => disk.makeFolder(name)));
      },
    });
    await doing;
    expect(result).toEqual({ ok: false, problem: { code: 'projects-changed' }, forTrash: [] });
  });

  it('leaves no project open at the old place', async () => {
    const disk = await preparedDisk();
    const [entry] = await startStore(memoryFolder, disk).list();
    const id = entry?.id ?? '';
    const another = startStore(memoryFolder, disk);
    const create = disk.create.bind(disk);
    let result: MoveResult | undefined;
    disk.create = async (file, content) => {
      disk.create = create;
      // The project is found, but not locked yet, and the other application has all the time.
      result = await another.moveProjects(to, quietly);
      return create(file, content);
    };
    const store = startStore(memoryFolder, disk);
    expect(await store.open(id)).toMatchObject({ problem: { code: 'project-in-use' } });
    expect(result?.ok).toBe(true);
    expect(Object.keys(await allFiles(disk, from)).filter((name) => /lock$/.test(name))).toEqual(
      [],
    );
    const { handle } = valueOf(await store.open(id));
    await store.close(handle);
    expect(path.dirname(valueOf(await store.locate(id)).folder)).toBe(to);
  });

  it('goes on if the system only notes how a folder is shown', async () => {
    const disk = await preparedDisk();
    const result = await during(disk, (place) => {
      const names = [place(from, '.DS_Store'), place(to, path.join('files', '._case.step'))];
      return Promise.all(names.map((name) => disk.write(name, Buffer.from('x'))));
    });
    expect(result.ok).toBe(true);
  });

  it.each([
    ['a data file has other content', schema, undefined],
    ['a file of the user has another size', path.join('files', 'case.step'), 'a'],
    ['there is a file too many', 'one more', 'x'],
  ])('is given up if in the copy %s', async (_, name, text) => {
    const disk = await preparedDisk();
    const files = await allFiles(disk, from);
    const same =
      files[`${path.basename((await topOf(disk, from))[0] ?? '')}/.platform/schema.json`];
    const content = Buffer.from(text ?? same?.replace('{', '[') ?? '');
    const result = await during(disk, (place) => disk.write(place(to, name), content));
    expect(result).toMatchObject({ ok: false, problem: { code: 'copy-incomplete' } });
    expect(result.forTrash).toEqual(await topOf(disk, to));
    expect(await allFiles(disk, from)).toEqual(files);
  });

  it('does not name a folder that somebody else has put there', async () => {
    const disk = await preparedDisk();
    const [first = '', ...others] = await topOf(disk, from);
    const theirs = path.join(to, path.basename(others.at(-1) ?? ''));
    const makeFolder = disk.makeFolder.bind(disk);
    disk.makeFolder = async (folder) => {
      // At the same moment.
      if (folder === theirs) await makeFolder(theirs);
      return makeFolder(folder);
    };
    const result = await startStore(memoryFolder, disk).moveProjects(to, quietly);
    expect(result).toEqual({
      ok: false,
      problem: { code: 'folder-not-empty' },
      forTrash: [path.join(to, path.basename(first))],
    });
  });

  it('does not name a file that somebody else has put there', async () => {
    const disk = await preparedDisk();
    const copyFile = disk.copyFile.bind(disk);
    const theirs = path.join(to, 'notes.txt');
    disk.copyFile = async (source, target) => {
      if (target === theirs) await disk.write(theirs, Buffer.from('theirs'));
      return copyFile(source, target);
    };
    const result = await startStore(memoryFolder, disk).moveProjects(to, quietly);
    expect(result).toMatchObject({ ok: false, problem: { code: 'disk-failed', system: 'EEXIST' } });
    expect(result.forTrash).not.toContain(theirs);
    expect(result.forTrash).toHaveLength(2);
  });

  it.each(['onProgress', 'isCancelled'])(
    'gives a mistake in "%s" back as a value',
    async (name) => {
      const disk = await preparedDisk();
      const mistake = new TypeError('undefined is not a function');
      const fail = (): never => {
        throw mistake;
      };
      const result = await startStore(memoryFolder, disk).moveProjects(to, {
        ...quietly,
        [name]: fail,
      });
      expect(result).toMatchObject({ ok: false, problem: { code: 'unexpected', cause: mistake } });
      expect(result.forTrash).toEqual(await topOf(disk, to));
    },
  );
});

describe('another call while the projects are moved', () => {
  /** Calls something after the last look at the old place, and lets it go as far as it can. */
  const atTheEnd = async <T>(
    disk: MemoryDisk,
    store: ProjectStore,
    call: () => Promise<T>,
  ): Promise<{ readonly result: MoveResult; readonly answer: T }> => {
    await disk.makeFolder(to);
    const syncFolder = disk.syncFolder.bind(disk);
    let answer: Promise<T> | undefined;
    disk.syncFolder = async (folder) => {
      if (folder === path.dirname(to) && !answer) {
        answer = call();
        await new Promise((resolve) => setImmediate(resolve));
      }
      return syncFolder(folder);
    };
    const result = await store.moveProjects(to, quietly);
    if (!answer) throw new Error('Nothing was called');
    return { result, answer: await answer };
  };

  it('puts a backup in place where the projects are afterwards', async () => {
    const disk = await preparedDisk();
    const store = startStore(memoryFolder, disk);
    const id = (await store.list())[0]?.id ?? '';
    await store.close(valueOf(await store.open(id)).handle);
    const backup = (await store.list()).find((entry) => entry.id === id)?.backups[0]?.id ?? '';
    const { folder } = valueOf(await store.locate(id));
    // Nobody can open it, so moving does not lock it.
    await disk.write(path.join(folder, '.platform', 'schema.json'), Buffer.from('{'));
    const { result, answer } = await atTheEnd(disk, store, () => store.restoreBackup(id, backup));
    expect(result.ok).toBe(true);
    valueOf(answer);
    for (const old of result.forTrash) await disk.remove(old);
    await store.close(valueOf(await store.open(id)).handle);
  });

  it('tells the folder of a project where it is afterwards', async () => {
    const disk = await preparedDisk();
    const store = startStore(memoryFolder, disk);
    const [folder = ''] = await topOf(disk, from);
    const id = (await store.list())[0]?.id ?? '';
    await disk.write(path.join(folder, '.platform', 'schema.json'), Buffer.from('{'));
    const { answer } = await atTheEnd(disk, store, () => store.locate(id));
    expect(valueOf(answer)).toEqual({ folder: path.join(to, path.basename(folder)) });
  });
});

describe('the begun copies on a drive that writes letters with accents in two parts', () => {
  // The projects can come from such a drive as well.
  it.each([
    ['one', 'Ger\u00e4t'],
    ['two', 'Gera\u0308t'],
  ])('are named all the same, if the old folder writes the letter in %s', async (_, name) => {
    const disk = await preparedDisk();
    await disk.makeFolder(path.join(from, name));
    const survey = disk.survey.bind(disk);
    disk.survey = async (folder) =>
      (await survey(folder))?.map((entry) =>
        folder === to ? { ...entry, name: entry.name.normalize('NFD') } : entry,
      );
    let files = 0;
    const result = await startStore(memoryFolder, disk).moveProjects(to, {
      onProgress: (progress) => {
        files = progress.files;
      },
      isCancelled: () => files > 0,
    });
    expect(result).toMatchObject({ ok: false, problem: { code: 'cancelled' } });
    expect(result.forTrash).toContain(path.join(to, name));
  });
});

describe('the setting for the new folder', () => {
  const settings = path.join(memoryFolder, 'settings.json');

  it('counts if it was written, although the disk says it was not', async () => {
    const disk = await preparedDisk();
    const rename = disk.rename.bind(disk);
    disk.rename = async (source, target) => {
      await rename(source, target);
      if (target === settings) throw systemError('EIO');
    };
    const result = await startStore(memoryFolder, disk).moveProjects(to, quietly);
    expect(result).toEqual({ ok: true, forTrash: await topOf(disk, from) });
  });

  it('puts nothing into the trash while nobody knows which one counts', async () => {
    const disk = await preparedDisk();
    const files = await allFiles(disk, from);
    const [rename, read] = [disk.rename.bind(disk), disk.read.bind(disk)];
    let isGone = false;
    disk.rename = async (source, target) => {
      await rename(source, target);
      if (target !== settings) return;
      isGone = true;
      throw systemError('EIO');
    };
    disk.read = (file) => (isGone ? Promise.reject(systemError('EIO')) : read(file));
    const result = await startStore(memoryFolder, disk).moveProjects(to, quietly);
    expect(result).toMatchObject({ ok: false, problem: { code: 'disk-failed' }, forTrash: [] });
    isGone = false;
    expect(await placeAfter(disk, files)).toBe(to);
  });

  it('puts nothing into the trash while a power failure could still bring the old one back', async () => {
    const disk = await preparedDisk();
    const syncFolder = disk.syncFolder.bind(disk);
    disk.syncFolder = (folder) =>
      folder === memoryFolder ? Promise.reject(systemError('EIO')) : syncFolder(folder);
    const result = await startStore(memoryFolder, disk).moveProjects(to, quietly);
    expect(result).toEqual({ ok: true, forTrash: [] });
  });
});

describe('a folder on a drive that belongs to the system', () => {
  /** Nobody may force the names in this folder to the disk. */
  const protect = (disk: MemoryDisk, protectedFolder: string, code = 'EPERM'): void => {
    const syncFolder = disk.syncFolder.bind(disk);
    disk.syncFolder = (folder) =>
      folder === protectedFolder ? Promise.reject(systemError(code)) : syncFolder(folder);
  };

  /** The projects are complete where they are looked for, or at least at the old place. */
  const expectNoLoss = async (disk: MemoryDisk, files: Record<string, string>): Promise<void> => {
    const { folder } = valueOf(await startStore(memoryFolder, disk, 9).projectsFolder());
    const places = [folder, from].map(async (place) => withoutLocks(await allFiles(disk, place)));
    expect(await Promise.all(places)).toContainEqual(files);
  };

  it.each([
    ['the user has just made', true],
    ['is made for the projects', false],
  ])('can be used, and nothing goes to the trash: one that %s', LONG, async (_, isThere) => {
    const prepared = await preparedDisk();
    const files = await allFiles(prepared, from);
    const newDisk = async (): Promise<MemoryDisk> => {
      const disk = prepared.copy();
      protect(disk, path.dirname(to));
      if (isThere) await disk.makeFolder(to);
      return disk;
    };

    const disk = await newDisk();
    const whole = interruptDisk(disk);
    const result = await startStore(memoryFolder, whole).moveProjects(to, quietly);
    for (const place of result.forTrash) await disk.remove(place);
    for (const state of disk.afterPowerFailure()) await expectNoLoss(state, files);
    expect(result).toEqual({ ok: true, forTrash: [] });
    await everyProjectOpens(disk);

    const judged = new Set<string>();
    for (const step of whole.steps.keys()) {
      const interrupted = await newDisk();
      const ending = interruptDisk(interrupted, { step, when: 'after' });
      const { forTrash } = await startStore(memoryFolder, ending).moveProjects(to, quietly);
      for (const place of forTrash) await interrupted.remove(place);
      for (const state of interrupted.afterPowerFailure()) {
        if (judged.has(state.fingerprint)) continue;
        judged.add(state.fingerprint);
        await expectNoLoss(state, files);
      }
    }
    expect(judged.size).toBeGreaterThan(whole.steps.length);
  });

  // On Windows the topmost folder of a drive is like this for most people.
  it('names the old folders if only a folder further up is protected', async () => {
    const disk = await preparedDisk();
    const files = await allFiles(disk, from);
    const above = path.resolve('/documents');
    await disk.makeFolder(above);
    disk.syncAll();
    protect(disk, path.dirname(above));
    const target = path.join(above, 'new', 'visible');
    const result = await startStore(memoryFolder, disk).moveProjects(target, quietly);
    expect(result).toEqual({ ok: true, forTrash: await topOf(disk, from) });
    for (const folder of result.forTrash) await disk.remove(folder);
    for (const state of disk.afterPowerFailure()) {
      expect(withoutLocks(await allFiles(state, target))).toEqual(files);
    }
  });

  it('names nothing if the disk fails at a folder further up', async () => {
    const disk = await preparedDisk();
    const above = path.resolve('/documents');
    await disk.makeFolder(above);
    protect(disk, path.dirname(above), 'EIO');
    const target = path.join(above, 'visible');
    const result = await startStore(memoryFolder, disk).moveProjects(target, quietly);
    expect(result).toEqual({ ok: true, forTrash: [] });
  });

  it('names nothing if it had to make a folder in a protected one', async () => {
    const disk = await preparedDisk();
    protect(disk, path.dirname(to));
    const target = path.join(to, 'deep', 'deeper');
    const result = await startStore(memoryFolder, disk).moveProjects(target, quietly);
    expect(result).toEqual({ ok: true, forTrash: [] });
  });

  it.each(['make folder visible', 'create .unfinished-trial', 'remove .unfinished-trial'])(
    'is refused if it cannot be written to: %s',
    async (step) => {
      const disk = await preparedDisk();
      const failing = createFailingDisk(disk);
      failing.failWith((name) => (name === step ? systemError('EACCES') : undefined));
      const result = await startStore(memoryFolder, failing.disk).moveProjects(to, quietly);
      expect(result).toEqual({
        ok: false,
        problem: { code: 'folder-not-usable' },
        forTrash: await topOf(disk, to),
      });
    },
  );
});

/** Like the disks of most Macs and of Windows: small and capital letters mean the same. */
class CarelessDisk extends MemoryDisk {
  override async identify(folder: string): Promise<FolderIdentity | undefined> {
    const known = [memoryFolder, from, path.dirname(memoryFolder)];
    const same = known.find((name) => name.toLowerCase() === folder.toLowerCase());
    const found = await super.identify(same ?? folder);
    return found && { path: folder, number: found.number };
  }
}

describe('a folder whose name is written differently', () => {
  it.each([['PROJECTS'], ['Projects', 'new']])('is recognised: %s %s', async (...names) => {
    const disk = new CarelessDisk();
    const store = startStore(memoryFolder, disk);
    await store.close(valueOf(await store.create({ files: loadEdgeCases() })));
    const target = path.join(memoryFolder.toUpperCase(), ...names);
    const result = await store.moveProjects(target, quietly);
    expect(result).toEqual({ ok: false, problem: { code: 'folder-overlaps' }, forTrash: [] });
  });
});
