// The service for files where it is hard: something happens while something else
// is under way, the disk or the system refuses, a question is answered too late.
// What it does when all goes well stands in service-files.test.ts.

import type { FilesProblem, FilesResult, WorkFiles, WorkFolder } from '@platform/core/ports';
import {
  FilesComputer,
  filesInMemory,
  hashOfContent,
  INDEX_FILE,
  loadSampleWithoutFiles,
} from '@platform/testing';
import { openFilesPlace } from '@platform/testing/files-place';
import { FilesClient } from '@platform/testing/service-files-contract';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { SELECTION_LASTS_MS } from './selections.ts';

const project = { files: loadSampleWithoutFiles(), folder: 'tangara' };
const { id: projectId } = JSON.parse(project.files['project.json'] ?? '') as { id: string };

type Changes = Partial<WorkFolder>;
interface Setup {
  readonly workFiles?: Readonly<Record<string, string>>;
  /** What is different about the folder of the project, each time it is opened. */
  readonly change?: (folder: WorkFolder) => Changes;
  readonly open?: (
    open: () => Promise<FilesResult<WorkFolder>>,
  ) => Promise<FilesResult<WorkFolder>>;
}

/** The same folder, but for some functions. */
function changed(
  files: WorkFiles,
  { change = () => ({}), open = (now) => now() }: Setup,
): WorkFiles {
  return {
    open: (folder) =>
      open(async () => {
        const opened = await files.open(folder);
        if (!opened.ok) return opened;
        const { value } = opened;
        const changes = change(value);
        return {
          ok: true,
          value: new Proxy(value, {
            get: (target, name) => {
              const own: unknown = Reflect.get(changes, name);
              if (own !== undefined) return own;
              const given: unknown = Reflect.get(target, name);
              return typeof given === 'function' ? (given.bind(target) as unknown) : given;
            },
          }),
        };
      }),
  };
}

async function begin(setup: Setup = {}) {
  const place = filesInMemory();
  const { disk } = place;
  const files = changed(place.files, setup);
  const computer = new FilesComputer({ place: { ...place, files } });
  const inside = await computer.addProject({ ...project, workFiles: setup.workFiles ?? {} });
  await place.settle();
  const host = createHost(computer.application());
  const through = await openFilesPlace(computer, project, host);
  const client = new FilesClient(through);
  await client.open(projectId);
  const isReady = () => client.eventsAbout('files.changed').at(-1)?.status.watching === true;
  return {
    ...{ computer, disk, inside, host, client, place: through },
    sessionId: client.sessionId,
    ready: () => client.wait(isReady),
    window: () => new FilesClient(through),
    log: () => computer.computer.log.map((line) => JSON.parse(line) as Record<string, unknown>),
  };
}
const beginReady = async (setup: Setup = {}) => {
  const begun = await begin(setup);
  await begun.ready();
  return begun;
};

/** A promise that the test keeps when it wants to. */
function held<T = void>() {
  let release: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}
const failing = (problem: FilesProblem) => Promise.resolve({ ok: false as const, problem });
const breathe = () => new Promise((resolve) => setImmediate(resolve));
const caseStep = 'files/mechanical/case.step';

