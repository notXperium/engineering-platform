// What a service has to do with the files of the user, seen through the protocol.
// The real one, with files in memory and on the real disk, and the one for tests of
// the user interface go through the same tests (05-teststrategie.md, T5 and T6).

import {
  createGraph,
  propsOf,
  titleOf,
  writeProject,
  type Graph,
  type Id,
} from '@platform/core/model';
import type { Channel, FileStatus, MethodMap } from '@platform/protocol';
import { describe, expect, it } from 'vitest';
import type { Hands } from './files-contract.ts';
import { hashOfContent } from './imaginary-disk.ts';
import { ProtocolClient } from './protocol-client.ts';
import { buildSampleProject } from './sample-over-protocol.ts';
import { loadSampleFiles, loadSampleWithoutFiles } from './sample-projects.ts';
import type { SourceFile } from './stand-in-files.ts';
import type { StandInProject } from './stand-in-projects.ts';

export interface FilesServicePlace {
  /** A new window. */
  connect(): Channel;
  /** Whoever works in the folder of the project beside the application. */
  readonly inside: Pick<Hands, 'write' | 'rename' | 'remove' | 'makeFolder' | 'read' | 'list'>;
  /** What the user does in the next dialog. */
  choose(files: readonly SourceFile[]): Promise<void>;
  /** Gives the token of the bridge. */
  drop(files: readonly SourceFile[]): Promise<string>;
  /** So much time passes that every change of a file is noticed. */
  settle(): Promise<void>;
  /**
   * Only for a service that does not find out by itself that nobody can tell which file
   * an artifact has: says so before the files are changed.
   */
  readonly inDoubt?: (
    artifact: Id,
    kind: 'missing' | 'replaced',
    paths: readonly string[],
  ) => Promise<void>;
  /** Somebody has saved a file, and the service has not been told yet. */
  saveUnnoticed(path: string, content: string): Promise<void>;
  readonly system: {
    readonly trash: readonly { readonly path: string; readonly content: string }[];
    readonly opened: readonly string[];
    readonly shown: readonly string[];
    readonly copied: readonly string[];
  };
}

/** On a computer with this project, or with none. */
export type StartFilesService = (
  project?: StandInProject & { readonly folder: string },
) => Promise<FilesServicePlace>;

const project = { files: loadSampleWithoutFiles(), folder: 'tangara' };
const filesOf = (graph: Graph | undefined) => graph && writeProject(graph);
type Selection = NonNullable<MethodMap['files.pick']['result']['selection']>;

/** The other end, with what the tests about files ask again and again. */
export class FilesClient extends ProtocolClient {
  #place: FilesServicePlace;
  #asked: FileStatus | undefined;

  constructor(place: FilesServicePlace) {
    super(place.connect());
    this.#place = place;
  }

  /** What the events have told last; before the first one, what the service has said. */
  get status(): FileStatus {
    const status = this.eventsAbout('files.changed').at(-1)?.status ?? this.#asked;
    if (!status) throw new Error('Nothing was told about the files yet.');
    return status;
  }

  /** Waits until the service knows the files, and watches them. */
  async ready(): Promise<void> {
    this.#asked = await this.get('files.status', { sessionId: this.sessionId });
    await this.wait(() => this.status.watching);
  }

  /** Waits until this is so. Time passes meanwhile, as often as it is needed. */
  async wait(isSo: () => boolean): Promise<void> {
    // On the real disk one takes some hundredths of a second.
    for (let count = 0; count < 1000; count++) {
      if (isSo()) return;
      await this.#place.settle();
    }
    throw new Error(
      `It never came so: ${JSON.stringify(this.eventsAbout('files.changed').at(-1))}`,
    );
  }

  unregistered(): readonly string[] {
    return this.status.unregistered.map(({ path }) => path);
  }

  /** The artifact with this path. */
  at(path: string): Id {
    const found = this.copy?.objects('artifact').find((one) => propsOf(one)['path'] === path);
    if (!found) throw new Error(`No artifact lies at ${path}.`);
    return found.id;
  }

  paths(): readonly string[] {
    const artifacts = this.copy?.objects('artifact') ?? [];
    return artifacts
      .map((one) => propsOf(one)['path'])
      .filter((path) => typeof path === 'string')
      .sort();
  }

  element(title: string): Id {
    const found = this.copy?.objects('element').find((one) => titleOf(one) === title);
    if (!found) throw new Error(`There is no element ${title}.`);
    return found.id;
  }

  /** The artifacts that an object is linked with, by their names and the role. */
  filesAt(object: Id): readonly string[] {
    return (this.copy?.linksOf(object, { type: 'has-file', direction: 'out' }) ?? [])
      .map(({ target, props }) => {
        const artifact = this.copy?.object(target);
        const { role = '' } = props as { readonly role?: string };
        return `${(artifact && titleOf(artifact)) ?? ''} (${role})`;
      })
      .sort();
  }

  async pick(files: readonly SourceFile[]): Promise<Selection> {
    await this.#place.choose(files);
    const { sessionId } = this;
    const { selection } = await this.get('files.pick', { sessionId, what: 'files' });
    if (!selection) throw new Error('Nothing was chosen.');
    return selection;
  }

  async add(
    files: readonly SourceFile[],
    how: Partial<Omit<MethodMap['files.add']['params'], 'sessionId' | 'selection'>> = {},
  ): Promise<MethodMap['files.add']['result']> {
    const { token } = await this.pick(files);
    const { sessionId } = this;
    return this.get('files.add', { sessionId, selection: token, placement: 'by-type', ...how });
  }

