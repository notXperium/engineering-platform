// What the files and folders of real computers look like: names with accents,
// long paths, files other programs have written.

import { execFile } from 'node:child_process';
import { open, stat, utimes } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  createGraph,
  dataFilePath,
  readProject,
  writeDataFile,
  writeProject,
} from '@platform/core/model';
import type { OpenedProject, ProjectStore } from '@platform/core/ports';
import {
  brokenProjectNames,
  createFixedClock,
  fixedId,
  loadBrokenProject,
  loadEdgeCases,
  loadSampleProject,
  referenceSchema,
} from '@platform/testing';
import { allFiles, problemOf, valueOf } from '@platform/testing/store-contract';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const elements = dataFilePath('elements');
const notes = dataFilePath('notes');
const newFolder = temporaryFolders();

function startStore(folder: string): ProjectStore {
  return createProjectStore({
    folder,
    format: currentFormat(referenceSchema),
    clock: createFixedClock(),
  });
}

/** Puts the files of a project into place as if they had always been there. */
async function lay(files: Readonly<Record<string, string | Uint8Array>>, folder?: string) {
  const data = folder ?? (await newFolder());
  const root = path.join(data, 'projects', 'project-000000', '.platform');
  for (const above of [data, path.join(data, 'projects'), path.dirname(root), root]) {
    await nodeDisk.makeFolder(above);
  }
  await nodeDisk.makeFolder(path.join(root, 'data'));
  for (const [name, content] of Object.entries(files)) {
    await nodeDisk.write(path.join(root, name), Buffer.from(content));
  }
  const store = startStore(data);
  const [entry] = await store.list();
  return { store, root, data, id: entry?.id ?? '' };
}

/** Writes one data file the way the service does after a change. */
async function save(store: ProjectStore, opened: OpenedProject, name: string): Promise<void> {
  const [object] = opened.graph.objects(name.slice(0, -1));
  if (!object) throw new Error(`No objects in ${name}`);
  const graph = opened.graph.with({ putObjects: [{ ...object, title: 'Changed title' }] });
  valueOf(await store.write(opened.handle, { [dataFilePath(name)]: writeDataFile(graph, name) }));
}

describe('damaged lines', ON_REAL_DISK, () => {
  const openable = brokenProjectNames().filter(
    (name) => readProject(loadBrokenProject(name), referenceSchema).ok,
  );

  it.each(openable)(
    '%s: opens, reports the same as the core, and keeps the files',
    async (name) => {
      const files = loadBrokenProject(name);
      const { store, id, root } = await lay(files);
      const before = await allFiles(nodeDisk, path.join(root, 'data'));
      const opened = valueOf(await store.open(id));
      const read = readProject(files, referenceSchema);
      expect(opened.findings).toEqual(read.ok && read.findings);
      expect(await allFiles(nodeDisk, path.join(root, 'data'))).toEqual(before);
      for (const [file, text] of Object.entries(files)) {
        expect(await nodeDisk.read(path.join(root, file))).toEqual(Buffer.from(text));
      }
    },
  );

  it('keeps a line that is no JSON word for word when its file is written', async () => {
    const files = loadEdgeCases();
    const damaged = '{"id":"01MB0000000000000000000003", "title": Größe…';
    const { store, id, root } = await lay({
      ...files,
      [elements]: `${damaged}\n${files[elements]}`,
    });
    const opened = valueOf(await store.open(id));
    expect(opened.findings).toContainEqual(
      expect.objectContaining({ source: { file: 'elements.jsonl', line: 1 } }),
    );
    await save(store, opened, 'elements');
    const written = Buffer.from((await nodeDisk.read(path.join(root, elements))) ?? []).toString();
    expect(written).toContain('Changed title');
    expect(written.endsWith(`\n${damaged}\n`)).toBe(true);
  });

  it('keeps a line with bytes that are no UTF-8, byte by byte', async () => {
    const files = loadEdgeCases();
    // Sound JSON, but "ü" stands there the way an old Windows program writes it.
    const damaged = Buffer.from(
      '{"id":"01MB00000000000000000000ZZ","type":"element","key":"EL-900","title":"Prüfung"}',
      'latin1',
    );
    const content = Buffer.concat([damaged, Buffer.from(`\n${files[elements]}`)]);
    const { store, id, root } = await lay({ ...files, [elements]: content });
    const opened = valueOf(await store.open(id));
    expect(opened.graph.object('01MB00000000000000000000ZZ')).toBeUndefined();
    expect(opened.findings).toContainEqual(
      expect.objectContaining({ source: { file: 'elements.jsonl', line: 1 } }),
    );
    await save(store, opened, 'elements');
    const written = Buffer.from((await nodeDisk.read(path.join(root, elements))) ?? []);
    expect(written.subarray(-damaged.length - 1)).toEqual(
      Buffer.concat([damaged, Buffer.of(0x0a)]),
    );
    expect(valueOf(await store.reload(opened.handle)).findings).toHaveLength(
      opened.findings.length,
    );
  });

  it('takes bytes that are no UTF-8 in project.json for damage', async () => {
    const files = loadEdgeCases();
    const project = Buffer.from(
      files['project.json']?.replace('"title": "', '"title": "ü') ?? '',
      'latin1',
    );
    const { store, root } = await lay({ ...files, 'project.json': project });
    const [entry] = await store.list();
    expect(entry?.problem?.code).toBe('unreadable-file');
    expect(await nodeDisk.read(path.join(root, 'project.json'))).toEqual(project);
  });
});