describe('opening a project', () => {
  it('is done before anything is known about its files', async () => {
    const reading = held();
    const { client, sessionId, place, ready } = await begin({
      workFiles: { 'files/a.step': 'a' },
      change: (folder) => ({ read: (folders) => reading.promise.then(() => folder.read(folders)) }),
    });
    for (let count = 0; count < 5; count++) await place.settle();
    expect(await client.get('files.status', { sessionId })).toEqual({
      scanning: true,
      watching: false,
      folders: [],
      missing: [],
      unclear: [],
      unregistered: [],
    });
    expect(client.eventsAbout('files.changed')).toEqual([]);
    // The user goes on working meanwhile.
    await client.run('project.update', { title: 'Meanwhile' });
    reading.release();
    await ready();
    expect(client.unregistered()).toEqual(['files/a.step']);
  });

  it('does not wait with the first comparison until changes are noticed, and compares once more then', async () => {
    const beginning = held();
    const { client, disk, inside, place, ready } = await begin({
      workFiles: { 'files/a.step': 'a' },
      change: (folder) => ({
        watch: (listener) => beginning.promise.then(() => folder.watch(listener)),
      }),
    });
    await client.wait(() => client.eventsAbout('files.changed').length === 1);
    expect(client.status).toMatchObject({ scanning: false, watching: false });
    // Nobody hears of this one.
    disk.write(inside.locate('files/b.step'), 'b');
    await place.settle();
    expect(client.unregistered()).toEqual(['files/a.step']);
    beginning.release();
    await ready();
    await client.wait(() => client.unregistered().includes('files/b.step'));
  });

  it('works without a watch: it looks when the window comes to the front, and the log says so', async () => {
    const { client, host, inside, place, log } = await begin({
      change: () => ({
        watch: () => Promise.resolve({ isRunning: false, stop: () => Promise.resolve() }),
      }),
    });
    await client.wait(() => client.eventsAbout('files.changed').length === 1);
    await inside.write('files/a.step', 'a');
    for (let count = 0; count < 3; count++) await place.settle();
    expect(client.unregistered()).toEqual([]);
    await host.checkForChanges();
    await client.wait(() => client.unregistered().includes('files/a.step'));
    expect(client.status.watching).toBe(false);
    expect(log()).toContainEqual(
      expect.objectContaining({ event: 'files', what: 'watch', outcome: 'not-possible' }),
    );
  });

  it('finds a file that came and went at once, which no watch tells, when the window comes to the front', async () => {
    // The library leaves out what was made and removed in one bundle of changes, so the
    // service believes for a while that the file that it has just put there is there.
    let isLeftOut = false;
    const { client, host, inside, place } = await beginReady({
      change: (folder) => ({
        watch: (listener) =>
          folder.watch((folders) => {
            if (!isLeftOut) listener(folders);
          }),
      }),
    });
    isLeftOut = true;
    await client.add([{ name: 'case.step', content: 'case' }]);
    const id = client.at(caseStep);
    await inside.remove(caseStep);
    for (let count = 0; count < 5; count++) await place.settle();
    expect(client.status).toMatchObject({ watching: true, missing: [] });
    await host.checkForChanges();
    await client.wait(() => client.status.missing.includes(id));
    expect(client.status).toMatchObject({ watching: true, missing: [id], unclear: [] });
    expect(client.paths()).toEqual([caseStep]);
  });

  it('opens the folder once, however many windows there are, and again only when it is free', async () => {
    let [open, most, opened] = [0, 0, 0];
    const closing = held();
    const { client, window, sessionId } = await beginReady({
      workFiles: { 'files/a.step': 'a' },
      change: (folder) => {
        opened++;
        open++;
        most = Math.max(most, open);
        return {
          close: async () => {
            if (opened === 1) await closing.promise;
            await folder.close();
            open--;
          },
        };
      },
    });
    const second = window();
    await second.open(projectId);
    expect(second.sessionId).toBe(sessionId);
    expect(opened).toBe(1);
    // The next opening comes while the first one is not done with the folder.
    const closed = client.close();
    const again = second.get('projects.open', { projectId });
    for (let count = 0; count < 10; count++) await breathe();
    closing.release();
    await closed;
    const { sessionId: next } = await again;
    expect(next).not.toBe(sessionId);
    await second.wait(() =>
      second.eventsAbout('files.changed').some((event) => event.sessionId === next),
    );
    expect([opened, most]).toEqual([2, 1]);
  });

  it('does not wait for a watch that has not begun when the project is closed', async () => {
    const beginning = held();
    let opened = 0;
    const { client, window } = await begin({
      open: (now) => {
        opened++;
        return now();
      },
      change: (folder) => ({
        watch: async (listener) => {
          await beginning.promise;
          return folder.watch(listener);
        },
        close: async () => {
          await beginning.promise;
          await folder.close();
        },
      }),
    });
    await client.wait(() => client.eventsAbout('files.changed').length === 1);
    await client.close();
    const next = window();
    await next.open(projectId);
    for (let count = 0; count < 20; count++) await breathe();
    // The project can be used, but its files only when the last one is done with them.
    expect((await next.get('files.status', { sessionId: next.sessionId })).scanning).toBe(true);
    expect(opened).toBe(1);
    beginning.release();
    await next.wait(() =>
      next.eventsAbout('files.changed').some((event) => event.sessionId === next.sessionId),
    );
  });
});

