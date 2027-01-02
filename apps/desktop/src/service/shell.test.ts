import { mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { PackedFile } from '@platform/host';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import type { FromService, SystemAnswer, SystemTask } from '../shared/connect-message.ts';
import { createMainProcess } from './main-process.ts';
import { createShell } from './shell.ts';

const newFolder = temporaryFolders();

/** The main process answers with this. */
function shellWith(answer: Omit<SystemAnswer, 'kind' | 'id'>) {
  const tasks: SystemTask[] = [];
  const mainProcess = createMainProcess((message: FromService) => {
    if (message.kind !== 'ask') return;
    tasks.push(message.task);
    queueMicrotask(() => {
      mainProcess.answered({ kind: 'answer', id: message.id, ...answer });
    });
  });
  const now = () => new Date('2026-12-22T08:00:00Z');
  return { tasks, shell: createShell({ mainProcess, diagnosticsName: 'Lamp-diagnostics', now }) };
}

const files: readonly PackedFile[] = [
  { name: 'versions.json', content: new TextEncoder().encode('{ "ä": 1 }') },
  { name: 'log/service.log', content: new TextEncoder().encode('line\n'.repeat(5_000)) },
  { name: 'project/.platform/data/elements.jsonl', content: new Uint8Array([0, 0xff, 0x0a, 0x80]) },
  { name: 'project/.platform/data/empty.jsonl', content: new Uint8Array() },
];

describe('the diagnostics file', ON_REAL_DISK, () => {
  it('is a ZIP archive with exactly the files that were given', async () => {
    const place = path.join(await newFolder(), 'x.zip');
    const { shell, tasks } = shellWith({ isDone: true, path: place });
    expect(await shell.saveDiagnostics(() => Promise.resolve(files))).toBe(true);
    expect(tasks).toEqual([{ name: 'choose-place', fileName: 'Lamp-diagnostics-2026-12-22.zip' }]);
    const packed = readFileSync(place);
    const unpacked = Object.entries(unzipSync(packed)).map(([name, content]) => ({
      name,
      content: [...content],
    }));
    expect(unpacked).toEqual(files.map(({ name, content }) => ({ name, content: [...content] })));
    // It is really made smaller.
    expect(packed.length).toBeLessThan(2_000);
  });

  it('is not made, and nothing is collected, if the user cancels', async () => {
    const { shell } = shellWith({ isDone: true });
    const collect = () => Promise.reject(new Error('Nobody has asked for it.'));
    expect(await shell.saveDiagnostics(collect)).toBe(false);
  });

  it('fails if it cannot be written there', async () => {
    const place = path.join(await newFolder(), 'missing', 'x.zip');
    const { shell } = shellWith({ isDone: true, path: place });
    await expect(shell.saveDiagnostics(() => Promise.resolve(files))).rejects.toThrow();
  });
});

describe('the other tasks', ON_REAL_DISK, () => {
  it('go to the main process with a path', async () => {
    const { shell, tasks } = shellWith({ isDone: true });
    const folder = path.resolve('/data/projects/lamp-ABCDEF');
    await shell.moveToTrash(folder);
    await shell.reveal(folder);
    await shell.reveal(folder, '.platform/data/%2e%2e.jsonl');
    expect(tasks).toEqual([
      { name: 'trash', path: folder },
      { name: 'reveal', path: folder },
      { name: 'reveal', path: path.join(folder, '.platform', 'data', '%2e%2e.jsonl') },
    ]);
  });

  it('fail if the system refuses, without naming the path', async () => {
    const { shell } = shellWith({ isDone: false });
    await expect(shell.moveToTrash('/home/somebody')).rejects.toThrow(
      /^The system refused: trash$/,
    );
  });

  it('find the files of a project, without "local"', async () => {
    const folder = await newFolder();
    for (const name of ['data', 'local', 'data/local']) {
      mkdirSync(path.join(folder, '.platform', name), { recursive: true });
    }
    for (const name of ['project.json', 'data/a.jsonl', 'data/local/b', 'local/ui.json']) {
      writeFileSync(path.join(folder, '.platform', name), name);
    }
    writeFileSync(path.join(folder, 'outside.txt'), 'x');
    const { shell } = shellWith({ isDone: true });
    const found = [...(await shell.modelFiles(folder))].sort((a, b) => (a.name < b.name ? -1 : 1));
    expect(found.map(({ name }) => name)).toEqual(['data/a.jsonl', 'data/local/b', 'project.json']);
    expect(new TextDecoder().decode(await found[0]?.read())).toBe('data/a.jsonl');
    await expect(shell.modelFiles(path.join(folder, 'missing'))).rejects.toThrow();
  });

  // A project can come from anybody, and the diagnostics file goes to somebody else.
  it('find nothing that a link in the project leads to', async () => {
    const [folder, outside] = [await newFolder(), await newFolder()];
    const root = path.join(folder, '.platform');
    const fill = (place: string): void => {
      mkdirSync(path.join(place, 'data'), { recursive: true });
      for (const name of ['project.json', 'data/a.jsonl', 'data/b.jsonl']) {
        writeFileSync(path.join(place, name), path.basename(place));
      }
    };
    fill(root);
    fill(outside);
    const { shell } = shellWith({ isDone: true });
    const namesIn = async (): Promise<string[]> =>
      (await shell.modelFiles(folder)).map(({ name }) => name).sort();

    symlinkSync(path.join(outside, 'data', 'a.jsonl'), path.join(root, 'file'), 'file');
    symlinkSync(path.join(outside, 'data'), path.join(root, 'folder'), 'junction');
    expect(await namesIn()).toEqual(['data/a.jsonl', 'data/b.jsonl', 'project.json']);

    // A link that takes the place of a file only now is not read either.
    const found = await shell.modelFiles(folder);
    rmSync(path.join(root, 'data', 'a.jsonl'));
    symlinkSync(path.join(outside, 'data', 'a.jsonl'), path.join(root, 'data', 'a.jsonl'), 'file');
    await expect(found.find(({ name }) => name === 'data/a.jsonl')?.read()).rejects.toThrow(
      /^No such file$/,
    );

    renameSync(path.join(root, 'data'), path.join(folder, 'aside'));
    symlinkSync(path.join(outside, 'data'), path.join(root, 'data'), 'junction');
    expect(await namesIn()).toEqual(['project.json']);
    renameSync(root, path.join(folder, 'platform aside'));
    symlinkSync(outside, root, 'junction');
    expect(await namesIn()).toEqual([]);
  });
});
