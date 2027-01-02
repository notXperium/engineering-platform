// No path of this computer leaves the service: not in a message, but for the one
// answer that is there for it, not in the log and not in the diagnostics file
// (04-code-aufbau.md, sections 3 and 8). One long way through everything that
// concerns files, on the real disk, with what goes wrong on the way.

import { createWorkFiles } from '@platform/artifacts';
import type { Method } from '@platform/protocol';
import {
  buildSampleProject,
  FilesComputer,
  placeNames,
  TestComputer,
  type FilesOnComputer,
} from '@platform/testing';
import { createFilesForService } from '@platform/testing/files-on-disk';
import { openFilesPlace } from '@platform/testing/files-place';
import { FilesClient } from '@platform/testing/service-files-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';

const newFolder = temporaryFolders();

/** As the system writes it, as an address, and as JSON writes it within a text. */
const formsOf = (folder: string): readonly string[] =>
  [folder, folder.replaceAll('\\', '/'), encodeURI(folder.replaceAll('\\', '/'))].flatMap((one) => [
    one,
    JSON.stringify(one).slice(1, -1),
  ]);

it('no message, no log and no diagnostics file names one', { timeout: 120_000 }, async () => {
  const data = await newFolder();
  const visible = placeNames.join(await newFolder(), 'visible');
  const place: FilesOnComputer = await createFilesForService(newFolder, createWorkFiles);
  const computer = new TestComputer({ folder: data, disk: 'real' });
  const files = new FilesComputer({ computer, place });
  const host = createHost(files.application());
  const through = await openFilesPlace(files, undefined, host);
  const client = new FilesClient(through);
  const asked = new Set<Method>();
  const ask = client.ask.bind(client);
  client.ask = (method, params) => {
    asked.add(method);
    return ask(method, params);
  };
  const refused = async <M extends Method>(
    ...[method, params]: Parameters<typeof client.ask<M>>
  ) => {
    expect((await client.ask(method, params)).ok).toBe(false);
  };

  await buildSampleProject(client, async (file, content) => {
    const cut = file.lastIndexOf('/');
    const [folder, name] = [file.slice(0, cut), file.slice(cut + 1)];
    const { added } = await client.add([{ name, content }], { placement: { folder } });
    return added[0] ?? '';
  });
  const { sessionId } = client;
  const projectId = client.copy?.project.id ?? '';
  const [projectFolder = ''] = await computer.projectFolders();
  const inside = files.handsInProject(projectFolder);
  const front = 'files/mechanical/case-front.step';
  const id = client.at(front);

  // Outside, and the question that comes of it.
  await inside.rename(front, 'files/mechanical/front.step');
  await client.wait(() => client.paths().includes('files/mechanical/front.step'));
  await inside.rename('files/mechanical/front.step', 'files/mechanical/front-2.step');
  await inside.write('files/mechanical/front-2.step', 'changed');
  await client.wait(() => client.status.unclear.length + client.status.missing.length > 0);
  await client.wait(() => client.status.unclear.length === 1);
  const choice = { path: 'files/mechanical/front-2.step' };
  await refused('files.resolve', { sessionId, artifact: id, choice: { path: 'files/x.step' } });
  await client.get('files.resolve', { sessionId, artifact: id, choice });
  await client.get('session.findings', { sessionId });

  // Inside.
  await client.get('files.createFolder', { sessionId, path: 'files/tests' });
  await client.get('files.create', { sessionId, folder: 'files/tests', name: 'log.md' });
  await client.get('files.rename', { sessionId, path: 'files/tests/log.md', name: 'notes.md' });
  await client.get('files.move', { sessionId, paths: ['files/tests'], folder: 'files/assets' });
  await refused('files.move', { sessionId, paths: ['files/assets'], folder: 'files/assets/tests' });
  await client.get('files.open', { sessionId, id });
  await client.get('files.reveal', { sessionId, id });
  await client.get('files.copyPath', { sessionId, id });
  await client.get('files.read', { sessionId, id });
  await inside.write('files/loose.txt', 'loose');
  await client.wait(() => client.unregistered().includes('files/loose.txt'));
  await client.get('files.register', { sessionId, paths: ['files/loose.txt'] });

  // From outside, with everything that can go wrong.
  const token = await through.drop([{ name: 'Bracket/arm.step', content: 'arm' }]);
  const { selection } = await client.get('files.dropped', { sessionId, token });
  await client.get('files.cancel', { sessionId, selection: selection.token });
  await refused('files.dropped', { sessionId, token });
  const gone = await client.pick([{ name: 'gone.step', content: 'x' }]);
  for (const name of await place.outside.list()) {
    if (name.endsWith('gone.step')) await place.outside.remove(name);
  }
  const add = { sessionId, selection: gone.token, placement: 'by-type' as const };
  await refused('files.add', add);
  const missing = files.place.outside.locate('never/there.step');
  files.choose([missing]);
  const { selection: none } = await client.get('files.pick', { sessionId, what: 'files' });
  expect(none?.rejected).toEqual([{ name: 'there.step', reason: 'unreadable' }]);
  files.refuses = () => true;
  for (const method of ['files.open', 'files.copyPath'] as const) {
    await refused(method, { sessionId, id });
  }
  await refused('files.pick', { sessionId, what: 'folder' });
  await refused('files.delete', { sessionId, paths: ['files/loose.txt'] });
  files.refuses = undefined;
  await client.get('files.previewDelete', { sessionId, paths: ['files/assets'] });
  await client.get('files.delete', { sessionId, paths: ['files/assets'] });
  await client.get('session.undo', { sessionId });
  await client.wait(() => client.status.missing.length > 1);
  await client.get('files.status', { sessionId });

  // The folder of the project is away for a while.
  const root = inside.locate('');
  const away = place.handsIn(placeNames.folderOf(root));
  const name = placeNames.nameOf(root);
  if (process.platform !== 'win32') {
    await away.rename(name, `${name}-away`);
    await host.checkForChanges();
    await client.wait(() => client.status.problem !== undefined);
    await away.rename(`${name}-away`, name);
    await host.checkForChanges();
    await client.wait(() => client.status.problem === undefined);
  }

  await client.get('app.saveDiagnostics', { sessionId, includeProject: true });
  await client.get('projects.close', { sessionId });
  await client.get('projects.reveal', { projectId });
  files.choose([data]);
  await refused('app.moveProjects', null);
  files.choose([visible]);
  await client.get('app.moveProjects', null);
  await client.get('app.cancelMove', null);
  const shown = await client.get('app.projectsFolder', null);
  expect(shown).toEqual({ folder: visible });
  await client.get('app.useUsualFolder', null);
  await client.get('app.saveDiagnostics', {});

  const everyCall = [...asked].filter((method) => /^(files|app)\./.test(method)).sort();
  expect(everyCall).toEqual([
    ...['app.cancelMove', 'app.moveProjects', 'app.projectsFolder', 'app.saveDiagnostics'],
    ...['app.useUsualFolder', 'files.add', 'files.cancel', 'files.copyPath', 'files.create'],
    ...['files.createFolder', 'files.delete', 'files.dropped', 'files.move', 'files.open'],
    ...['files.pick', 'files.previewDelete', 'files.read', 'files.register', 'files.rename'],
    ...['files.resolve', 'files.reveal', 'files.status'],
  ]);

  const folders = [data, visible, place.outside.locate(''), placeNames.home(), root];
  const forbidden = folders.flatMap(formsOf);
  const find = (text: string) => forbidden.filter((folder) => text.includes(folder));
  const messages = client.received.map((message) => JSON.stringify(message));
  expect(messages.length).toBeGreaterThan(150);
  const naming = messages.filter((message) => find(message).length > 0);
  // The one answer that is there for it.
  expect(naming.map((message) => (JSON.parse(message) as { result: unknown }).result)).toEqual([
    shown,
  ]);
  expect(computer.log.length).toBeGreaterThan(100);
  expect(computer.log.filter((line) => find(line).length > 0)).toEqual([]);
  // What the user has called his files is no matter of the log either.
  expect(computer.log.join('\n')).not.toMatch(/case-front|front-2|Tangara|tangara|files\/|visible/);
  const packed = computer.diagnostics.flatMap((one) =>
    one.map(({ name: file, content }) => `${file}\n${new TextDecoder().decode(content)}`),
  );
  expect(packed.length).toBeGreaterThan(5);
  expect(packed.filter((text) => find(text).length > 0)).toEqual([]);
});