describe('when the files cannot be read', () => {
  it('says so, enters nothing, keeps what was known, and goes on when they are back', async () => {
    let isAway = false;
    const away: FilesProblem = { code: 'disk-failed', system: 'ENOENT' };
    const { client, host, inside, sessionId, log, computer } = await beginReady({
      workFiles: { [caseStep]: 'case' },
      change: (folder) => ({
        read: (folders) => (isAway ? failing(away) : folder.read(folders)),
      }),
    });
    await client.get('files.register', { sessionId, paths: [caseStep] });
    const before = [client.status, client.rev] as const;
    isAway = true;
    await inside.remove(caseStep);
    await client.wait(() => client.status.problem !== undefined);
    const message = { key: 'error.internal.files-not-readable' };
    expect(client.status).toEqual({ ...before[0], problem: { code: 'not-readable', message } });
    expect(client.rev).toBe(before[1]);
    expect(
      await client.refusal('files.rename', { sessionId, path: caseStep, name: 'a.step' }),
    ).toEqual({ code: 'internal', message });
    expect(log()).toContainEqual(
      expect.objectContaining({
        event: 'files',
        what: 'read',
        outcome: 'disk-failed',
        system: 'ENOENT',
      }),
    );
    expect(computer.computer.log.join()).not.toMatch(/case\.step|tangara/);
    isAway = false;
    await inside.write(caseStep, 'case');
    await host.checkForChanges();
    await client.wait(() => client.status.problem === undefined);
    expect(client.status.missing).toEqual([]);
  });

  it('tries to open the folder again with every run', async () => {
    let isAway = true;
    const { client, host } = await begin({
      workFiles: { 'files/a.step': 'a' },
      open: (now) => (isAway ? failing({ code: 'disk-failed', system: 'ENOENT' }) : now()),
    });
    await client.wait(() => client.eventsAbout('files.changed').length === 1);
    expect(client.status).toMatchObject({ scanning: true, problem: { code: 'not-readable' } });
    isAway = false;
    await host.checkForChanges();
    await client.wait(() => client.eventsAbout('files.changed').at(-1)?.status.watching === true);
    expect(client.status.problem).toBeUndefined();
    expect(client.unregistered()).toEqual(['files/a.step']);
  });

  it('writes into the log that nothing could be remembered, without a path, and goes on', async () => {
    const { client, sessionId, log, computer } = await beginReady({
      workFiles: { [caseStep]: 'case' },
      change: () => ({ remember: () => failing({ code: 'disk-failed', system: 'ENOTDIR' }) }),
    });
    await client.get('files.register', { sessionId, paths: [caseStep] });
    expect(client.status.unregistered).toEqual([]);
    expect(log()).toContainEqual(
      expect.objectContaining({ event: 'files', what: 'remember', outcome: 'disk-failed' }),
    );
    expect(computer.computer.log.join()).not.toMatch(/case\.step|tangara|files\//);
  });
});

it('writes into the log as well that nothing could be remembered when the project is closed', async () => {
  let isClosing = false;
  const { client, log, sessionId } = await beginReady({
    workFiles: { [caseStep]: 'case' },
    change: (folder) => ({
      remember: (memory) =>
        isClosing ? failing({ code: 'disk-failed', system: 'ENOTDIR' }) : folder.remember(memory),
    }),
  });
  await client.get('files.register', { sessionId, paths: [caseStep] });
  const lines = () => log().filter(({ what }) => what === 'remember');
  expect(lines()).toEqual([]);
  isClosing = true;
  await client.close();
  expect(lines()).toMatchObject([{ event: 'files', outcome: 'disk-failed', system: 'ENOTDIR' }]);
});

describe('while files are added', () => {
  const two = [
    { name: 'case.step', content: 'x'.repeat(200_000) },
    { name: 'lid.step', content: 'y'.repeat(200_000) },
  ];

  it('no comparison sees a part of them, although a hint comes in the middle', async () => {
    const copied = held();
    const goOn = held();
    const { client, disk, inside, place, sessionId } = await beginReady({
      change: (folder) => ({
        prepareCopies: async (...all) => {
          const copies = await folder.prepareCopies(...all);
          copied.release();
          await goOn.promise;
          return copies;
        },
      }),
    });
    const adding = client.add(two);
    await copied.promise;
    // Another program works in the same folder, and everybody has the time to hear of it.
    await inside.write('files/mechanical/other.step', 'other');
    for (let count = 0; count < 3; count++) await place.settle();
    expect(disk.filesBelow(inside.locate('files')).length).toBeGreaterThan(2);
    expect(client.eventsAbout('files.changed').at(-1)?.status.unregistered).toEqual([]);
    // The model is free meanwhile.
    await client.run('project.update', { title: 'Meanwhile' });
    goOn.release();
    await adding;
    await client.wait(() => client.unregistered().includes('files/mechanical/other.step'));
    for (const { status } of client.eventsAbout('files.changed')) {
      const paths = status.unregistered.map(({ path: one }) => one);
      expect(paths.filter((one) => one !== 'files/mechanical/other.step')).toEqual([]);
      expect(status.missing).toEqual([]);
    }
    // Both are in the model with one change.
    const changes = client
      .eventsAbout('session.changed')
      .filter(({ changes: all }) => all.some((change) => change.kind === 'object'));
    expect(changes).toHaveLength(1);
    expect(client.paths()).toEqual([caseStep, 'files/mechanical/lid.step']);
    expect((await client.get('files.status', { sessionId })).unregistered).toHaveLength(1);
  });

  it('can be stopped: nothing is left of them, and nothing was in the trash', async () => {
    const { client, disk, inside, sessionId, computer } = await beginReady();
    const { token } = await client.pick(two);
    const add = { sessionId, selection: token, placement: 'by-type' as const };
    const before = client.rev;
    const adding = client.ask('files.add', add);
    await client.until(() => client.eventsAbout('files.progress').length > 0);
    await client.get('files.cancel', { sessionId, selection: token });
    expect(await adding).toEqual({
      ok: false,
      error: { code: 'conflict', message: { key: 'error.conflict.adding-cancelled' } },
    });
    expect(client.rev).toBe(before);
    expect(disk.filesBelow(inside.locate('files'))).toEqual([]);
    expect(computer.trash).toEqual([]);
    expect(await client.refusal('files.add', add)).toMatchObject({ code: 'not-found' });
  });

  it('stops if the project is closed, and leaves nothing behind', async () => {
    const { client, disk, inside, sessionId, window } = await beginReady();
    const { token } = await client.pick(two);
    const adding = client.ask('files.add', {
      ...{ sessionId, selection: token, placement: 'by-type' as const },
    });
    await client.until(() => client.eventsAbout('files.progress').length > 0);
    await client.close();
    expect(await adding).toMatchObject({ ok: false });
    expect(disk.filesBelow(inside.locate('files'))).toEqual([]);
    const next = window();
    await next.open(projectId);
    expect(next.copy?.objects('artifact')).toEqual([]);
  });

  it('forgets a selection after ten minutes, but not while it is used', async () => {
    const goOn = held();
    const copying = held();
    const { client, computer, disk, sessionId } = await beginReady({
      change: (folder) => ({
        prepareCopies: async (...all) => {
          copying.release();
          await goOn.promise;
          return folder.prepareCopies(...all);
        },
      }),
    });
    const { timer } = computer.computer;
    const old = await client.pick(two);
    timer.pass(SELECTION_LASTS_MS);
    const add = { sessionId, placement: 'by-type' as const };
    const gone = { code: 'not-found', message: { key: 'error.not-found.selection' } };
    expect(await client.refusal('files.add', { ...add, selection: old.token })).toEqual(gone);
    const { token: selection } = await client.pick(two);
    const adding = client.refusal('files.add', { ...add, selection });
    await copying.promise;
    timer.pass(2 * SELECTION_LASTS_MS);
    // Nobody can add it twice at the same time.
    expect(await client.refusal('files.add', { ...add, selection })).toEqual(gone);
    disk.trouble = 'ENOSPC';
    goOn.release();
    expect(await adding).toMatchObject({ message: { key: 'error.internal.disk-full' } });
    disk.trouble = undefined;
    // It was not added, so it is still there for another ten minutes.
    timer.pass(SELECTION_LASTS_MS - 1);
    expect((await client.get('files.add', { ...add, selection })).added).toHaveLength(2);
  });

  it('looks at the folder before it copies anything', async () => {
    let copied = 0;
    const { client, inside, sessionId } = await beginReady({
      change: (folder) => ({
        prepareCopies: (...all) => {
          copied++;
          return folder.prepareCopies(...all);
        },
      }),
    });
    const { token: selection } = await client.pick(two);
    const wrong = [
      ['files/a/../../x', 'path-relative'],
      ['files/a//b', 'path-empty-name'],
      ['files/a/', 'path-empty-name'],
      ['files/ a', 'path-space-at-edge'],
      ['files/a.', 'path-dot-at-end'],
      ['files/CON', 'path-reserved-name'],
      [`files/${'x'.repeat(300)}`, 'path-name-too-long'],
    ] as const;
    for (const [folder, code] of wrong) {
      const add = { sessionId, selection, placement: { folder } };
      expect(await client.refusal('files.add', add)).toMatchObject({
        code: 'invalid-input',
        message: { key: `error.invalid-input.${code}`, params: { field: 'folder' } },
      });
      // Word for word what moving into it says.
      await inside.write('files/a.txt', 'a');
      await client.wait(() => client.unregistered().includes('files/a.txt'));
      const move = { sessionId, paths: ['files/a.txt'], folder };
      expect(await client.refusal('files.move', move)).toEqual(
        await client.refusal('files.add', add),
      );
    }
    expect(copied).toBe(0);
    // Written in the other normal form it is the same folder.
    const placement = { folder: 'files/Geh\u0061\u0308use' };
    await client.get('files.add', { sessionId, selection, placement });
    expect(copied).toBe(1);
    expect(client.paths()).toEqual(['files/Geh\u00e4use/case.step', 'files/Geh\u00e4use/lid.step']);
  });

  it('tells how far it is at most ten times a second', async () => {
    const { client } = await beginReady();
    const many = Array.from({ length: 30 }, (_, index) => ({
      name: `part-${String(index)}.step`,
      content: 'x',
    }));
    await client.add(many);
    // The clock of the test stands still, so only the first one is told, and the end.
    expect(client.eventsAbout('files.progress')).toMatchObject([
      { files: 1, bytes: 1 },
      { files: 30, bytes: 30 },
    ]);
  });

  it('leaves everything as it was if the disk has no room', async () => {
    const { client, disk, inside } = await beginReady({ workFiles: { 'files/a.txt': 'a' } });
    const { token: selection } = await client.pick(two);
    disk.trouble = 'ENOSPC';
    const { sessionId } = client;
    const add = { sessionId, selection, placement: 'by-type' as const };
    expect(await client.refusal('files.add', add)).toEqual({
      code: 'internal',
      message: { key: 'error.internal.disk-full' },
    });
    disk.trouble = undefined;
    expect(await inside.list()).toEqual(['files/a.txt']);
    expect(client.rev).toBe(0);
    // And it can be tried again.
    expect((await client.get('files.add', add)).added).toHaveLength(2);
  });
});

describe('if the system refuses the trash', () => {
  const old = [
    { name: 'a.step', content: 'old a' },
    { name: 'b.step', content: 'old b' },
  ];
  const fresh = [
    { name: 'a.step', content: 'new a' },
    { name: 'b.step', content: 'new b' },
    { name: 'c.step', content: 'new c' },
  ];
  const contents = async (inside: Awaited<ReturnType<typeof begin>>['inside']) =>
    Object.fromEntries(
      await Promise.all(
        (await inside.list()).map(
          async (one) => [one.slice(one.lastIndexOf('/') + 1), await inside.read(one)] as const,
        ),
      ),
    );
  const problem = (name: string) => ({
    code: 'internal',
    message: { key: 'error.internal.file-trash-failed', params: { name } },
  });

  it('nothing is replaced', async () => {
    const { client, computer, inside, sessionId, disk } = await beginReady();
    await client.add(old);
    const before = [client.rev, await contents(inside)];
    const { token: selection } = await client.pick(fresh);
    computer.refuses = (what) => what === 'trash';
    const add = {
      sessionId,
      selection,
      placement: 'by-type' as const,
      sameName: 'replace' as const,
    };
    expect(await client.refusal('files.add', add)).toEqual(problem('a.step'));
    expect([client.rev, await contents(inside)]).toEqual(before);
    expect(disk.filesBelow(inside.locate('files'))).toHaveLength(2);
    expect(computer.computer.log.join()).not.toMatch(/Ann|step/);
  });

  it('for the second one, the first is replaced completely and the rest is as it was', async () => {
    const { client, computer, inside, sessionId, disk } = await beginReady();
    await client.add(old);
    const a = client.at('files/mechanical/a.step');
    const { token: selection } = await client.pick(fresh);
    computer.refuses = (what, name) => what === 'trash' && name.endsWith('b.step');
    const add = {
      sessionId,
      selection,
      placement: 'by-type' as const,
      sameName: 'replace' as const,
    };
    expect(await client.refusal('files.add', add)).toEqual(problem('b.step'));
    expect(await contents(inside)).toEqual({ 'a.step': 'new a', 'b.step': 'old b' });
    expect(computer.trash).toEqual([{ path: 'files/mechanical/a.step', content: 'old a' }]);
    expect(client.copy?.object(a)).toMatchObject({ props: { hash: hashOfContent('new a') } });
    expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
    expect(disk.filesBelow(inside.locate('files'))).toHaveLength(2);
    await client.compare();
  });

  it('only what is in the trash is deleted from the model', async () => {
    const { client, computer, inside, sessionId } = await beginReady();
    await client.add(old);
    const paths = ['files/mechanical/a.step', 'files/mechanical/b.step'];
    computer.refuses = (what, name) => what === 'trash' && name.endsWith('b.step');
    expect(await client.refusal('files.delete', { sessionId, paths })).toEqual(problem('b.step'));
    expect(await contents(inside)).toEqual({ 'b.step': 'old b' });
    expect(client.paths()).toEqual(['files/mechanical/b.step']);
    computer.refuses = () => true;
    const before = client.rev;
    const rest = { sessionId, paths: ['files/mechanical/b.step'] };
    expect(await client.refusal('files.delete', rest)).toEqual(problem('b.step'));
    expect(client.rev).toBe(before);
    for (const [method, key] of [
      ['files.open', 'open-failed'],
      ['files.copyPath', 'copy-path-failed'],
    ] as const) {
      const wanted = { sessionId, path: 'files/mechanical/b.step' };
      expect(await client.refusal(method, wanted)).toEqual({
        code: 'internal',
        message: { key: `error.internal.${key}` },
      });
    }
    expect(await client.refusal('files.pick', { sessionId, what: 'files' })).toEqual({
      code: 'internal',
      message: { key: 'error.internal.choose-failed' },
    });
    expect(computer.computer.log.join()).not.toMatch(/Ann|step/);
  });
});

describe('before anything of the user is touched', () => {
  it('it is sure that the model takes the files: nothing is copied for a link that cannot be', async () => {
    const { client, computer, inside, sessionId, disk } = await beginReady();
    await client.add([{ name: 'case.step', content: 'old' }]);
    const before = [client.rev, await inside.list()];
    // A view has no files.
    const linkTo = client.copy?.objects('view')[0]?.id ?? '';
    const { token: selection } = await client.pick([
      { name: 'case.step', content: 'new' },
      { name: 'lid.step', content: 'lid' },
    ]);
    const add = { sessionId, selection, placement: 'by-type' as const, linkTo };
    expect(await client.refusal('files.add', { ...add, sameName: 'replace' })).toMatchObject({
      code: 'constraint',
      message: { key: 'error.constraint.forbidden-ends' },
    });
    expect([client.rev, await inside.list()]).toEqual(before);
    expect(disk.filesBelow(inside.locate('files'))).toHaveLength(1);
    expect(computer.trash).toEqual([]);
  });

  it('what lies there is still what was read, or nothing is replaced', async () => {
    let isQuick = false;
    const { client, computer, disk, inside, sessionId } = await beginReady({
      change: (folder) => ({
        prepareCopies: async (...all) => {
          // Somebody else gives the file other capital letters in the last moment.
          if (isQuick)
            disk.rename(inside.locate(caseStep), inside.locate('files/mechanical/Case.step'));
          return folder.prepareCopies(...all);
        },
      }),
    });
    await client.add([{ name: 'case.step', content: 'old' }]);
    const { token: selection } = await client.pick([{ name: 'case.step', content: 'new' }]);
    isQuick = true;
    const add = {
      sessionId,
      selection,
      placement: 'by-type' as const,
      sameName: 'replace' as const,
    };
    expect(await client.refusal('files.add', add)).toEqual({
      code: 'conflict',
      message: { key: 'error.conflict.file-changed' },
    });
    expect(computer.trash).toEqual([]);
    expect(await inside.read('files/mechanical/Case.step')).toBe('old');
    expect(disk.filesBelow(inside.locate('files'))).toHaveLength(1);
  });

  it('the system gets the name as the disk writes it, also in another normal form', async () => {
    const onDisk = 'files/Gera\u0308te/Geha\u0308use.step';
    const path = 'files/Ger\u00e4te/Geh\u00e4use.step';
    const { client, computer, sessionId } = await beginReady({ workFiles: { [onDisk]: 'case' } });
    await client.get('files.register', { sessionId, paths: [path] });
    const id = client.at(path);
    await client.get('files.open', { sessionId, id });
    await client.get('files.reveal', { sessionId, path });
    await client.get('files.copyPath', { sessionId, id });
    await client.get('files.delete', { sessionId, paths: [path] });
    expect([computer.opened, computer.shown, computer.copied]).toEqual([
      [onDisk],
      [onDisk],
      [onDisk],
    ]);
    expect(computer.trash).toEqual([{ path: onDisk, content: 'case' }]);
  });
});

describe('the question which file it is', () => {
  /** Renamed and then saved, and another one of this kind is there too: nobody can tell. */
  const ask = async () => {
    const begun = await beginReady();
    const { client, inside, sessionId } = begun;
    await client.add([{ name: 'case.step', content: 'case' }], {
      linkTo: client.element('Enclosure'),
    });
    const id = client.at(caseStep);
    await begun.place.settle();
    await inside.rename(caseStep, 'files/mechanical/case-v2.step');
    await inside.write('files/mechanical/case-v2.step', 'case, changed');
    await inside.write('files/mechanical/case-v3.step', 'another');
    await client.wait(() => client.status.unclear.length === 1);
    const paths = client.status.unclear[0]?.candidates.map((one) => one.path) ?? [];
    expect([...paths].sort()).toEqual([
      'files/mechanical/case-v2.step',
      'files/mechanical/case-v3.step',
    ]);
    return { ...begun, id, sessionId };
  };

  it('is a finding, and the chosen file is entered from outside: no step for undo', async () => {
    const { client, sessionId, id } = await ask();
    expect(client.status).toMatchObject({
      missing: [],
      unclear: [{ artifact: id, kind: 'missing' }],
    });
    expect(client.unregistered()).toHaveLength(2);
    const count = client.countOf('session.findingsChanged');
    await client.until(() => client.countOf('session.findingsChanged') >= Math.max(1, count));
    expect(await client.get('session.findings', { sessionId })).toMatchObject([
      { rule: 'resources.file-unclear', objects: [id] },
    ]);
    const undo = client.eventsAbout('session.changed').at(-1)?.undo;
    const wanted = 'files/mechanical/case-v2.step';
    await client.get('files.resolve', { sessionId, artifact: id, choice: { path: wanted } });
    expect(client.copy?.object(id)).toMatchObject({
      title: 'case-v2.step',
      props: { path: wanted, size: 13, hash: hashOfContent('case, changed') },
    });
    expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
      origin: 'external',
      undo,
    });
    expect(client.status).toMatchObject({ missing: [], unclear: [] });
    expect(client.unregistered()).toEqual(['files/mechanical/case-v3.step']);
    expect(client.filesAt(client.element('Enclosure'))).toEqual(['case-v2.step (original)']);
    await client.compare();
  });

  it('"none of these": it is missing, also after the next start, and they are still to be added', async () => {
    const { client, sessionId, id, window } = await ask();
    const before = client.rev;
    await client.get('files.resolve', { sessionId, artifact: id, choice: 'none' });
    expect(client.rev).toBe(before);
    expect(client.status).toMatchObject({ missing: [id], unclear: [] });
    expect(client.unregistered()).toHaveLength(2);
    await client.close();
    const next = window();
    await next.open(projectId);
    await next.wait(() => next.eventsAbout('files.changed').length > 0);
    expect(next.status).toMatchObject({ missing: [id], unclear: [] });
  });

  it('a file that is added for itself is out of the question', async () => {
    const { client, sessionId, id } = await ask();
    for (const name of ['case-v2.step', 'case-v3.step']) {
      await client.get('files.register', { sessionId, paths: [`files/mechanical/${name}`] });
    }
    expect(client.status).toMatchObject({ missing: [id], unclear: [], unregistered: [] });
    // It stays out of it, also when it belongs to nobody any more.
    const ids = [client.at('files/mechanical/case-v2.step')];
    await client.run('object.delete', { ids });
    await client.wait(() => client.unregistered().length === 1);
    expect(client.status).toMatchObject({ missing: [id], unclear: [] });
  });

  it('is asked again if the chosen file has changed since it was shown', async () => {
    const { client, sessionId, id, inside, disk } = await ask();
    const wanted = 'files/mechanical/case-v2.step';
    // Written, and finished, before anybody was told.
    disk.write(inside.locate(wanted), 'changed once more');
    disk.setModified(inside.locate(wanted), disk.now - 10_000);
    const before = client.rev;
    const changedError = { code: 'conflict', message: { key: 'error.conflict.file-changed' } };
    for (const choice of [{ path: wanted }, 'none'] as const) {
      disk.write(inside.locate(wanted), `changed ${JSON.stringify(choice)}`);
      disk.setModified(inside.locate(wanted), disk.now - 10_000);
      expect(await client.refusal('files.resolve', { sessionId, artifact: id, choice })).toEqual(
        changedError,
      );
      expect(client.rev).toBe(before);
      // The window has the new state by then, and can answer that.
      expect(client.status.unclear[0]?.candidates.find((one) => one.path === wanted)?.size).toBe(
        `changed ${JSON.stringify(choice)}`.length,
      );
    }
    await client.get('files.resolve', { sessionId, artifact: id, choice: { path: wanted } });
    expect(client.paths()).toEqual([wanted]);
  });

  it('has to be about one of the files that were shown', async () => {
    const { client, sessionId, id } = await ask();
    const error = { code: 'conflict', message: { key: 'error.conflict.file-changed' } };
    const choice = { path: 'files/mechanical/gone.step' };
    expect(await client.refusal('files.resolve', { sessionId, artifact: id, choice })).toEqual(
      error,
    );
    const other = { sessionId, artifact: client.element('Enclosure'), choice: 'none' as const };
    expect(await client.refusal('files.resolve', other)).toEqual(error);
  });

  it('has no answer for two files with one name', async () => {
    const { client, sessionId, inside } = await beginReady();
    await client.add([{ name: 'case.step', content: 'case' }]);
    const id = client.at(caseStep);
    await inside.write('files/mechanical/CASE.step', 'twin');
    await client.wait(() => client.status.unclear.length === 1);
    expect(client.status.unclear).toEqual([{ artifact: id, kind: 'twin', candidates: [] }]);
    const twins = {
      code: 'constraint',
      message: { key: 'error.constraint.twin-names', params: { name: 'case.step' } },
    };
    expect(
      await client.refusal('files.resolve', { sessionId, artifact: id, choice: 'none' }),
    ).toEqual(twins);
    expect(await client.refusal('files.register', { sessionId, paths: [caseStep] })).toEqual(twins);
    // Nothing may take the place of two.
    const add = client.add([{ name: 'case.step', content: 'new' }], { sameName: 'replace' });
    await expect(add).rejects.toThrow('name-taken');
  });
});