describe('a file that is too large to be read', ON_REAL_DISK, () => {
  /** More than Node reads in one piece. It is thinly filled, so it takes no room on the disk. */
  async function putHugeFile(file: string): Promise<void> {
    await nodeDisk.write(file, new Uint8Array());
    if (process.platform === 'win32') {
      await promisify(execFile)('fsutil', ['sparse', 'setflag', file]);
    }
    const opened = await open(file, 'r+');
    await opened.truncate(2 ** 31);
    await opened.close();
  }

  it('makes its project impossible to open, and no other', async () => {
    const { store, root, id, data } = await lay(loadEdgeCases());
    const other = valueOf(await store.create({ files: loadSampleProject() }));
    await store.close(other);
    await putHugeFile(path.join(root, 'data', 'tasks.jsonl'));
    const problem = { code: 'disk-failed', system: 'ERR_FS_FILE_TOO_LARGE' };
    const entries = await startStore(data).list();
    expect(entries.find((entry) => entry.id === id)).toMatchObject({ problem });
    expect(entries.find((entry) => entry.id === other.projectId)).toMatchObject({
      objectCount: 60,
    });
    expect(await store.open(id)).toMatchObject({ ok: false, problem });
  });
});

describe('files of other programs', ON_REAL_DISK, () => {
  it.each([
    ['CRLF', (text: string) => text.replaceAll('\n', '\r\n')],
    ['a byte order mark', (text: string) => `\uFEFF${text}`],
    ['both', (text: string) => `\uFEFF${text.replaceAll('\n', '\r\n')}`],
  ])('with %s are read, left alone, and written in the strict form', async (_, alter) => {
    const files = loadEdgeCases();
    const altered = Object.fromEntries(
      Object.entries(files).map(([name, text]) => [name, alter(text)]),
    );
    const { store, id, root } = await lay(altered);
    const opened = valueOf(await store.open(id));
    expect(opened.files).toEqual(altered);
    expect(opened.graph.objects()).toHaveLength(18);
    await save(store, opened, 'notes');
    const read = async (name: string): Promise<string> =>
      Buffer.from((await nodeDisk.read(path.join(root, name))) ?? []).toString();
    expect(await read(notes)).toBe(
      files[notes]?.replace(/"title":"[^"]*"/, '"title":"Changed title"'),
    );
    expect(await read(elements)).toBe(altered[elements]);
    const [entry] = await store.list();
    expect(entry?.objectCount).toBe(18);
  });

  it('counts neither empty lines nor what a system or an editor leaves behind', async () => {
    const files = loadEdgeCases();
    const { store, id, root } = await lay({
      ...files,
      [notes]: `\uFEFF \t\r\n\r\n${files[notes]}\n  `,
    });
    const opened = valueOf(await store.open(id));
    expect((await store.list())[0]?.objectCount).toBe(18);
    for (const name of ['.DS_Store', '._notes.jsonl', 'Thumbs.db', 'desktop.ini', 'notes.jsonl~']) {
      await nodeDisk.write(path.join(root, 'data', name), Buffer.from('x\n'));
    }
    expect(valueOf(await store.checkForChanges(opened.handle))).toBe(false);
    expect((await store.list())[0]?.objectCount).toBe(18);
    expect(valueOf(await store.reload(opened.handle)).files).toEqual(opened.files);
  });
});

