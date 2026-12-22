// The real service, with its projects in memory and on the real disk, and the
// service for tests of the user interface: all three do the same.

import {
  brokenProjectNames,
  createChannelPair,
  createStandInService,
  loadBrokenProject,
  loadEdgeCases,
  loadSampleProject,
  ProtocolClient,
  TestComputer,
  type StandInProject,
  type StandInServiceOptions,
} from '@platform/testing';
import { describeServiceContract, type StartService } from '@platform/testing/service-contract';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import { composeSchema } from '@platform/core/model';
import { createHost } from './host.ts';
import { moduleEngines, moduleModels } from './modules.ts';
import { SAVE_AFTER_MS } from './project-session.ts';

const newFolder = temporaryFolders();

const startOn =
  (computerFor: () => Promise<TestComputer>): StartService =>
  async (projects) => {
    const computer = await computerFor();
    for (const project of projects) await computer.addProject(project);
    const host = createHost(computer.application());
    return {
      connect: () => {
        const { client, service } = createChannelPair();
        host.serve(service);
        return client;
      },
      passTime: () => {
        computer.timer.pass(SAVE_AFTER_MS);
      },
    };
  };

const inMemory = startOn(() => Promise.resolve(new TestComputer()));
const onDisk = startOn(async () => new TestComputer({ folder: await newFolder(), disk: 'real' }));

function sameModules(): StandInServiceOptions {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  return {
    schema: composed.schema,
    commands: moduleEngines.flatMap((module) => module.commands ?? []),
    modules: moduleModels,
    rules: moduleModels.flatMap((module) => module.rules ?? []),
  };
}

const standIn: StartService = (projects) => {
  const service = createStandInService({ ...sameModules(), projects });
  return Promise.resolve({
    connect: () => {
      const { client, service: end } = createChannelPair();
      service.serve(end);
      return client;
    },
    passTime: () => undefined,
  });
};

describeServiceContract('in memory', inMemory, { timeout: 60_000 });
describeServiceContract('on the disk', onDisk, ON_REAL_DISK);
describeServiceContract('for tests of the user interface', standIn, { timeout: 60_000 });

/** Everything that can be asked without changing anything. The id of the session is its own. */
async function lookAt(start: StartService, project: StandInProject & { folder: string }) {
  const place = await start([project]);
  const client = new ProtocolClient(place.connect());
  const list = await client.get('projects.list', null);
  const projectId = list[0]?.id ?? '';
  const refusal = await client.refusal('projects.open', { projectId });
  if (refusal) return { list, refusal };
  const snapshot = await client.open(projectId);
  const { sessionId } = client;
  return {
    list,
    snapshot,
    findings: await client.get('session.findings', { sessionId }),
    hits: await client.get('session.search', { sessionId, text: 'e' }),
    listWhileOpen: await client.get('projects.list', null),
  };
}

describe('the service for tests', () => {
  const projects = [
    ['the sample project', loadSampleProject()],
    ['the edge cases', loadEdgeCases()],
    ...brokenProjectNames().map((name) => [name, loadBrokenProject(name)] as const),
    ['no file at all', { 'data/x.jsonl': '' }],
  ] as const;

  it.each(projects)('shows the same as the real one: %s', async (_, files) => {
    const project = { files, folder: 'some-folder' };
    expect(await lookAt(standIn, project)).toEqual(await lookAt(inMemory, project));
  });
});
