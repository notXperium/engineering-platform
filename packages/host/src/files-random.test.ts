// For any sequence of changes outside, calls, undo and redo (05-teststrategie.md,
// section 3): the copy of the window is the model of the service, the files are
// shown as they are, and a file belongs to one artifact at most.

import { propsOf } from '@platform/core/model';
import { FilesComputer, filesInMemory, loadSampleWithoutFiles } from '@platform/testing';
import { openFilesPlace } from '@platform/testing/files-place';
import { FilesClient } from '@platform/testing/service-files-contract';
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';

const project = { files: loadSampleWithoutFiles(), folder: 'tangara' };
const { id: projectId } = JSON.parse(project.files['project.json'] ?? '') as { id: string };

const folder = fc.constantFrom('files/a', 'files/b', 'files/B', 'files/c/d', 'files');
const name = fc.constantFrom('x.step', 'X.step', 'y.step', 'y-2.step', 'z.txt', 'Übersicht.md');
const path = fc.tuple(folder, name).map(([one, other]) => `${one}/${other}`);
const content = fc.constantFrom('', '1', '22', '333', '4444');
/** One of those that are there, whatever it is then. */
const some = fc.nat(50);
const source = fc.record({ name, content });

const step = fc.oneof(
  // Outside
  fc.record({ do: fc.constant('write' as const), path, content }),
  fc.record({ do: fc.constant('save' as const), some, content }),
  fc.record({ do: fc.constant('rename' as const), some, path }),
  fc.record({ do: fc.constant('rename folder' as const), from: folder, to: folder }),
  fc.record({ do: fc.constant('copy' as const), some, path }),
  fc.record({ do: fc.constant('remove' as const), some }),
  fc.record({ do: fc.constant('wait' as const) }),
  // In the application
  fc.record({
    do: fc.constant('add' as const),
    files: fc.array(source, { minLength: 1, maxLength: 3 }),
    folder: fc.option(folder, { nil: undefined }),
    sameName: fc.constantFrom('replace' as const, 'keep-both' as const, undefined),
    isLinked: fc.boolean(),
  }),
  fc.record({ do: fc.constant('register' as const), some, isLinked: fc.boolean() }),
  fc.record({ do: fc.constant('create' as const), folder, name }),
  fc.record({ do: fc.constant('give name' as const), some, name }),
  fc.record({ do: fc.constant('move' as const), some, other: some, folder }),
  fc.record({ do: fc.constant('move folder' as const), folder, to: folder }),
  fc.record({ do: fc.constant('delete' as const), some }),
  fc.record({ do: fc.constant('delete folder' as const), folder }),
  fc.record({ do: fc.constant('answer' as const), some, isNone: fc.boolean() }),
  fc.record({ do: fc.constant('delete entry' as const), some }),
  fc.record({ do: fc.constant('undo' as const) }),
  fc.record({ do: fc.constant('undo' as const) }),
  fc.record({ do: fc.constant('redo' as const) }),
);
type Step = typeof step extends fc.Arbitrary<infer One> ? One : never;

