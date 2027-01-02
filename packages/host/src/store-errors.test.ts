// Whatever the store reports, only a code and the reference to a text leave the
// service: no cause, no path, no answer of the system. Every problem goes the
// whole way, over a channel that hands on copies like the one of Electron
// (structuredClone), where an error keeps its message and its stack.

import { readProject, type Graph } from '@platform/core/model';
import type { OpenedProject, ProjectStore, StoreProblem, StoreResult } from '@platform/core/ports';
import type { CommandError } from '@platform/protocol';
import {
  createChannelPair,
  loadSampleProject,
  ProtocolClient,
  referenceSchema,
  TestComputer,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { SAVE_AFTER_MS } from './project-session.ts';

const secret = '/home/somebody/Projects/Secret lamp';
const cause = () =>
  Object.assign(new Error(`EACCES: permission denied, open '${secret}'`), { path: secret });

const text = (key: string, params?: Record<string, string>) => ({ key, ...(params && { params }) });
const ofFile = (code: string) => ({
  file: `${secret}/project.json`,
  message: text(`error.open-project.${code}`, { file: 'project.json' }),
});
/** With more than the text needs: none of it may go on. */
const plain = <Code extends string>(code: Code) => ({
  code,
  message: text(`error.store.${code}`, { system: 'EACCES', folder: secret }),
});

/** All of them; the compiler complains when one is missing. */
const problems: Record<StoreProblem['code'], StoreProblem> = {
  'missing-file': { code: 'missing-file', ...ofFile('missing-file') },
  'unreadable-file': { code: 'unreadable-file', ...ofFile('unreadable-file') },
  'invalid-project': { code: 'invalid-project', ...ofFile('invalid-project') },
  'newer-format': { code: 'newer-format', ...ofFile('newer-format') },
  'older-format': { code: 'older-format', ...ofFile('older-format') },
  'disk-failed': {
    ...plain('disk-failed'),
    system: secret,
  },
  unexpected: { ...plain('unexpected'), cause: cause() },
  'migration-failed': {
    ...plain('migration-failed'),
    backupId: secret,
    cause: { code: 'failed-step', from: 1, cause: cause() } as never,
  },
  'duplicate-project': plain('duplicate-project'),
  'linked-folder': plain('linked-folder'),
  'linked-file': plain('linked-file'),
  'unknown-project': plain('unknown-project'),
  'unknown-backup': plain('unknown-backup'),
  'project-in-use': plain('project-in-use'),
  'project-not-open': plain('project-not-open'),
  'changed-outside': plain('changed-outside'),
  'invalid-name': plain('invalid-name'),
  'project-exists': plain('project-exists'),
};

const codes: Record<StoreProblem['code'], CommandError['code']> = {
  'unknown-project': 'not-found',
  'unknown-backup': 'not-found',
  'project-in-use': 'conflict',
  'changed-outside': 'conflict',
  'invalid-name': 'invalid-input',
  'missing-file': 'internal',
  'unreadable-file': 'internal',
  'invalid-project': 'internal',
  'newer-format': 'internal',
  'older-format': 'internal',
  'disk-failed': 'internal',
  unexpected: 'internal',
  'migration-failed': 'internal',
  'duplicate-project': 'internal',
  'linked-folder': 'internal',
  'linked-file': 'internal',
  'project-not-open': 'internal',
  'project-exists': 'internal',
};

const handle = { projectId: '01MA82GVV8E0EFM5SV2ZTCZ3FA' };
const good = <T>(value: T): Promise<StoreResult<T>> => Promise.resolve({ ok: true, value });

function openedProject(): OpenedProject & { readonly graph: Graph } {
  const files = loadSampleProject();
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return { handle, files, graph: read.graph, findings: read.findings };
}

/** A store in which everything works, except for what a test changes. */
function storeWith(changes: Partial<ProjectStore>): ProjectStore {
  return {
    list: () => Promise.resolve([]),
    create: () => good(handle),
    open: () => good(openedProject()),
    write: () => good(undefined),
    checkpoint: () => good(undefined),
    onExternalChange: () => () => undefined,
    checkForChanges: () => good(false),
    useUsualFolder: () => good(undefined),
    reload: () => good(openedProject()),
    close: () => Promise.resolve(),
    restoreBackup: () => good(undefined),
    setListed: () => good(undefined),
    locate: () => good({ folder: secret }),
    projectsFolder: () => good({ folder: secret }),
    moveProjects: () => Promise.resolve({ ok: true, forTrash: [secret] }),
    readLocal: () => good(undefined),
    writeLocal: () => good(undefined),
    ...changes,
  };
}

function begin(changes: Partial<ProjectStore>) {
  const computer = new TestComputer();
  const host = createHost({ ...computer.application(), openStore: () => storeWith(changes) });
  return { computer, host, client: ProtocolClient.of(host) };
}

/** As text, with what JSON would leave out of an error. */
function everythingIn(value: unknown): string {
  if (value instanceof Error) {
    return [value.message, value.stack, ...Object.values(value).map(everythingIn)].join('\n');
  }
  if (typeof value !== 'object' || value === null) return String(value);
  return Object.entries(value)
    .map(([key, inner]) => `${key} ${everythingIn(inner)}`)
    .join('\n');
}

it('no problem stands under the name of another one', () => {
  expect(Object.values(problems).map(({ code }) => code)).toEqual(Object.keys(problems));
});

describe.each(Object.values(problems).map((problem) => [problem.code, problem] as const))(
  'the problem "%s" of the store',
  (code, problem) => {
    const bad = () => Promise.resolve({ ok: false, problem } as const);
    const { key } = problem.message;
    const params = 'file' in problem ? { params: { file: 'project.json' } } : {};
    const message = { key, ...params };
    const error = { code: codes[code], message };
    const { projectId } = handle;
    const init = { title: 'Lamp', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };

    it('becomes an error of the protocol in every call, and takes nothing along', async () => {
      const seen: unknown[] = [];
      const refusal = async (
        changes: Partial<ProjectStore>,
        ask: (client: ProtocolClient) => Promise<CommandError | undefined>,
        expected: object = error,
      ) => {
        const { computer, client } = begin(changes);
        expect(await ask(client)).toEqual(expected);
        seen.push(client.received, computer.log);
      };
      await refusal({ create: bad }, (client) => client.refusal('projects.create', init));
      await refusal({ open: bad }, (client) => client.refusal('projects.open', { projectId }));
      await refusal({ locate: bad }, (client) => client.refusal('projects.open', { projectId }));
      await refusal({ locate: bad }, (client) => client.refusal('projects.reveal', { projectId }));
      await refusal({ setListed: bad }, (client) =>
        client.refusal('projects.remove', { projectId }),
      );
      await refusal({ locate: bad }, (client) =>
        client.refusal('projects.remove', { projectId, deleteFiles: true }),
      );
      await refusal({ restoreBackup: bad }, (client) =>
        client.refusal('projects.restoreBackup', { projectId, backupId: 'b' }),
      );
      const inSession =
        (use: (client: ProtocolClient, sessionId: string) => Promise<CommandError | undefined>) =>
        async (client: ProtocolClient) => {
          await client.open(projectId);
          return use(client, client.sessionId);
        };
      await refusal(
        { readLocal: bad },
        inSession((client, sessionId) => client.refusal('local.get', { sessionId, key: 'ui' })),
      );
      await refusal(
        { writeLocal: bad },
        inSession((client, sessionId) =>
          client.refusal('local.set', { sessionId, key: 'ui', value: 1 }),
        ),
      );
      await refusal(
        { write: bad },
        inSession(async (client, sessionId) => {
          await client.run('project.update', { title: 'New' });
          return client.refusal('session.save', { sessionId });
        }),
      );
      await refusal(
        { write: bad },
        inSession(async (client, sessionId) => {
          await client.run('project.update', { title: 'New' });
          return client.refusal('projects.close', { sessionId });
        }),
        {
          code: 'conflict',
          message: { key: 'error.conflict.unsaved-changes' },
          issues: [{ path: '', ...error }],
        },
      );
      expect(everythingIn(seen)).not.toMatch(/somebody|Secret|permission denied/);
      expect(everythingIn(seen.filter((_, index) => index % 2 === 0))).not.toContain('EACCES');
    });

    it('stands in the events and in the list with nothing but code and message', async () => {
      const outside = { ...problems['changed-outside'] };
      const { computer, host, client } = begin({
        list: () =>
          Promise.resolve([
            { id: projectId, name: 'Lamp', backups: [], problem: problem as never },
          ]),
        open: () => good({ ...openedProject(), backupProblem: problem as never }),
        write: () => Promise.resolve({ ok: false, problem: outside }),
        reload: bad,
        checkForChanges: bad,
      });
      const [entry] = await client.get('projects.list', null);
      expect(entry?.problem).toEqual({ code, message });
      const { sessionId, backupProblem } = await client.get('projects.open', { projectId });
      expect(backupProblem).toEqual({ code, message });
      client.sessionId = sessionId;
      client.rev = 0;
      await client.run('project.update', { title: 'New' });
      computer.timer.pass(SAVE_AFTER_MS);
      expect(await client.event('session.saveFailed')).toEqual({ sessionId, error });
      await host.checkForChanges();
      await client.snapshot();
      expect(everythingIn([client.received, computer.log])).not.toMatch(
        /somebody|Secret|permission denied/,
      );
    });
  },
);

it('the channel of the tests hands on an error with its message, like the real one', async () => {
  const { client, service } = createChannelPair();
  const arrived = new Promise((resolve) => {
    client.onMessage(resolve);
  });
  service.send({ problem: problems.unexpected });
  expect(everythingIn(await arrived)).toContain(secret);
});

it('a mistake in the service is answered, and the log tells where without a path', async () => {
  const { computer, client } = begin({ list: () => Promise.reject(cause()) });
  expect(await client.refusal('projects.list', null)).toEqual({
    code: 'internal',
    message: { key: 'error.internal' },
  });
  const log = computer.log.join('\n');
  expect(log).toContain('"event":"crash"');
  expect(log).toMatch(/store-errors\.test\.ts:\d+:\d+/);
  expect(log).not.toMatch(/somebody|Secret|packages/);
  expect(await client.get('app.info', null)).toMatchObject({ protocolVersion: 1 });
});
