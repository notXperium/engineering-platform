// What an interrupted write leaves, seen from the files (06-speicher.md,
// section 4, the table at the end).

import { createHash } from 'node:crypto';
import path from 'node:path';
import type { ProjectStore } from '@platform/core/ports';
import { createMemoryStore, loadEdgeCases, MemoryDisk, memoryFolder } from '@platform/testing';
import { allFiles, valueOf } from '@platform/testing/store-contract';
import { describe, expect, it } from 'vitest';

const files = loadEdgeCases();
const root = path.join(memoryFolder, 'projects', 'grenzfalle-000000', '.platform');
const id = '01MB0000000000000000000000';
const hashOf = (text: string): string => createHash('sha256').update(text).digest('hex');

interface World {
  readonly disk: MemoryDisk;
  readonly store: ProjectStore;
  readonly put: (name: string, text: string) => Promise<void>;
  readonly putPending: (pending: {
    files?: Record<string, string>;
    removed?: Record<string, string>;
  }) => Promise<void>;
  /** The files of the project, after making sure that nothing else is left. */
  readonly openAndLook: () => Promise<Record<string, string>>;
}

/** Each test has its own, so none can notice what another one does. */
async function begin(): Promise<World> {
  const disk = new MemoryDisk();
  const store = createMemoryStore({ disk });
  await store.close(valueOf(await store.create({ files })));
  const put = (name: string, text: string): Promise<void> =>
    disk.write(path.join(root, name), Buffer.from(text));
  return {
    disk,
    store,
    put,
    putPending: (pending) => put('pending.json', JSON.stringify(pending)),
    openAndLook: async () => {
      const opened = valueOf(await store.open(id));
      const left = Object.keys(await allFiles(disk, root));
      expect(left.filter((name) => /next|pending/.test(name))).toEqual([]);
      return opened.files;
    },
  };
}

const project = files['project.json']?.replace('"title": "', '"title": "New ') ?? '';

describe('files that wait beside the old ones', () => {
  it('are deleted without "pending.json"', async () => {
    const { put, openAndLook } = await begin();
    await put('project.json.next', project);
    await put('data/notes.jsonl.next', 'half a li');
    expect(await openAndLook()).toEqual(files);
  });

  it('take their places with it, project.json and schema.json as well', async () => {
    const { disk, store, put, putPending, openAndLook } = await begin();
    const next = {
      'project.json': project,
      'schema.json': '{"later":1}\n',
      'data/notes.jsonl': '',
    };
    for (const [name, text] of Object.entries(next)) await put(`${name}.next`, text);
    await putPending({
      files: Object.fromEntries(Object.entries(next).map(([name, text]) => [name, hashOf(text)])),
    });
    // The list shows the new state already, and changes nothing.
    const before = await allFiles(disk, root);
    expect((await store.list())[0]?.name).toBe('New Grenzfälle');
    expect(await allFiles(disk, root)).toEqual(before);
    expect(await openAndLook()).toEqual({ ...files, ...next });
  });

  it('are deleted if an old "pending.json" has come back that means others', async () => {
    const { put, putPending, openAndLook } = await begin();
    const later = files['data/links.jsonl']?.replace(/^.*\n/, '') ?? '';
    await put('data/links.jsonl.next', later);
    await put('data/notes.jsonl.next', 'of another write');
    await put('data/views.jsonl.next', 'nobody knows this one');
    await put('project.json.next', '{"formatVersion":1}');
    await putPending({
      files: {
        'data/links.jsonl': hashOf(later),
        'data/notes.jsonl': hashOf('of an earlier write'),
        'project.json': hashOf(project),
      },
    });
    expect(await openAndLook()).toEqual({ ...files, 'data/links.jsonl': later });
  });
});

describe('a backup that is put in place', () => {
  it('comes after the interrupted write, which is in the copy made before', async () => {
    const { disk, store, put, putPending } = await begin();
    await store.close(valueOf(await store.open(id)).handle);
    await put('project.json.next', project);
    await put('data/later.jsonl.next', '{}\n');
    await putPending({
      files: { 'project.json': hashOf(project), 'data/later.jsonl': hashOf('{}\n') },
    });
    valueOf(await store.restoreBackup(id, '2026-01-01T00-00-00Z-daily'));
    const names = Object.keys(await allFiles(disk, root));
    expect(names.sort()).toEqual([...Object.keys(files), 'local/state.json'].sort());
    const copy = path.join(memoryFolder, 'backups', id, '2026-01-01T00-00-00Z-restore-2');
    const copied = await allFiles(disk, copy);
    expect(copied).toMatchObject({ 'data/later.jsonl': '{}\n' });
    expect(copied['project.json']).toBe(Buffer.from(project).toString('latin1'));
  });
});

describe('files that are to go', () => {
  it('go if they still have the content the write knew', async () => {
    const { putPending, openAndLook } = await begin();
    const notes = files['data/notes.jsonl'] ?? '';
    await putPending({ files: {}, removed: { 'data/notes.jsonl': hashOf(notes) } });
    const others = Object.entries(files).filter(([name]) => name !== 'data/notes.jsonl');
    expect(await openAndLook()).toEqual(Object.fromEntries(others));
  });

  it('stay if a later write has given them another content', async () => {
    const { putPending, openAndLook } = await begin();
    await putPending({ files: {}, removed: { 'data/notes.jsonl': hashOf('earlier') } });
    expect(await openAndLook()).toEqual(files);
  });
});

describe('a "pending.json" from somebody else', () => {
  it.each([
    ['no JSON', '{"files":'],
    ['something else', '[1,2]'],
    ['wrong values', '{"files":{"project.json":1},"removed":["data/notes.jsonl"]}'],
  ])('does no harm: %s', async (_, text) => {
    const { put, openAndLook } = await begin();
    await put('project.json.next', project);
    await put('pending.json', text);
    expect(await openAndLook()).toEqual(files);
  });

  it('never reaches a file outside of the project', async () => {
    const { disk, putPending, openAndLook } = await begin();
    const outside = path.join(memoryFolder, 'settings.json');
    await disk.write(outside, Buffer.from('{}'));
    const name = path.posix.join('..', '..', '..', 'settings.json');
    await putPending({ files: { [name]: hashOf('{}') }, removed: { [name]: hashOf('{}') } });
    expect(await openAndLook()).toEqual(files);
    expect(Buffer.from((await disk.read(outside)) ?? []).toString()).toBe('{}');
  });
});