async function begin(isLikeMac: boolean) {
  const place = filesInMemory(isLikeMac ? { seesCapitals: false, namesFiles: false } : {});
  const computer = new FilesComputer({ place });
  const inside = await computer.addProject({
    ...project,
    workFiles: { 'files/a/x.step': '22', 'files/a/y.step': '333', 'files/b/z.txt': '22' },
  });
  const host = createHost(computer.application());
  const client = new FilesClient(await openFilesPlace(computer, project, host));
  await client.open(projectId);
  await client.wait(() => client.eventsAbout('files.changed').at(-1)?.status.watching === true);
  // Something is there from the start; taking it back is one of the steps.
  await client.get('files.register', {
    sessionId: client.sessionId,
    paths: ['files/a/x.step', 'files/a/y.step'],
  });
  const seen = { refused: 0, done: 0, asked: 0 };

  const take = async (one: Step): Promise<void> => {
    const { disk } = place;
    const { sessionId } = client;
    const root = inside.locate('');
    const all = (await inside.list()).filter((file) => file.startsWith('files/'));
    const at = (number: number) => all[number % Math.max(1, all.length)];
    const ask: typeof client.ask = async (method, params) => {
      const answer = await client.ask(method, params);
      if (answer.ok) seen.done++;
      else {
        seen.refused++;
        // Whatever is not possible has a reason that the user can read.
        expect(answer.error.message.key, JSON.stringify(one)).not.toBe('error.internal');
      }
      return answer;
    };
    const linkTo = client.element('Enclosure');
    /** What a system refuses, such as a folder in the place of a file, just does not happen. */
    const outside = (work: () => void) => {
      try {
        work();
      } catch (error) {
        if (!(error instanceof Error && 'code' in error)) throw error;
      }
    };
    switch (one.do) {
      case 'write':
        if (disk.kindOf(`${root}/${one.path}`) === 'folder') return;
        outside(() => {
          disk.write(`${root}/${one.path}`, one.content);
        });
        return;
      case 'save': {
        const file = at(one.some);
        if (file) disk.saveSafely(`${root}/${file}`, one.content);
        return;
      }
      case 'rename': {
        const file = at(one.some);
        if (file)
          outside(() => {
            disk.rename(`${root}/${file}`, `${root}/${one.path}`);
          });
        return;
      }
      case 'rename folder':
        if (one.from === 'files' || one.to.startsWith(one.from)) return;
        outside(() => {
          disk.rename(`${root}/${one.from}`, `${root}/${one.to}/renamed`);
        });
        return;
      case 'copy': {
        const file = at(one.some);
        const to = `${root}/${one.path}`;
        if (file && disk.kindOf(to) === undefined)
          outside(() => {
            disk.copy(`${root}/${file}`, to);
          });
        return;
      }
      case 'remove': {
        const file = at(one.some);
        if (file) disk.remove(`${root}/${file}`);
        return;
      }
      case 'wait':
        await computer.place.settle();
        return;
      case 'add': {
        // A choice has each name once.
        const files = [
          ...new Map(one.files.map((file) => [file.name.toLowerCase(), file])).values(),
        ];
        const { token: selection } = await client.pick(files);
        await ask('files.add', {
          ...{ sessionId, selection },
          placement: one.folder === undefined ? 'by-type' : { folder: one.folder },
          ...(one.sameName && { sameName: one.sameName }),
          ...(one.isLinked && { linkTo }),
        });
        return;
      }
      case 'register': {
        const { unregistered } = client.status;
        const file = unregistered[one.some % Math.max(1, unregistered.length)];
        if (!file) return;
        const linked = one.isLinked && { linkTo };
        await ask('files.register', { sessionId, paths: [file.path], ...linked });
        return;
      }
      case 'create':
        await ask('files.create', { sessionId, folder: one.folder, name: one.name });
        return;
      case 'give name': {
        const file = at(one.some);
        if (file) await ask('files.rename', { sessionId, path: file, name: one.name });
        return;
      }
      case 'move': {
        const paths = [at(one.some), at(one.other)].filter((file) => file !== undefined);
        if (paths.length > 0) await ask('files.move', { sessionId, paths, folder: one.folder });
        return;
      }
      case 'move folder':
        if (one.folder === 'files') return;
        await ask('files.move', { sessionId, paths: [one.folder], folder: one.to });
        return;
      case 'delete': {
        const file = at(one.some);
        if (file) await ask('files.delete', { sessionId, paths: [file] });
        return;
      }
      case 'delete folder':
        if (one.folder !== 'files') await ask('files.delete', { sessionId, paths: [one.folder] });
        return;
      case 'answer': {
        const { unclear } = client.status;
        const question = unclear[one.some % Math.max(1, unclear.length)];
        if (!question) return;
        seen.asked++;
        const { artifact, candidates } = question;
        const candidate = candidates[one.some % Math.max(1, candidates.length)];
        const choice = one.isNone || !candidate ? 'none' : { path: candidate.path };
        await ask('files.resolve', { sessionId, artifact, choice });
        return;
      }
      case 'delete entry': {
        const artifacts = client.copy?.objects('artifact') ?? [];
        const artifact = artifacts[one.some % Math.max(1, artifacts.length)];
        if (artifact) await client.run('object.delete', { ids: [artifact.id] });
        return;
      }
      case 'undo':
        await ask('session.undo', { sessionId });
        return;
      case 'redo':
        await ask('session.redo', { sessionId });
        return;
    }
  };

  /** Time passes until nothing comes any more. */
  const rest = async () => {
    let before = -1;
    while (before !== client.received.length) {
      before = client.received.length;
      for (let count = 0; count < 3; count++) await computer.place.settle();
    }
  };

  /** The files on the disk, the model and what is shown about both fit together. */
  const checkState = async () => {
    await client.compare();
    const { missing, unclear, unregistered, problem } = client.status;
    expect(problem).toBeUndefined();
    const artifacts = (client.copy?.objects('artifact') ?? []).map((artifact) => ({
      id: artifact.id,
      title: artifact.title,
      path: propsOf(artifact)['path'] as string,
    }));
    const without = new Set([...missing, ...unclear.map(({ artifact }) => artifact)]);
    const present = artifacts.filter(({ id }) => !without.has(id));
    const owned = present.map((artifact) => artifact.path);
    // Each file belongs to one artifact at most, and each is shown once.
    expect(new Set(owned).size).toBe(owned.length);
    const inQuestion = unclear.flatMap(({ candidates }) =>
      candidates.filter(({ inPlace }) => inPlace).map((candidate) => candidate.path),
    );
    const shown = [...owned, ...unregistered.map((file) => file.path), ...inQuestion];
    const there = (await inside.list())
      .filter((file) => file.startsWith('files/'))
      .map((file) => file.normalize('NFC'));
    expect([...new Set(shown)].sort()).toEqual([...new Set(there)].sort());
    for (const artifact of artifacts) {
      expect(artifact.title).toBe(artifact.path.slice(artifact.path.lastIndexOf('/') + 1));
    }
  };
  return { ...{ client, computer, host, take, rest, checkState }, seen };
}

