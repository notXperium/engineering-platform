// The calls about files: the real service with files in memory and on the real
// disk, and the service for tests of the user interface. All three do the same.

import { createWorkFiles } from '@platform/artifacts';
import { composeSchema } from '@platform/core/model';
import {
  createChannelPair,
  createStandInService,
  FilesComputer,
  filesInMemory,
  TestComputer,
  type FilesComputerOptions,
  type SourceFile,
} from '@platform/testing';
import { createFilesForService } from '@platform/testing/files-on-disk';
import {
  describeFilesService,
  type StartFilesService,
} from '@platform/testing/service-files-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { createHost } from './host.ts';
import { moduleEngines, moduleModels } from './modules.ts';

const newFolder = temporaryFolders();

/** A folder is chosen as a whole, and a single file by itself. */
const topsOf = (files: readonly SourceFile[]): readonly string[] => [
  ...new Set(files.map(({ name }) => name.split('/')[0] ?? '')),
];

const startOn =
  (options: () => Promise<FilesComputerOptions>): StartFilesService =>
  async (project) => {
    const computer = new FilesComputer(await options());
    const inside = await computer.addProject(project);
    const host = createHost(computer.application());
    const { outside } = computer.place;
    let choices = 0;
    const prepare = async (files: readonly SourceFile[]): Promise<readonly string[]> => {
      // Each time from another folder, as if nothing else lay there.
      const folder = `choice-${String(++choices)}`;
      for (const { name, content } of files) await outside.write(`${folder}/${name}`, content);
      // They have lain there for a while.
      await computer.place.settle();
      return topsOf(files).map((top) => outside.locate(`${folder}/${top}`));
    };
    return {
      connect: () => {
        const { client, service } = createChannelPair();
        host.serve(service);
        return client;
      },
      inside,
      choose: async (files) => {
        computer.choose(await prepare(files));
      },
      drop: async (files) => computer.drop(await prepare(files)),
      settle: () => computer.place.settle(),
      system: computer,
    };
  };

const standIn: StartFilesService = async (project) => {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  const service = createStandInService({
    schema: composed.schema,
    commands: moduleEngines.flatMap((module) => module.commands ?? []),
    modules: moduleModels,
    rules: moduleModels.flatMap((module) => module.rules ?? []),
    projects: [project],
  });
  const { id } = JSON.parse(project.files['project.json'] ?? '') as { readonly id: string };
  const files = service.filesOf(id);
  const now = (work: () => void) => Promise.resolve().then(work);
  return Promise.resolve({
    connect: () => {
      const { client, service: end } = createChannelPair();
      service.serve(end);
      return client;
    },
    inside: {
      write: (path, content) =>
        now(() => {
          files.write(path, content);
        }),
      rename: (from, to) =>
        now(() => {
          files.rename(from, to);
        }),
      remove: (path) =>
        now(() => {
          files.remove(path);
        }),
      makeFolder: (path) =>
        now(() => {
          files.makeFolder(path);
        }),
      read: (path) => Promise.resolve(files.read(path)),
      list: () => Promise.resolve(files.list()),
    },
    choose: (chosen) =>
      now(() => {
        service.choose(chosen);
      }),
    drop: (dropped) => Promise.resolve(service.drop(dropped)),
    settle: () => new Promise((resolve) => setImmediate(resolve)),
    system: service.system,
  });
};

describeFilesService(
  'in memory, as on Linux',
  startOn(() => Promise.resolve({})),
);
describeFilesService(
  'in memory, as on a Mac, without identifiers',
  startOn(() =>
    Promise.resolve({ place: filesInMemory({ seesCapitals: false, namesFiles: false }) }),
  ),
);
describeFilesService(
  'on the disk of this computer',
  startOn(async () => ({
    place: await createFilesForService(newFolder, createWorkFiles),
    computer: new TestComputer({ folder: await newFolder(), disk: 'real' }),
  })),
  { timeout: 120_000 },
);
describeFilesService('for tests of the user interface', standIn);