describe('names and paths', ON_REAL_DISK, () => {
  const title = 'Prüfstand für Größen';

  it.each(['NFC', 'NFD'] as const)('may have umlauts, as %s', async (form) => {
    const folder = path.join(await newFolder(), 'Jürgen Müller'.normalize(form));
    await nodeDisk.makeFolder(folder);
    const files = loadSampleProject();
    const project = files['project.json']?.replace('"Tangara"', `"${title.normalize(form)}"`);
    const store = startStore(folder);
    const created = await store.create({ files: { ...files, 'project.json': project ?? '' } });
    await store.close(valueOf(created));
    const id = valueOf(created).projectId;
    const { folder: place } = valueOf(await store.locate(id));
    expect(path.basename(place)).toBe('prufstand-fur-gro-en-WH1MN5');
    const [entry] = await store.list();
    expect(entry?.name).toBe(title.normalize(form));

    // What the store reads stays as it is; the core writes NFC.
    const opened = valueOf(await store.open(id));
    const written = writeProject(opened.graph)['project.json'];
    valueOf(await store.write(opened.handle, { 'project.json': written }));
    expect((await store.list())[0]?.name).toBe(title.normalize('NFC'));
  });

  it('may be longer than 260 characters, for everything the store does', async () => {
    let folder = await newFolder();
    while (folder.length < 300) folder = path.join(folder, 'a long name of a folder, äöü');
    const store = startStore(folder);
    const files = loadEdgeCases();
    const created = valueOf(await store.create({ files }));
    await store.close(created);
    const { handle } = valueOf(await store.open(created.projectId));
    expect(problemOf(await startStore(folder).open(created.projectId))).toBe('project-in-use');
    const place = path.join(folder, 'projects', 'grenzfalle-000000', '.platform', elements);
    expect((await stat(place)).isFile() && place.length).toBeGreaterThan(350);
    valueOf(await store.checkpoint(handle, 'migration'));
    valueOf(await store.write(handle, { [notes]: undefined }));
    valueOf(await store.writeLocal(handle, 'ui', '{}'));
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
    await store.close(handle);
    const [entry] = await store.list();
    valueOf(await store.restoreBackup(handle.projectId, entry?.backups[0]?.id ?? ''));
    expect(valueOf(await store.open(handle.projectId)).files).toEqual(files);
  });

  it('may be anything in the title of a project', async () => {
    const root = fixedId(2);
    const store = startStore(await newFolder());
    const titles = ['../..', 'CON', '基板', '.hidden', 'a/b\\c:d*e?f"g<h>i|j', 'x'.repeat(200)];
    for (const [number, name] of titles.entries()) {
      const project = {
        formatVersion: 1,
        id: fixedId(100 + number),
        title: name,
        root,
        phases: [],
      };
      const objects = [{ id: root, type: 'element', key: 'EL-001', title: 'Device' }];
      const graph = createGraph({ schema: referenceSchema, project, objects });
      await store.close(valueOf(await store.create({ files: writeProject(graph) })));
    }
    const names = (await store.list()).map((entry) => entry.name);
    expect(names.sort()).toEqual([...titles].sort());
  });
});

describe('a change that hides', ON_REAL_DISK, () => {
  it('is noticed although size and time of the last change are the same', async () => {
    const { store, id, root } = await lay(loadEdgeCases());
    const { handle, files } = valueOf(await store.open(id));
    const file = path.join(root, elements);
    const { mtime, atime } = await stat(file);
    // Whole seconds: a finer time cannot be set back exactly on every system.
    await utimes(file, atime, new Date(Math.floor(mtime.getTime() / 1000) * 1000));
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
    const known = await stat(file);

    const changed = files[elements]?.replace(/"title":"[A-Za-z]/, '"title":"#') ?? '';
    await nodeDisk.write(file, Buffer.from(changed));
    await utimes(file, known.atime, known.mtime);
    const now = await stat(file);
    expect([now.size, now.mtimeMs]).toEqual([known.size, known.mtimeMs]);
    expect(problemOf(await store.write(handle, { [notes]: undefined }))).toBe('changed-outside');
  });
});
