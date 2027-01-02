// The list of texts in "testing" against what the service, the protocol and
// the store really give. "texts" compares that list with the texts, so in the
// end there is no key without a text and no text without a key.

import { dataFilePath, type TextRef } from '@platform/core/model';
import type { ProjectStore, StoreProblem, StoreResult } from '@platform/core/ports';
import { checkRequest } from '@platform/protocol';
import {
  createMemoryStore,
  loadSampleProject,
  MemoryDisk,
  sampleFormat,
  serviceTextRefs,
  systemError,
  textRefs,
} from '@platform/testing';
import { expect, it } from 'vitest';
import { hostTexts, moveTexts, oldFoldersTexts } from './problems.ts';

const files = loadSampleProject();
const { id } = JSON.parse(files['project.json'] ?? '') as { readonly id: string };

const valueOf = <T>(result: StoreResult<T>): T => {
  if (!result.ok) throw new Error(result.problem.code);
  return result.value;
};

/** Every problem that is the store's own, brought about for real. */
async function storeProblems(): Promise<readonly StoreProblem[]> {
  const problems: StoreProblem[] = [];
  const note = (result: StoreResult<unknown>) => {
    if (!result.ok) problems.push(result.problem);
  };
  const failing = (error: Error) => {
    const disk = new MemoryDisk();
    disk.makeFolder = () => Promise.reject(error);
    return createMemoryStore({ disk }).create({ files });
  };
  note(await failing(systemError('ENOSPC')));
  note(await failing(new TypeError('secret')));

  const disk = new MemoryDisk();
  const store: ProjectStore = createMemoryStore({ disk });
  const handle = valueOf(await store.create({ files }));
  note(await store.create({ files }));
  note(await store.open(id));
  note(await store.open('unknown'));
  note(await store.readLocal(handle, 'lock'));
  const { folder } = await (async () => {
    await store.close(handle);
    return valueOf(await store.locate(id));
  })();
  note(await store.checkForChanges(handle));
  note(await store.restoreBackup(id, 'unknown'));
  const opened = valueOf(await store.open(id));
  // The disk in memory takes the paths of this computer.
  const slash = folder.includes('\\') ? '\\' : '/';
  const model = `${slash}.platform`;
  await disk.write(`${folder}${model}${slash}schema.json`, new TextEncoder().encode('{ }'));
  note(await store.write(opened.handle, { [dataFilePath('notes')]: undefined }));
  await store.close(opened.handle);

  // The same project in a second folder.
  for (const part of ['', model]) await disk.makeFolder(`${folder} copy${part}`);
  for (const name of ['project.json', 'schema.json']) {
    const content = await disk.read(`${folder}${model}${slash}${name}`);
    if (content) await disk.write(`${folder} copy${model}${slash}${name}`, content);
  }
  for (const { problem } of await store.list()) if (problem) problems.push(problem);

  // A link in the place of a folder, and then in that of a file.
  const linked = disk.copy();
  await linked.remove(`${folder} copy`);
  const list = () => createMemoryStore({ disk: linked }).list();
  linked.isLink = (place?: string) => Promise.resolve(place?.endsWith('.platform') ?? false);
  for (const { problem } of await list()) if (problem) problems.push(problem);
  linked.isLink = () => Promise.resolve(false);
  linked.links = () => Promise.resolve(['project.json']);
  for (const { problem } of await list()) if (problem) problems.push(problem);

  const broken = { from: 1, migrate: () => ({}) };
  note(await createMemoryStore({ disk, format: sampleFormat([broken]) }).open(id));
  return problems;
}

const formOf = ({ key, params = {} }: TextRef) => [key, Object.keys(params).sort()];

it('names every text of the store, with the same parameters', async () => {
  const given = (await storeProblems()).map(({ message }) => formOf(message));
  const listed = textRefs.filter(({ key }) => key.startsWith('error.store.')).map(formOf);
  expect(given.sort()).toEqual(listed.sort());
});

it('names every text of the service', () => {
  const own = [hostTexts, moveTexts, oldFoldersTexts].flatMap((texts) => Object.values(texts));
  expect(serviceTextRefs.map(({ key }) => key).sort()).toEqual(own.sort());
});

it('names every text of the protocol', () => {
  const request = { v: 1, kind: 'request', id: 1, params: null };
  const wrong = [
    { ...request, method: 'gadgets.list' },
    { ...request, method: 'app.info', params: {} },
    { ...request, method: 'app.info', params: undefined },
    { ...request, method: 'projects.open' },
    { ...request, method: 'projects.open', params: {} },
    { ...request, method: 'projects.open', params: { projectId: 5 } },
    { ...request, method: 'projects.open', params: { projectId: '' } },
    { ...request, method: 'projects.open', params: { projectId: 'a', more: 1 } },
    { ...request, method: 'local.set', params: { sessionId: 'a', key: 'a', value: [undefined] } },
  ];
  const known = new Set(textRefs.map(({ key }) => key));
  const given = wrong.map((message) => {
    const checked = checkRequest(message);
    return checked.ok ? 'accepted' : checked.error.message.key;
  });
  expect(new Set(given).size).toBeGreaterThan(5);
  expect(given.filter((key) => !known.has(key))).toEqual([]);
});
