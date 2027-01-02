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
} from '@platform/testing';
import { createFilesForService } from '@platform/testing/files-on-disk';
import { openFilesPlace } from '@platform/testing/files-place';
import {
  describeFilesService,
  type StartFilesService,
} from '@platform/testing/service-files-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { createHost } from './host.ts';
import { moduleEngines, moduleModels } from './modules.ts';

const newFolder = temporaryFolders();

const startOn =
  (options: () => Promise<FilesComputerOptions>): StartFilesService =>
  async (project) => {
    const computer = new FilesComputer(await options());
    if (project) await computer.addProject(project);
    return openFilesPlace(computer, project, createHost(computer.application()));
  };

const standIn: StartFilesService = async (project) => {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  const service = createStandInService({
    schema: composed.schema,
    commands: moduleEngines.flatMap((module) => module.commands ?? []),
    modules: moduleModels,
    rules: moduleModels.flatMap((module) => module.rules ?? []),
    projects: project ? [project] : [],
    newProjectsHaveFiles: true,
  });
  const text = project?.files['project.json'];
  const { id } = JSON.parse(text ?? '{"id":""}') as { readonly id: string };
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
          service.filesOf(id).write(path, content);
        }),
      rename: (from, to) =>
        now(() => {
          service.filesOf(id).rename(from, to);
        }),
      remove: (path) =>
        now(() => {
          service.filesOf(id).remove(path);
        }),
      makeFolder: (path) =>
        now(() => {
          service.filesOf(id).makeFolder(path);
        }),
      read: (path) => Promise.resolve(service.filesOf(id).read(path)),
      list: () => Promise.resolve(service.filesOf(id).list()),
    },
    choose: (chosen) =>
      now(() => {
        service.choose(chosen);
      }),
    drop: (dropped) => Promise.resolve(service.drop(dropped)),
    settle: () => new Promise((resolve) => setImmediate(resolve)),
    inDoubt: (artifact, kind, paths) =>
      now(() => {
        service.filesOf(id).ask(artifact, kind, paths);
      }),
    saveUnnoticed: (path, content) =>
      now(() => {
        service.filesOf(id).saveUnnoticed(path, content);
      }),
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
  { timeout: 120_000, isReal: true },
);
describeFilesService('for tests of the user interface', standIn);