  /**
   * The copy that follows the events is the model of the service. A comparison of
   * the files can end just now, so that an event comes right behind the answer;
   * then both are looked at once more.
   */
  async compare(): Promise<void> {
    const { sessionId } = this;
    for (let count = 0; ; count++) {
      const before = this.events.length;
      const snapshot = await this.snapshot();
      const status = await this.get('files.status', { sessionId });
      const isStill = this.events.length === before;
      if (!isStill && count < 100) continue;
      expect(this.rev).toBe(snapshot.rev);
      expect(filesOf(this.copy)).toEqual(filesOf(createGraph(snapshot)));
      expect(status).toEqual(this.status);
      return;
    }
  }

  /** What arrives while this is done, but for what may come at any time. */
  async arrivalsOf(action: () => Promise<unknown>): Promise<readonly string[]> {
    const start = this.arrivals.length;
    await action();
    const others = ['session.saved', 'session.findingsChanged', 'files.progress'];
    return this.arrivals.slice(start).filter((what) => !others.includes(what));
  }

  countOf(topic: 'session.findingsChanged'): number {
    return this.eventsAbout(topic).length;
  }
}

export function describeFilesService(
  name: string,
  start: StartFilesService,
  options: {
    readonly timeout?: number;
    /** Time really passes there, and nothing in the test can hurry it. */
    readonly isReal?: boolean;
  } = {},
): void {
  /**
   * Opens the project, and waits until the service knows its files. What most tests
   * remove outside lies there from the start, so they do not depend on how the
   * application has put it there. That has made a difference: a Mac does not tell that a
   * file was removed which once had a second name, and files that were added here had
   * one. Since then they get their names in another way there, and the two tests with
   * "a second later" ask for exactly that.
   */
  const begin = async (workFiles: Readonly<Record<string, string>> = {}) => {
    const place = await start({ ...project, workFiles });
    await place.settle();
    const client = new FilesClient(place);
    const [entry] = await client.get('projects.list', null);
    await client.open(entry?.id ?? '');
    const { sessionId } = client;
    await client.ready();
    return { place, client, sessionId, enclosure: client.element('Enclosure') };
  };

  describe(`the files of a project through the service ${name}`, options, () => {
    describe('files that lie in the project', () => {
      it('are not added by themselves, and are when the user wants it: one step for undo', async () => {
        const { client, sessionId, enclosure } = await begin({
          'files/mechanical/case.step': 'case',
          'files/mechanical/plan.pdf': 'plan',
        });
        const both = ['files/mechanical/case.step', 'files/mechanical/plan.pdf'];
        expect(client.unregistered()).toEqual(both);
        expect(client.status).toMatchObject({
          scanning: false,
          folders: ['files/mechanical'],
          missing: [],
          unclear: [],
          unregistered: [{ size: 4 }, { size: 4 }],
        });
        expect(client.paths()).toEqual([]);
        let added: readonly Id[] = [];
        const arrivals = await client.arrivalsOf(async () => {
          ({ added } = await client.get('files.register', {
            sessionId,
            paths: both,
            linkTo: enclosure,
          }));
        });
        expect(arrivals).toEqual(['session.changed', 'files.changed', 'answer to files.register']);
        expect(added.map((id) => client.copy?.object(id)?.key)).toEqual(['FILE-001', 'FILE-002']);
        expect(client.copy?.object(added[0] ?? '')).toMatchObject({
          title: 'case.step',
          props: { kind: 'file', path: both[0], size: 4, hash: hashOfContent('case') },
        });
        expect(client.filesAt(enclosure)).toEqual(['case.step (original)', 'plan.pdf (document)']);
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
          origin: 'user',
          undo: { can: true, label: { key: 'command.artifact.register', params: { count: 2 } } },
        });
        expect(client.unregistered()).toEqual([]);

        await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        // Undo touches no file: they lie there as before, and belong to nobody.
        await client.wait(() => client.unregistered().length === 2);
        await client.get('session.redo', { sessionId });
        await client.wait(() => client.unregistered().length === 0);
        expect(client.filesAt(enclosure)).toHaveLength(2);
        expect(client.status.missing).toEqual([]);
        await client.compare();
      });

      it('are refused if one of them is not there, or belongs to somebody already', async () => {
        const { client, sessionId } = await begin({ 'files/a.step': 'a' });
        const paths = ['files/a.step', 'files/gone.step'];
        const before = client.rev;
        expect(await client.refusal('files.register', { sessionId, paths })).toEqual({
          code: 'not-found',
          message: { key: 'error.not-found.project-file', params: { name: 'gone.step' } },
        });
        await client.get('files.register', { sessionId, paths: ['files/a.step'] });
        const again = { sessionId, paths: ['files/a.step'] };
        expect(await client.refusal('files.register', again)).toMatchObject({ code: 'not-found' });
        expect(client.rev).toBe(before + 1);
      });
    });

    describe('files from outside', () => {
      it('tells about a selection what the user has to know', async () => {
        const { client, place, sessionId } = await begin();
        expect(await client.get('files.pick', { sessionId, what: 'files' })).toEqual({
          selection: null,
        });
        const selection = await client.pick([
          { name: 'Bracket/arm.step', content: '1' },
          { name: 'Bracket/docs/plan.pdf', content: '22' },
          { name: 'Bracket/docs/photo.png', content: '333' },
          { name: 'Bracket/Thumbs.db', content: 'x' },
        ]);
        expect(selection).toEqual({
          token: selection.token,
          files: 3,
          bytes: 6,
          skipped: 1,
          rejected: [],
          folder: 'Bracket',
          byType: [
            { folder: 'mechanical', files: 1 },
            { folder: 'documentation', files: 1 },
            { folder: 'assets', files: 1 },
          ],
        });
        const token = await place.drop([{ name: 'plan.pdf', content: '1' }]);
        const dropped = await client.get('files.dropped', { sessionId, token });
        expect(dropped.selection).toMatchObject({ files: 1, bytes: 1 });
        expect(dropped.selection.folder).toBeUndefined();
        // Each token once.
        expect(await client.refusal('files.dropped', { sessionId, token })).toEqual({
          code: 'not-found',
          message: { key: 'error.not-found.selection' },
        });
        // Nothing was copied for that.
        expect(await place.inside.list()).toEqual([]);
      });

      it('copies and adds them by their type, linked, as one step for undo', async () => {
        const { client, place, sessionId, enclosure } = await begin();
        const files = [
          { name: 'front.step', content: 'front' },
          { name: 'plan.pdf', content: 'plan' },
        ];
        let result: Awaited<ReturnType<typeof client.add>> | undefined;
        const arrivals = await client.arrivalsOf(async () => {
          result = await client.add(files, { linkTo: enclosure });
        });
        expect(result).toMatchObject({ replaced: [], skipped: [], conflicts: [] });
        const paths = ['files/documentation/plan.pdf', 'files/mechanical/front.step'];
        expect(client.paths()).toEqual(paths);
        expect([...(result?.added ?? [])].sort()).toEqual(
          paths.map((path) => client.at(path)).sort(),
        );
        expect(await place.inside.list()).toEqual(paths);
        expect(await place.inside.read(paths[1] ?? '')).toBe('front');
        expect(client.filesAt(enclosure)).toEqual(['front.step (original)', 'plan.pdf (document)']);
        expect(arrivals).toEqual([
          'answer to files.pick',
          'session.changed',
          'files.changed',
          'answer to files.add',
        ]);
        const progress = client.eventsAbout('files.progress');
        expect(progress.length).toBeGreaterThan(0);
        expect(progress[0]).toMatchObject({ sessionId });
        const label = { key: 'command.artifact.register', params: { count: 2 } };
        expect(client.eventsAbout('session.changed').at(-1)?.undo).toEqual({ can: true, label });
        await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        await client.wait(() => client.unregistered().length === 2);
        expect(await place.inside.list()).toEqual(paths);
        await client.compare();
      });

      it('keeps a folder as it is, sorts it, or puts it where the user says', async () => {
        const { client, sessionId } = await begin();
        const files = [
          { name: 'Bracket/arm.step', content: '1' },
          { name: 'Bracket/docs/plan.pdf', content: '2' },
        ];
        await client.add(files, { placement: 'keep-folder' });
        expect(client.paths()).toEqual(['files/Bracket/arm.step', 'files/Bracket/docs/plan.pdf']);
        await client.add(files);
        await client.add([{ name: 'one.step', content: '3' }], {
          placement: { folder: 'files/Bracket/docs' },
        });
        await client.add(files, { placement: { folder: 'files/tests' }, role: 'export' });
        expect(client.paths()).toEqual([
          'files/Bracket/arm.step',
          'files/Bracket/docs/one.step',
          'files/Bracket/docs/plan.pdf',
          'files/documentation/plan.pdf',
          'files/mechanical/arm.step',
          'files/tests/Bracket/arm.step',
          'files/tests/Bracket/docs/plan.pdf',
        ]);
        for (let step = 0; step < 4; step++) await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        await client.compare();
      });

      it('goes into no folder that cannot be one, and says which', async () => {
        const { client, place, sessionId } = await begin();
        const { token: selection } = await client.pick([{ name: 'case.step', content: 'case' }]);
        const add = { sessionId, selection };
        const placement = { folder: 'files/front: new' };
        expect(await client.refusal('files.add', { ...add, placement })).toMatchObject({
          code: 'invalid-input',
          message: {
            key: 'error.invalid-input.path-forbidden-character',
            params: { field: 'folder', name: 'front: new', character: ':' },
          },
        });
        expect(await place.inside.list()).toEqual([]);
        // The selection is still there.
        const other = { ...add, placement: { folder: 'files/front' } };
        expect((await client.get('files.add', other)).added).toHaveLength(1);
        expect(client.paths()).toEqual(['files/front/case.step']);
      });

      it('asks before a file with the same name is touched', async () => {
        const { client, place, sessionId } = await begin();
        await client.add([{ name: 'case.step', content: 'old' }]);
        const before = client.rev;
        const { token } = await client.pick([
          { name: 'case.step', content: 'new one' },
          { name: 'lid.step', content: 'lid' },
        ]);
        const add = { sessionId, selection: token, placement: 'by-type' as const };
        const path = 'files/mechanical/case.step';
        expect(await client.get('files.add', add)).toEqual({
          added: [],
          replaced: [],
          skipped: [],
          conflicts: [path],
        });
        expect([client.rev, await place.inside.list()]).toEqual([before, [path]]);
        // The same selection is still good for the answer.
        const both = await client.get('files.add', { ...add, sameName: 'keep-both' });
        expect(both.added).toHaveLength(2);
        expect(client.paths()).toEqual([
          'files/mechanical/case-2.step',
          path,
          'files/mechanical/lid.step',
        ]);
        expect(await place.inside.read(path)).toBe('old');
        expect(await place.inside.read('files/mechanical/case-2.step')).toBe('new one');
        expect(place.system.trash).toEqual([]);
        // Once it is added, the selection is gone.
        expect(await client.refusal('files.add', add)).toMatchObject({ code: 'not-found' });
      });

      it('replaces a file: the old one goes to the trash, its artifact and links stay', async () => {
        const { client, place, sessionId, enclosure } = await begin();
        await client.add([{ name: 'case.step', content: 'old' }], { linkTo: enclosure });
        const path = 'files/mechanical/case.step';
        const id = client.at(path);
        const undo = client.eventsAbout('session.changed').at(-1)?.undo;
        const result = await client.add([{ name: 'case.step', content: 'a new one' }], {
          sameName: 'replace',
        });
        expect(result).toEqual({ added: [], replaced: [id], skipped: [], conflicts: [] });
        expect(place.system.trash).toEqual([{ path, content: 'old' }]);
        expect(await place.inside.read(path)).toBe('a new one');
        expect(client.copy?.object(id)).toMatchObject({
          props: { path, size: 9, hash: hashOfContent('a new one') },
        });
        expect(client.filesAt(enclosure)).toEqual(['case.step (original)']);
        // No step for undo: what can be taken back is still that the file was added.
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
          origin: 'external',
          undo,
        });
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        await client.compare();
      });

      it('copies nothing if the very same file is there, and gives one back to who misses it', async () => {
        const path = 'files/mechanical/case.step';
        const { client, place, sessionId, enclosure } = await begin({ [path]: 'case' });
        const file = { name: 'case.step', content: 'case' };
        await client.get('files.register', { sessionId, paths: [path] });
        const id = client.at(path);
        expect(await client.add([file], { linkTo: enclosure })).toEqual({
          added: [],
          replaced: [],
          skipped: [{ name: 'case.step', reason: 'already-there' }],
          conflicts: [],
        });
        expect(client.filesAt(enclosure)).toEqual(['case.step (original)']);
        await place.inside.remove(path);
        await client.wait(() => client.status.missing.includes(id));
        const back = await client.add([file], { linkTo: enclosure });
        expect(back).toMatchObject({ added: [], replaced: [id] });
        expect(client.status.missing).toEqual([]);
        expect(client.paths()).toEqual([path]);
        expect(client.filesAt(enclosure)).toHaveLength(1);
      });

      it('adds a file that lies there already without an artifact', async () => {
        const { client } = await begin({ 'files/mechanical/case.step': 'case' });
        const { added } = await client.add([{ name: 'case.step', content: 'case' }]);
        expect(added).toEqual([client.at('files/mechanical/case.step')]);
        expect(client.unregistered()).toEqual([]);
      });

      it('forgets a selection that is not wanted, and adds nothing for an object that is gone', async () => {
        const { client, place, sessionId } = await begin();
        const { token } = await client.pick([{ name: 'a.step', content: 'a' }]);
        const add = { sessionId, selection: token, placement: 'by-type' as const };
        const linkTo = '01MB0000000000000000000099';
        expect(await client.refusal('files.add', { ...add, linkTo })).toMatchObject({
          code: 'not-found',
          message: { key: 'error.not-found.object' },
        });
        await client.get('files.cancel', { sessionId, selection: token });
        expect(await client.refusal('files.add', add)).toEqual({
          code: 'not-found',
          message: { key: 'error.not-found.selection' },
        });
        expect(await place.inside.list()).toEqual([]);
        expect(client.paths()).toEqual([]);
      });
    });

    describe('what happens outside of the application', () => {
      const path = 'files/mechanical/case.step';
      const beginWithFile = async () => {
        const begun = await begin({ [path]: 'case' });
        const { client, sessionId, enclosure } = begun;
        await client.get('files.register', { sessionId, paths: [path], linkTo: enclosure });
        return { ...begun, id: client.at(path) };
      };

      it('a renamed or moved file keeps its artifact and its links', async () => {
        const { client, place, sessionId, enclosure, id } = await beginWithFile();
        const before = client.events.length;
        await place.inside.rename(path, 'files/mechanical/front.step');
        await client.wait(() => client.paths()[0] === 'files/mechanical/front.step');
        expect(client.events.slice(before).map(({ topic }) => topic)).not.toContain(
          'session.reloaded',
        );
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({ origin: 'external' });
        await place.inside.rename('files/mechanical', 'files/parts');
        await client.wait(() => client.paths()[0] === 'files/parts/front.step');
        await client.wait(() => client.status.folders.join() === 'files/parts');
        expect(client.at('files/parts/front.step')).toBe(id);
        expect(client.copy?.object(id)?.title).toBe('front.step');
        expect(client.filesAt(enclosure)).toEqual(['front.step (original)']);
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        await client.compare();
        // It is no step for undo, and is not in the way of the one before.
        await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        await client.get('session.redo', { sessionId });
        expect(client.paths()).toEqual(['files/parts/front.step']);
      });

      /** A file that the application has put there, and everything that was told of it is over. */
      const beginWithAdded = async () => {
        const begun = await begin();
        const { client, place } = begun;
        await client.add([{ name: 'case.step', content: 'case' }]);
        // The library that watches leaves out what it sees come and go in one bundle. In a
        // second it has told long ago that the file came.
        if (options.isReal) await new Promise((resolve) => setTimeout(resolve, 1000));
        // A hint that still waits would find what happens next, too.
        for (let count = 0; count < 3; count++) await place.settle();
        return { ...begun, id: client.at(path) };
      };

      it('a file that was added here and is removed a second later is missing by itself', async () => {
        const { client, place, id } = await beginWithAdded();
        await place.inside.remove(path);
        // Nobody looks by himself: the window does not come to the front.
        await client.wait(() => client.status.missing.includes(id));
        expect(client.status).toMatchObject({ watching: true, missing: [id], unclear: [] });
        await client.compare();
      });

      it('a file that was added here and is saved a second later has its new content by itself', async () => {
        const { client, place, id } = await beginWithAdded();
        await place.inside.write(path, 'another case');
        const size = () => propsOf(client.copy?.object(id) ?? { id, type: '' })['size'];
        await client.wait(() => size() === 12);
        expect(client.copy?.object(id)).toMatchObject({
          props: { path, hash: hashOfContent('another case') },
        });
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        await client.compare();
      });

      it('another content is entered', async () => {
        const { client, place, id } = await beginWithFile();
        await place.inside.write(path, 'another case');
        const hash = () => {
          const artifact = client.copy?.object(id);
          return artifact && propsOf(artifact)['hash'];
        };
        await client.wait(() => hash() === hashOfContent('another case'));
        expect(client.copy?.object(id)).toMatchObject({ props: { path, size: 12 } });
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        await client.compare();
      });

      it('a file that is gone is missing, with a finding, until it is back', async () => {
        const { client, place, sessionId, id } = await beginWithFile();
        const finding = {
          rule: 'resources.file-missing',
          severity: 'warning',
          objects: [id],
          message: { key: 'finding.file-missing', params: { name: 'case.step', path } },
        };
        expect(await client.get('session.findings', { sessionId })).toEqual([]);
        const count = client.countOf('session.findingsChanged');
        await place.inside.remove(path);
        await client.wait(() => client.status.missing.includes(id));
        await client.event('session.findingsChanged', count + 1);
        expect(await client.get('session.findings', { sessionId })).toEqual([finding]);
        expect(client.paths()).toEqual([path]);
        await place.inside.write(path, 'case');
        await client.wait(() => client.status.missing.length === 0);
        await client.event('session.findingsChanged', count + 2);
        expect(await client.get('session.findings', { sessionId })).toEqual([]);
        await client.compare();
      });

      const second = 'files/mechanical/case-v2.step';
      const third = 'files/mechanical/case-v3.step';
      const changedMeanwhile = {
        code: 'conflict',
        message: { key: 'error.conflict.file-changed' },
      };
      const candidatesOf = (client: FilesClient) =>
        [...(client.status.unclear[0]?.candidates ?? [])]
          .sort((a, b) => (a.path < b.path ? -1 : 1))
          .map(({ path: one, size, inPlace = false }) => [one, size, inPlace]);

      /** The file is gone, and two that could be it are new. */
      const beginWithMissing = async () => {
        const begun = await beginWithFile();
        const { client, place, id } = begun;
        await place.inDoubt?.(id, 'missing', [second, third]);
        await place.inside.remove(path);
        await place.inside.write(second, 'case, changed');
        await place.inside.write(third, 'another');
        await client.wait(() => candidatesOf(client).length === 2);
        return begun;
      };

      /** Another file lies in its place, and its content lies elsewhere. */
      const beginWithReplaced = async () => {
        const begun = await beginWithFile();
        const { client, place, id } = begun;
        await place.inDoubt?.(id, 'replaced', [path, second]);
        await place.inside.remove(path);
        await place.inside.write(second, 'case');
        await place.inside.write(path, 'another');
        await client.wait(() => candidatesOf(client).length === 2);
        return begun;
      };

      it('asks which file it is, and enters the chosen one: no step for undo', async () => {
        const { client, sessionId, enclosure, id } = await beginWithMissing();
        expect(client.status).toMatchObject({
          missing: [],
          unclear: [{ artifact: id, kind: 'missing' }],
        });
        expect(candidatesOf(client)).toEqual([
          [second, 13, false],
          [third, 7, false],
        ]);
        expect(client.unregistered()).toEqual([second, third]);
        // Nothing was entered by itself.
        expect(client.paths()).toEqual([path]);
        const findings = () => client.get('session.findings', { sessionId });
        await client.until(() => client.countOf('session.findingsChanged') > 0);
        expect(await findings()).toMatchObject([
          { rule: 'resources.file-unclear', objects: [id], message: { params: { path } } },
        ]);
        const { undo } = client.eventsAbout('session.changed').at(-1) ?? {};
        await client.get('files.resolve', { sessionId, artifact: id, choice: { path: second } });
        expect(client.copy?.object(id)).toMatchObject({
          title: 'case-v2.step',
          props: { path: second, size: 13, hash: hashOfContent('case, changed') },
        });
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
          origin: 'external',
          undo,
        });
        expect(client.status).toMatchObject({ missing: [], unclear: [] });
        expect(client.unregistered()).toEqual([third]);
        expect(client.filesAt(enclosure)).toEqual(['case-v2.step (original)']);
        await client.compare();
      });

      it('"none of these": it is missing, and what lies in its place is a file of its own', async () => {
        const { client, place, sessionId, id } = await beginWithReplaced();
        expect(client.status).toMatchObject({
          missing: [],
          unclear: [{ artifact: id, kind: 'replaced' }],
        });
        expect(candidatesOf(client)).toEqual([
          [second, 4, false],
          [path, 7, true],
        ]);
        // What lies in the place of a question is not to be added.
        expect(client.unregistered()).toEqual([second]);
        const before = client.rev;
        await client.get('files.resolve', { sessionId, artifact: id, choice: 'none' });
        expect(client.rev).toBe(before);
        expect(client.status).toMatchObject({ missing: [id], unclear: [] });
        expect(client.unregistered()).toEqual([second, path]);
        // It stays so, also when that file is saved once more.
        await place.inside.write(path, 'another one');
        const sizeThere = () =>
          client.status.unregistered.find((one) => one.path === path)?.size ?? 0;
        await client.wait(() => sizeThere() === 11);
        expect(client.status).toMatchObject({ missing: [id], unclear: [] });
        expect(client.rev).toBe(before);
        const { added } = await client.get('files.register', { sessionId, paths: [path] });
        expect(added).toHaveLength(1);
        expect(added).not.toContain(id);
        expect(client.status).toMatchObject({ missing: [id], unclear: [] });
        expect(client.unregistered()).toEqual([second]);
        await client.compare();
      });

      it('the file in its place can be the one: only its content is another', async () => {
        const { client, sessionId, id } = await beginWithReplaced();
        await client.get('files.resolve', { sessionId, artifact: id, choice: { path } });
        expect(client.copy?.object(id)).toMatchObject({
          title: 'case.step',
          props: { path, size: 7, hash: hashOfContent('another') },
        });
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
          origin: 'external',
          label: { key: 'command.artifact.update-from-disk', params: { name: 'case.step' } },
        });
        expect(client.status).toMatchObject({ missing: [], unclear: [] });
        expect(client.unregistered()).toEqual([second]);
        await client.compare();
      });

      it('an answer counts for what was shown: a file that has changed since is asked about again', async () => {
        const { client, place, sessionId, id } = await beginWithMissing();
        const before = client.rev;
        for (const choice of [{ path: second }, 'none'] as const) {
          const content = `changed before ${JSON.stringify(choice)}`;
          await place.saveUnnoticed(second, content);
          expect(
            await client.refusal('files.resolve', { sessionId, artifact: id, choice }),
          ).toEqual(changedMeanwhile);
          // The window gets the new state, and can answer that.
          await client.wait(() => candidatesOf(client)[0]?.[1] === content.length);
          expect(candidatesOf(client)).toHaveLength(2);
          expect(client.rev).toBe(before);
        }
        const wrong = { path: 'files/mechanical/gone.step' };
        expect(
          await client.refusal('files.resolve', { sessionId, artifact: id, choice: wrong }),
        ).toEqual(changedMeanwhile);
        await client.get('files.resolve', { sessionId, artifact: id, choice: { path: second } });
        expect(client.paths()).toEqual([second]);
        expect(
          await client.refusal('files.resolve', { sessionId, artifact: id, choice: 'none' }),
        ).toEqual(changedMeanwhile);
        await client.compare();
      });

      it('two files with one name are a question without an answer', async () => {
        const { client, place, sessionId, id } = await beginWithFile();
        await place.inside.write('files/mechanical/CASE.step', 'the twin');
        if ((await place.inside.list()).length === 1) {
          // This disk does not tell capitals apart, so the file was only saved.
          const size = () => propsOf(client.copy?.object(id) ?? { id, type: '' })['size'];
          await client.wait(() => size() === 8);
          expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
          return;
        }
        await client.wait(() => client.status.unclear.length === 1);
        expect(client.status.missing).toEqual([]);
        expect(client.status.unclear).toEqual([{ artifact: id, kind: 'twin', candidates: [] }]);
        expect(client.status.unregistered).toMatchObject([
          { path: 'files/mechanical/CASE.step', size: 8, problem: 'twin' },
          { path, size: 4, problem: 'twin' },
        ]);
        const twins = {
          code: 'constraint',
          message: { key: 'error.constraint.twin-names', params: { name: 'case.step' } },
        };
        const choice = 'none' as const;
        expect(await client.refusal('files.resolve', { sessionId, artifact: id, choice })).toEqual(
          twins,
        );
        expect(await client.refusal('files.register', { sessionId, paths: [path] })).toEqual(twins);
        // Until the user has given one of them another name.
        await place.inside.rename('files/mechanical/CASE.step', 'files/mechanical/cover.step');
        await client.wait(() => client.status.unclear.length === 0);
        expect(client.status.missing).toEqual([]);
        expect(client.unregistered()).toEqual(['files/mechanical/cover.step']);
        expect(client.paths()).toEqual([path]);
        await client.compare();
      });

      it('new files and folders are shown', async () => {
        const { client, place } = await begin();
        await place.inside.write('files/new/a.txt', 'a');
        await client.wait(() => client.unregistered().includes('files/new/a.txt'));
        await place.inside.makeFolder('files/empty');
        await client.wait(() => client.status.folders.includes('files/empty'));
        expect(client.status.folders).toEqual(['files/empty', 'files/new']);
        expect(client.paths()).toEqual([]);
      });
    });

    describe('what the user does in the project', () => {
      it('makes a file and a folder', async () => {
        const { client, place, sessionId } = await begin();
        await client.get('files.createFolder', { sessionId, path: 'files/notes' });
        expect(client.status.folders).toEqual(['files/notes']);
        expect(client.rev).toBe(0);
        const folder = 'files/notes';
        const { id } = await client.get('files.create', { sessionId, folder, name: 'today.md' });
        expect(client.copy?.object(id)).toMatchObject({
          title: 'today.md',
          props: { kind: 'file', path: 'files/notes/today.md', size: 0, hash: hashOfContent('') },
        });
        expect(await place.inside.read('files/notes/today.md')).toBe('');
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        const taken = { sessionId, folder, name: 'Today.md' };
        expect(await client.refusal('files.create', taken)).toEqual({
          code: 'constraint',
          message: { key: 'error.constraint.name-taken', params: { name: 'Today.md' } },
        });
        for (const name of ['a/b.md', 'what?.md']) {
          const wrong = { sessionId, folder, name };
          expect(await client.refusal('files.create', wrong)).toMatchObject({
            code: 'invalid-input',
            message: { key: 'error.invalid-input.path-forbidden-character' },
          });
        }
        const hidden = { sessionId, folder, name: 'desktop.ini' };
        expect(await client.refusal('files.create', hidden)).toEqual({
          code: 'constraint',
          message: { key: 'error.constraint.name-not-possible', params: { name: 'desktop.ini' } },
        });
        await client.get('session.undo', { sessionId });
        expect(client.paths()).toEqual([]);
        await client.wait(() => client.unregistered().length === 1);
        expect(await place.inside.list()).toEqual(['files/notes/today.md']);
      });

      it('renames a file, and it is no step for undo', async () => {
        const { client, place, sessionId, enclosure } = await begin();
        await client.add([{ name: 'case.step', content: 'case' }], { linkTo: enclosure });
        const path = 'files/mechanical/case.step';
        const id = client.at(path);
        const arrivals = await client.arrivalsOf(() =>
          client.get('files.rename', { sessionId, path, name: 'Front.step' }),
        );
        expect(arrivals).toEqual(['session.changed', 'answer to files.rename']);
        expect(client.at('files/mechanical/Front.step')).toBe(id);
        expect(client.copy?.object(id)?.title).toBe('Front.step');
        // Only the capital letters.
        const again = { sessionId, path: 'files/mechanical/Front.step', name: 'front.step' };
        await client.get('files.rename', again);
        expect(await place.inside.list()).toEqual(['files/mechanical/front.step']);
        expect(client.paths()).toEqual(['files/mechanical/front.step']);
        expect(client.filesAt(enclosure)).toEqual(['front.step (original)']);
        expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
        expect(client.eventsAbout('session.changed').at(-1)).toMatchObject({
          origin: 'external',
          undo: { label: { key: 'command.artifact.register' } },
        });
        await client.compare();
      });

      it('moves files and folders, all or none, with what is missing in them', async () => {
        const { client, place, sessionId } = await begin();
        await client.add([
          { name: 'a.step', content: 'a' },
          { name: 'b.step', content: 'b' },
          { name: 'plan.pdf', content: 'plan' },
        ]);
        await place.inside.remove('files/mechanical/b.step');
        await client.wait(() => client.status.missing.length === 1);
        const plan = 'files/documentation/plan.pdf';
        const folder = 'files/archive/old';
        const paths = ['files/mechanical', plan];
        await client.get('files.move', { sessionId, paths, folder });
        expect(client.paths()).toEqual([
          'files/archive/old/mechanical/a.step',
          'files/archive/old/mechanical/b.step',
          'files/archive/old/plan.pdf',
        ]);
        expect(await place.inside.list()).toEqual([
          'files/archive/old/mechanical/a.step',
          'files/archive/old/plan.pdf',
        ]);
        expect(client.status.missing).toEqual([client.at('files/archive/old/mechanical/b.step')]);
        expect(client.status).toMatchObject({ unclear: [], unregistered: [] });
        const before = [client.rev, await place.inside.list()];
        await place.inside.write('files/plan.pdf', 'another');
        await client.wait(() => client.unregistered().length === 1);
        const moved = ['files/archive/old/mechanical/a.step', 'files/archive/old/plan.pdf'];
        expect(
          await client.refusal('files.move', { sessionId, paths: moved, folder: 'files' }),
        ).toEqual({
          code: 'constraint',
          message: { key: 'error.constraint.name-taken', params: { name: 'plan.pdf' } },
        });
        const into = { sessionId, paths: ['files/archive'], folder: 'files/archive/old' };
        expect(await client.refusal('files.move', into)).toEqual({
          code: 'constraint',
          message: { key: 'error.constraint.folder-into-itself', params: { name: 'archive' } },
        });
        await place.inside.remove('files/plan.pdf');
        expect([client.rev, await place.inside.list()]).toEqual(before);
        await client.compare();
      });

      it('deletes into the trash, says before what goes along, and undo brings back the entry', async () => {
        const { client, place, sessionId, enclosure } = await begin();
        await client.add(
          [
            { name: 'Parts/a.step', content: 'a' },
            { name: 'Parts/b.step', content: 'b' },
            { name: 'Parts/c.step', content: 'c' },
          ],
          { placement: 'keep-folder', linkTo: enclosure },
        );
        await place.inside.write('files/Parts/loose.txt', 'loose');
        await place.inside.remove('files/Parts/c.step');
        await client.wait(
          () => client.status.missing.length === 1 && client.unregistered().length === 1,
        );
        const ids = ['a', 'b', 'c'].map((name) => client.at(`files/Parts/${name}.step`)).sort();
        const one = { sessionId, paths: ['files/Parts/a.step'] };
        expect(await client.get('files.previewDelete', one)).toEqual({
          files: 1,
          artifacts: [client.at('files/Parts/a.step')],
          links: 1,
        });
        const all = { sessionId, paths: ['files/Parts', 'files/Parts/a.step'] };
        expect(await client.get('files.previewDelete', all)).toEqual({
          files: 3,
          artifacts: ids,
          links: 3,
        });
        expect(place.system.trash).toEqual([]);
        const before = client.rev;
        const arrivals = await client.arrivalsOf(async () => {
          expect(await client.get('files.delete', all)).toEqual({ links: 3 });
        });
        expect(arrivals).toEqual(['session.changed', 'files.changed', 'answer to files.delete']);
        expect(client.rev).toBe(before + 1);
        expect(client.paths()).toEqual([]);
        expect(await place.inside.list()).toEqual([]);
        expect(place.system.trash.map(({ path, content }) => [path, content]).sort()).toEqual([
          ['files/Parts/a.step', 'a'],
          ['files/Parts/b.step', 'b'],
          ['files/Parts/loose.txt', 'loose'],
        ]);
        expect(client.status).toMatchObject({ folders: [], missing: [], unregistered: [] });
        await client.get('session.undo', { sessionId });
        // The files stay in the trash, so all three are missing now.
        await client.wait(() => client.status.missing.length === 3);
        expect([...client.status.missing]).toEqual(ids);
        expect(client.filesAt(enclosure)).toHaveLength(3);
        // From there the user puts one back.
        await place.inside.write('files/Parts/a.step', 'a');
        await client.wait(() => client.status.missing.length === 2);
        expect(client.status.unclear).toEqual([]);
        await client.compare();
        const gone = { sessionId, paths: ['files/gone'] };
        for (const method of ['files.delete', 'files.previewDelete'] as const) {
          expect(await client.refusal(method, gone)).toEqual({
            code: 'not-found',
            message: { key: 'error.not-found.project-file', params: { name: 'gone' } },
          });
        }
      });

      it('opens, shows and names a file without a path of the computer in a message', async () => {
        const path = 'files/mechanical/case.step';
        const workFiles = { [path]: 'case', 'files/assets/setup.exe': 'x' };
        const { client, place, sessionId } = await begin(workFiles);
        await client.get('files.register', { sessionId, paths: Object.keys(workFiles) });
        const id = client.at(path);
        expect(await client.get('files.open', { sessionId, id })).toEqual({ how: 'program' });
        const program = { sessionId, path: 'files/assets/setup.exe' };
        expect(await client.get('files.open', program)).toEqual({ how: 'shown' });
        const url = 'https://example.com/shop';
        const made = await client.run('artifact.addReference', { title: 'Shop', url });
        const { id: link } = made.result as { readonly id: Id };
        expect(await client.get('files.open', { sessionId, id: link })).toEqual({ how: 'browser' });
        expect(place.system.opened).toEqual([path, url]);
        await client.get('files.reveal', { sessionId, path: 'files/mechanical' });
        await client.get('files.copyPath', { sessionId, id });
        expect(place.system.shown).toEqual(['files/assets/setup.exe', 'files/mechanical']);
        expect(place.system.copied).toEqual([path]);
        for (const method of ['files.reveal', 'files.copyPath'] as const) {
          expect(await client.refusal(method, { sessionId, id: link })).toEqual({
            code: 'constraint',
            message: { key: 'error.constraint.not-a-file' },
          });
          const gone = { sessionId, path: 'files/gone.step' };
          expect(await client.refusal(method, gone)).toMatchObject({ code: 'not-found' });
        }
        await place.inside.remove(path);
        await client.wait(() => client.status.missing.length === 1);
        expect(await client.refusal('files.open', { sessionId, id })).toEqual({
          code: 'not-found',
          message: { key: 'error.not-found.project-file', params: { name: 'case.step' } },
        });
      });

      it('gives the content of a file piece by piece', async () => {
        const { client, place, sessionId } = await begin();
        // Ends within a group of three bytes, and is longer than a piece.
        const content = `${'Größe × '.repeat(60_000)}!`;
        await client.add([{ name: 'long.txt', content }]);
        const path = 'files/documentation/long.txt';
        const id = client.at(path);
        const all = Buffer.from(content);
        const first = await client.get('files.read', { sessionId, id });
        expect(first).toMatchObject({ size: all.length, end: false });
        expect(Buffer.from(first.data, 'base64')).toHaveLength(512 * 1024);
        const offset = 512 * 1024;
        const last = await client.get('files.read', { sessionId, id, offset });
        expect(last).toMatchObject({ size: all.length, end: true, stamp: first.stamp });
        const together = Buffer.concat(
          [first, last].map(({ data }) => Buffer.from(data, 'base64')),
        );
        expect(together.equals(all)).toBe(true);
        const some = await client.get('files.read', { sessionId, id, offset: 1, length: 4 });
        expect(Buffer.from(some.data, 'base64').equals(all.subarray(1, 5))).toBe(true);
        await place.inside.write(path, 'short');
        const other = await client.get('files.read', { sessionId, id });
        expect(other.stamp).not.toBe(first.stamp);
        expect([Buffer.from(other.data, 'base64').toString(), other.end]).toEqual(['short', true]);
      });
    });

    it('builds the sample project with its files and web links, down to the byte', async () => {
      const place = await start();
      const client = new FilesClient(place);
      let asked = 0;
      const expected = await buildSampleProject(client, async (path, content) => {
        const name = path.slice(path.lastIndexOf('/') + 1);
        const folder = path.slice(0, path.lastIndexOf('/'));
        // Half of them by their type, the others where the user says; it is the same place.
        const placement = asked++ % 2 === 0 ? ('by-type' as const) : { folder };
        const { added } = await client.add([{ name, content }], { placement });
        return added[0] ?? '';
      });
      expect(filesOf(client.copy)).toEqual(filesOf(expected));
      expect(client.copy?.objects()).toHaveLength(70);
      expect(client.copy?.links()).toHaveLength(121);
      await client.compare();
      expect(client.status).toMatchObject({ missing: [], unclear: [], unregistered: [] });
      const { sessionId } = client;
      expect(await client.get('session.findings', { sessionId })).toEqual([]);
      for (const [path, content] of loadSampleFiles()) {
        const artifact = client.copy?.object(client.at(path));
        expect(artifact?.props).toMatchObject({
          size: content.length,
          hash: hashOfContent(content),
        });
        const part = await client.get('files.read', { sessionId, id: client.at(path) });
        expect(Buffer.from(part.data, 'base64').equals(content)).toBe(true);
      }
      // Closed and opened again, it is the same.
      await client.close();
      await client.open(client.copy?.project.id ?? '');
      expect(filesOf(client.copy)).toEqual(filesOf(expected));
      await client.wait(
        () => client.eventsAbout('files.changed').at(-1)?.status.scanning === false,
      );
      expect(client.status.missing).toEqual([]);
    });

    it('refuses everything for a session that does not exist', async () => {
      const { client } = await begin();
      const sessionId = 'nobody';
      const error = { code: 'not-found', message: { key: 'error.not-found.session' } };
      expect(await client.refusal('files.status', { sessionId })).toEqual(error);
      const paths = ['files/a'];
      expect(await client.refusal('files.delete', { sessionId, paths })).toEqual(error);
    });
  });
}