describe('what the service remembers', () => {
  it('forgets artifacts that are gone when the project is closed, not before', async () => {
    const { client, disk, inside, sessionId } = await beginReady();
    await client.add([{ name: 'case.step', content: 'case' }]);
    const id = client.at(caseStep);
    const index = () => disk.text(inside.locate(INDEX_FILE)) ?? '';
    await client.get('files.delete', { sessionId, paths: [caseStep] });
    expect(index()).toContain(id);
    await client.close();
    expect(index()).not.toBe('');
    expect(index()).not.toContain(id);
  });

  it('compares again when the files of the model were changed outside', async () => {
    const { client, computer, host, sessionId } = await beginReady({
      workFiles: { [caseStep]: 'case' },
    });
    await client.get('files.register', { sessionId, paths: [caseStep] });
    await client.get('session.save', { sessionId });
    await computer.computer.edit(project.folder, 'data/artifacts.jsonl', () => '');
    await host.checkForChanges();
    await client.event('session.reloaded');
    await client.wait(() => client.unregistered().includes(caseStep));
  });
});

it('after a hint only the folders are read in which something has changed', async () => {
  const read: (readonly string[] | undefined)[] = [];
  const { client, host, inside } = await beginReady({
    workFiles: { [caseStep]: 'case', 'files/electronics/board.kicad_pcb': 'board' },
    change: (folder) => ({
      read: (folders) => {
        read.push(folders);
        return folder.read(folders);
      },
    }),
  });
  // When the project was opened, and once more when the watch had begun.
  expect(read).toEqual([undefined, undefined]);
  await inside.write('files/mechanical/lid.step', 'lid');
  await client.wait(() => client.unregistered().includes('files/mechanical/lid.step'));
  // Once more as soon as it is finished.
  const after = read.slice(2);
  expect(after.length).toBeGreaterThan(0);
  for (const folders of after) expect(folders).toEqual(['files/mechanical']);
  // What lies elsewhere is still known.
  expect(client.unregistered()).toHaveLength(3);
  // Without a hint nobody knows where to look.
  await host.checkForChanges();
  await client.wait(() => read.length > after.length + 2);
  expect(read.at(-1)).toBeUndefined();
});

