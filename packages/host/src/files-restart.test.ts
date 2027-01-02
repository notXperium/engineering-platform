// A file that was renamed or moved outside keeps its artifact and its links, while
// the application runs and while it does not ("Fertig, wenn" of the stage): on the
// disk of this computer, and the same in memory.

import { createWorkFiles } from '@platform/artifacts';
import {
  FilesComputer,
  filesInMemory,
  loadSampleFiles,
  loadSampleProject,
  TestComputer,
  type FilesComputerOptions,
} from '@platform/testing';
import { createFilesForService } from '@platform/testing/files-on-disk';
import { openFilesPlace } from '@platform/testing/files-place';
import { FilesClient } from '@platform/testing/service-files-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';

const newFolder = temporaryFolders();
const project = { files: loadSampleProject(), folder: 'tangara' };
const { id: projectId } = JSON.parse(project.files['project.json'] ?? '') as { id: string };
const front = 'files/mechanical/case-front.step';

const places: readonly (readonly [string, () => Promise<FilesComputerOptions>])[] = [
  ['in memory', () => Promise.resolve({ place: filesInMemory() })],
  [
    'on the disk of this computer',
    async () => ({
      place: await createFilesForService(newFolder, createWorkFiles),
      computer: new TestComputer({ folder: await newFolder(), disk: 'real' }),
    }),
  ],
];

it.each(places)(
  'a renamed and moved file keeps its links, in use and over a new start: %s',
  { timeout: 120_000 },
  async (_, options) => {
    const computer = new FilesComputer(await options());
    const inside = await computer.addProject(project);
    for (const [path, content] of loadSampleFiles()) await inside.write(path, content);
    await computer.place.settle();

    /** As with each start of the application: nothing is known but what is on the disk. */
    const start = async (process: number) => {
      const host = createHost(computer.application(process));
      const client = new FilesClient(await openFilesPlace(computer, project, host));
      await client.open(projectId);
      await client.wait(() => client.eventsAbout('files.changed').at(-1)?.status.watching === true);
      return { host, client };
    };
    const isSettled = ({ status }: FilesClient) =>
      status.missing.length + status.unclear.length + status.unregistered.length === 0;

    const first = await start(1);
    await first.client.wait(() => isSettled(first.client));
    const id = first.client.at(front);
    const enclosure = first.client.element('Enclosure');
    const { rev } = first.client;
    // Nothing had to be entered: size and hash of the sample project are those of its files.
    expect(rev).toBe(0);

    // While it runs.
    await inside.rename(front, 'files/mechanical/front cover.step');
    await first.client.wait(() =>
      first.client.paths().includes('files/mechanical/front cover.step'),
    );
    expect(first.client.at('files/mechanical/front cover.step')).toBe(id);
    expect(first.client.filesAt(enclosure)).toEqual([
      'case-back.step (original)',
      'front cover.step (original)',
    ]);
    await first.client.close();

    // While it does not: renamed once more, moved, and a whole folder renamed.
    await inside.rename('files/mechanical/front cover.step', 'files/printed/Gehäuse vorn.step');
    await inside.rename('files/electronics', 'files/boards');
    const second = await start(2);
    await second.client.wait(() =>
      second.client.paths().includes('files/printed/Gehäuse vorn.step'),
    );
    expect(second.client.at('files/printed/Gehäuse vorn.step')).toBe(id);
    expect(second.client.copy?.object(id)?.title).toBe('Gehäuse vorn.step');
    expect(second.client.filesAt(enclosure)).toEqual([
      'Gehäuse vorn.step (original)',
      'case-back.step (original)',
    ]);
    expect(second.client.paths().filter((path) => path.startsWith('files/boards/'))).toHaveLength(
      3,
    );
    expect(isSettled(second.client)).toBe(true);
    await second.client.compare();
    await second.client.close();

    // And all of that is in the files of the project.
    const third = await start(3);
    expect(third.client.rev).toBe(0);
    expect(third.client.at('files/printed/Gehäuse vorn.step')).toBe(id);
    expect(isSettled(third.client)).toBe(true);
    await third.client.close();
  },
);