it.each([
  ['as on Linux', false, 20270102],
  ['as on a Mac, without identifiers', true, 20270103],
])('nothing ever comes apart: %s', { timeout: 120_000 }, async (_, isLikeMac, seed) => {
  const total = { refused: 0, done: 0, asked: 0 };
  await fc.assert(
    fc.asyncProperty(
      fc.array(step, { minLength: 10, maxLength: 40, size: 'max' }),
      async (steps) => {
        const { client, computer, host, take, rest, checkState, seen } = await begin(isLikeMac);
        for (const one of steps) {
          await take(one);
          await client.compare();
        }
        await rest();
        await checkState();
        // One more comparison finds nothing that this one could have found.
        const { rev, status } = client;
        await host.checkForChanges();
        await rest();
        expect([client.rev, client.status]).toEqual([rev, status]);
        // What the disk shows is entered from outside and is never a step for undo; what the
        // user has wanted is one (02-befehle.md, section 7, "Herkunft").
        let undo: unknown = { can: false };
        for (const event of client.eventsAbout('session.changed')) {
          const isLate = /artifact\.(?:move|rename|update-from-disk)$/.test(event.label.key);
          if (event.origin === 'external') expect(event.undo).toEqual(undo);
          else expect(isLate && event.origin === 'user', JSON.stringify(event)).toBe(false);
          ({ undo } = event);
        }
        // Whatever was replaced or deleted here is in the trash, and nothing went wrong inside.
        expect(computer.computer.log.join()).not.toMatch(/"crash"|"event":"problem"/);
        for (const key of ['refused', 'done', 'asked'] as const) total[key] += seen[key];
        await client.close();
      },
    ),
    { seed, numRuns: 60 },
  );
  // Otherwise the test would say nothing.
  expect(total.done).toBeGreaterThan(200);
  expect(total.refused).toBeGreaterThan(50);
  expect(total.asked).toBeGreaterThan(3);
});