it('the pieces of a preview are no lines of the log, but a piece that fails is', async () => {
  const { client, log, sessionId } = await beginReady({ workFiles: { [caseStep]: 'case' } });
  await client.get('files.register', { sessionId, paths: [caseStep] });
  const id = client.at(caseStep);
  const lines = log().length;
  for (const offset of [0, 1, 2]) await client.get('files.read', { sessionId, id, offset });
  expect(log()).toHaveLength(lines);
  const other = client.element('Enclosure');
  expect(await client.ask('files.read', { sessionId, id: other })).toMatchObject({ ok: false });
  expect(log().slice(lines)).toMatchObject([
    { event: 'call', method: 'files.read', outcome: 'constraint' },
  ]);
});

describe('a run whose changes the model does not take', () => {
  it('counts for nothing: nothing is remembered, and the next run finds the same', async () => {
    let isWrong = false;
    let remembered = 0;
    const { client, disk, host, inside, log } = await beginReady({
      workFiles: { [caseStep]: 'case' },
      change: (folder) => ({
        // What no disk tells: a hash that the command does not take.
        read: async (folders) => {
          const found = await folder.read(folders);
          if (!found.ok || !isWrong) return found;
          const files = found.value.files.map((file) => ({ ...file, hash: 'no hash' }));
          return { ok: true, value: { ...found.value, files } };
        },
        remember: (memory) => {
          remembered++;
          return folder.remember(memory);
        },
      }),
    });
    await client.get('files.register', { sessionId: client.sessionId, paths: [caseStep] });
    const index = () => disk.text(inside.locate(INDEX_FILE));
    const before = [client.rev, client.status, index(), remembered] as const;
    isWrong = true;
    await host.checkForChanges();
    await client.wait(() => log().some(({ where }) => where === 'files'));
    expect(log()).toContainEqual(
      expect.objectContaining({ event: 'problem', where: 'files', outcome: 'invalid-input' }),
    );
    expect([client.rev, client.status, index(), remembered]).toEqual(before);
    // The file really is another one by now, and nothing of that was lost.
    await inside.write(caseStep, 'case, changed');
    isWrong = false;
    await client.wait(() => client.rev > before[0]);
    expect(client.copy?.object(client.at(caseStep))).toMatchObject({
      props: { size: 13, hash: hashOfContent('case, changed') },
    });
    expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
    expect(remembered).toBeGreaterThan(before[3]);
  });
});

