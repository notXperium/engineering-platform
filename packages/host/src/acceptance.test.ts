// The acceptance of the stage without a window (05-teststrategie.md, section 5,
// T6): the whole sample project comes into being through the protocol, on the
// real disk, and is the same after a new start. The same through the window:
// apps/desktop/e2e/acceptance.test.ts. If only that one fails, the mistake is
// in the user interface.

import { readProject, writeProject, type Id } from '@platform/core/model';
import { createWorkFiles } from '@platform/artifacts';
import {
  buildSampleProject,
  differencesBetween,
  FilesComputer,
  hashOfContent,
  loadSampleFiles,
  ProtocolClient,
  referenceSchema,
  sampleWith,
  TestComputer,
} from '@platform/testing';
import { createFilesForService } from '@platform/testing/files-on-disk';
import { openFilesPlace } from '@platform/testing/files-place';
import { FilesClient } from '@platform/testing/service-files-contract';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';

const newFolder = temporaryFolders();

it('the sample project is made, linked, and the same after a new start', ON_REAL_DISK, async () => {
  const computer = new TestComputer({ folder: await newFolder(), disk: 'real' });
  const place = await createFilesForService(newFolder, createWorkFiles);
  const withFiles = new FilesComputer({ computer, place });
  const host = createHost(withFiles.application());
  const client = new FilesClient(await openFilesPlace(withFiles, undefined, host));
  expect(await client.get('projects.list', null)).toEqual([]);

  // Everything, with variants, where they are noted, the places of all boxes, and the files.
  await buildSampleProject(client, async (file, content) => {
    const cut = file.lastIndexOf('/');
    const [folder, name] = [file.slice(0, cut), file.slice(cut + 1)];
    const { added } = await client.add([{ name, content }], { placement: { folder } });
    return added[0] ?? '';
  });
  const { sessionId } = client;
  const findings = () => client.get('session.findings', { sessionId });
  expect(await findings()).toEqual([]);

  // What is not finished is found, and is no longer found when it is gone.
  const made = async (name: string, input: Record<string, string>) =>
    ((await client.run(name, input)).result as { readonly id: Id }).id;
  const loose = await made('element.create', { title: 'Loose element' });
  const open = await made('object.create', { type: 'interface', title: 'Open interface' });
  const end = client.copy?.objectsWithKey('EL-003')[0]?.id ?? '';
  await made('link.create', { type: 'connects', source: open, target: end });
  expect((await findings()).map(({ message, objects }) => [message, objects])).toEqual([
    [{ key: 'finding.interface-ends', params: { count: 1 } }, [open]],
    [{ key: 'finding.unplaced-element' }, [loose]],
  ]);
  await client.run('element.delete', { id: loose, children: 'delete' });
  await client.run('object.delete', { ids: [open] });
  expect(await findings()).toEqual([]);

  // The application ends and starts again.
  await client.close();
  const next = ProtocolClient.of(createHost(withFiles.application(2)));
  const [entry] = await next.get('projects.list', null);
  expect(entry).toMatchObject({ name: 'Tangara', objectCount: 70 });
  await next.open(entry?.id ?? '');
  const { copy } = next;
  if (!copy) throw new Error('No project is open.');
  expect(differencesBetween(copy, sampleWith())).toEqual([]);
  expect(await next.get('session.findings', { sessionId: next.sessionId })).toEqual([]);
  // The numbers of what is gone are not given out again.
  const last = await next.run('element.create', { title: 'One more' });
  expect(last.result).toMatchObject({ key: 'EL-024' });
  await next.get('session.undo', { sessionId: next.sessionId });
  await next.close();

  // The files are read and written again at once: the same bytes.
  const [folder = ''] = await computer.projectFolders();
  const files = await computer.projectFiles(folder);
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  expect(read.findings).toEqual([]);
  expect(writeProject(read.graph)).toEqual(files);
  // And the files of the user are those of the sample project.
  const opened = await place.files.open(withFiles.handsInProject(folder).locate(''));
  if (!opened.ok) throw new Error(opened.problem.code);
  const found = await opened.value.read();
  await opened.value.close();
  if (!found.ok) throw new Error(found.problem.code);
  expect(found.value.files.map(({ path, size, hash }) => [path, size, hash])).toEqual(
    [...loadSampleFiles()].map(([path, content]) => [path, content.length, hashOfContent(content)]),
  );
});