describe('who may do what', () => {
  it('a file that is just being written cannot be added yet', async () => {
    const { client, disk, inside, sessionId } = await beginReady();
    disk.write(inside.locate('files/a.step'), 'half', true);
    expect(await client.refusal('files.register', { sessionId, paths: ['files/a.step'] })).toEqual({
      code: 'conflict',
      message: { key: 'error.conflict.file-unfinished', params: { name: 'a.step' } },
    });
  });

  it('a name that the format does not take is said with its reason, and the file can be renamed', async () => {
    const { client, sessionId } = await beginReady({ workFiles: { 'files/what?.step': 'x' } });
    expect(client.status.unregistered).toMatchObject([
      { path: 'files/what?.step', problem: 'name' },
    ]);
    const paths = ['files/what?.step'];
    expect(await client.refusal('files.register', { sessionId, paths })).toMatchObject({
      code: 'constraint',
      message: { key: 'error.constraint.file-name-not-allowed', params: { name: 'what?.step' } },
    });
    await client.get('files.rename', { sessionId, path: 'files/what?.step', name: 'what.step' });
    await client.get('files.register', { sessionId, paths: ['files/what.step'] });
    const { rejected } = await client.pick([{ name: 'why?.step', content: 'x' }]);
    expect(rejected).toEqual([{ name: 'why?.step', reason: 'name' }]);
  });

  it('a folder that is there with other capitals gives its name to the path', async () => {
    const { client, sessionId } = await beginReady({
      workFiles: { 'files/Parts/x.step': 'x', 'files/a.step': 'a' },
    });
    await client.get('files.register', { sessionId, paths: ['files/a.step'] });
    await client.get('files.move', { sessionId, paths: ['files/a.step'], folder: 'files/parts' });
    expect(client.paths()).toEqual(['files/Parts/a.step']);
    // The path that was asked for was never in the model, not even for a moment.
    expect(JSON.stringify(client.events)).not.toContain('files/parts/');
    await client.get('files.create', { sessionId, folder: 'files/PARTS', name: 'b.md' });
    await client.add([{ name: 'c.step', content: 'c' }], { placement: { folder: 'files/pARTS' } });
    expect(client.paths()).toEqual([
      'files/Parts/a.step',
      'files/Parts/b.md',
      'files/Parts/c.step',
    ]);
    expect(JSON.stringify(client.events)).not.toMatch(/files\/(?:PARTS|pARTS)\//);
    expect(client.status).toMatchObject({ missing: [], unclear: [] });
  });

  it('a file that is being saved while it is renamed here, or right after it was made, is no riddle', async () => {
    const { client, disk, inside, sessionId } = await beginReady();
    await client.add([{ name: 'case.step', content: 'case' }]);
    const sizeAt = (path: string) =>
      (client.copy?.object(client.at(path))?.props as { readonly size: number }).size;
    // Another program has begun to write it.
    disk.write(inside.locate(caseStep), 'half', true);
    await client.get('files.rename', { sessionId, path: caseStep, name: 'front.step' });
    const front = 'files/mechanical/front.step';
    expect(client.paths()).toEqual([front]);
    disk.write(inside.locate(front), 'the whole of it');
    await client.wait(() => sizeAt(front) === 15);
    // A new file is empty, and the user begins to write at once.
    await client.get('files.create', { sessionId, folder: 'files', name: 'notes.md' });
    await inside.write('files/notes.md', 'first words');
    await client.wait(() => sizeAt('files/notes.md') === 11);
    for (const { status } of client.eventsAbout('files.changed')) {
      expect(status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
    }
  });

  it('without files of the user every call about them is refused, and the rest works', async () => {
    const computer = new FilesComputer();
    await computer.addProject(project);
    const { workFiles, ...application } = computer.application();
    expect(workFiles).toBeDefined();
    const service = createHost(application);
    const client = new FilesClient(await openFilesPlace(computer, project, service));
    await client.open(projectId);
    const { sessionId } = client;
    expect(await client.refusal('files.status', { sessionId })).toEqual({
      code: 'internal',
      message: { key: 'error.internal.files-unavailable' },
    });
    await client.run('project.update', { title: 'Works' });
  });
});
