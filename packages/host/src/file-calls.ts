// The calls "files.…" of one open project (02-befehle.md, section 8). What
// changes something waits for its turn in "project-files.ts"; what only reads or
// opens a dialog does not, so a preview never waits behind a large copy.

import type { Id } from '@platform/core/model';
import { propsOf } from '@platform/core/model';
import { isAddress, kindOf, nameOfPath } from '@platform/module-resources/model';
import type { Method, MethodMap } from '@platform/protocol';
import { FileActions, refuseWrongFolder } from './file-actions.ts';
import { addSelection } from './file-adding.ts';
import { refuseFiles } from './file-problems.ts';
import type { Journal } from './journal.ts';
import { placedArtifacts } from './own-entries.ts';
import { commandTexts, hostTexts, refuse } from './problems.ts';
import { done, type Outcome, type ProjectFiles } from './project-files.ts';
import type { SendEvent } from './project-session.ts';
import { Selections } from './selections.ts';
import type { FilesShell, Shell, Timer } from './surroundings.ts';
import { throttled } from './throttle.ts';

export type FilesMethod = Extract<Method, `files.${string}`>;
/** Without the session, which is known here. */
type Params<M extends FilesMethod> = MethodMap[M]['params'];
type Result<M extends FilesMethod> = Promise<Outcome<MethodMap[M]['result']>>;
export type FileHandlers = {
  readonly [M in FilesMethod]: (params: Params<M>) => Result<M>;
};

const MOST_IN_A_PART = 512 * 1024;

export interface FileCallsOptions {
  readonly files: ProjectFiles;
  readonly shell: Shell;
  readonly filesShell: FilesShell;
  readonly timer: Timer;
  readonly journal: Journal;
  readonly newId: () => Id;
  readonly send: SendEvent;
}

/** An artifact, or something at a path. */
type Wanted = { readonly id: Id } | { readonly path: string };

export class FileCalls {
  readonly files: ProjectFiles;
  readonly #options: FileCallsOptions;
  readonly #selections: Selections;
  readonly #actions: FileActions;

  constructor(options: FileCallsOptions) {
    const { files, filesShell: shell, journal, newId } = options;
    this.#options = options;
    this.files = files;
    this.#selections = new Selections(options.timer);
    this.#actions = new FileActions({ files, shell, journal, newId });
  }

  /** Stops what is being copied as well. The folder is free when the promise inside is kept. */
  close(): ReturnType<ProjectFiles['close']> {
    this.#selections.forgetAll();
    return this.files.close();
  }

  readonly handlers: FileHandlers = {
    'files.status': () => Promise.resolve(done(this.files.status)),

    'files.dropped': async ({ token }) => {
      const { filesShell } = this.#options;
      return this.#attempt('files.dropped', hostTexts.chooseFailed, async () => {
        const places = await filesShell.takeDropped(token);
        return places ? this.#select(places) : unknownSelection();
      });
    },
    'files.pick': async ({ what }) => {
      const { filesShell } = this.#options;
      return this.#attempt('files.pick', hostTexts.chooseFailed, async () => {
        const places = await filesShell.choose(what);
        return places ? this.#select(places) : done({ selection: null });
      });
    },
    'files.add': (params) => this.#add(params),
    'files.cancel': ({ selection }) => {
      this.#selections.forget(selection);
      return Promise.resolve(done(null));
    },
    'files.register': ({ paths, ...linking }) => this.#actions.register(paths, linking),
    'files.create': ({ folder, name }) => this.#actions.create(folder, name),
    'files.createFolder': ({ path }) => this.#actions.createFolder(path),
    'files.rename': ({ path, name }) => this.#actions.rename(path, name),
    'files.move': ({ paths, folder }) => this.#actions.move(paths, folder),
    'files.previewDelete': ({ paths }) => this.#actions.previewDelete(paths),
    'files.delete': ({ paths }) => this.#actions.delete(paths),
    // What the window has been shown until now: the answer is about that.
    'files.resolve': ({ artifact, choice }) =>
      this.#actions.resolve(artifact, choice, this.files.last),

    'files.open': (wanted) =>
      this.#attempt('files.open', hostTexts.openFailed, async () => {
        const { filesShell } = this.#options;
        const address = 'id' in wanted ? this.#addressOf(wanted.id) : undefined;
        if (address !== undefined) {
          await filesShell.openAddress(address);
          return done({ how: 'browser' as const });
        }
        return this.#withPath<{ readonly how: 'program' | 'browser' | 'shown' }>(
          wanted,
          async (folder, path) => done({ how: await filesShell.open(folder, path) }),
        );
      }),
    'files.reveal': (wanted) =>
      this.#attempt('files.reveal', hostTexts.fileRevealFailed, () =>
        this.#withPath(wanted, async (folder, path) => {
          await this.#options.shell.reveal(folder, path);
          return done(null);
        }),
      ),
    'files.copyPath': (wanted) =>
      this.#attempt('files.copyPath', hostTexts.copyPathFailed, () =>
        this.#withPath(wanted, async (folder, path) => {
          await this.#options.filesShell.copyPath(folder, path);
          return done(null);
        }),
      ),
    'files.read': async ({ id, offset = 0, length = MOST_IN_A_PART }) => {
      const path = this.#pathOf({ id });
      if (!path.ok) return path;
      const part = await this.files.onDisk((folder) =>
        folder.readPart(path.result, { offset, length }),
      );
      if (!part.ok) return part;
      const { data, size, stamp, isEnd } = part.result;
      return done({ data: inBase64(data), size, stamp, end: isEnd });
    },
  };

  /** Something that only the system can do. What it says is for the log alone. */
  async #attempt<M extends FilesMethod>(where: M, key: string, action: () => Result<M>): Result<M> {
    try {
      return await action();
    } catch (cause) {
      this.#options.journal.crash(where, cause);
      return refuse('internal', { key });
    }
  }

  async #select(places: readonly string[]): Result<'files.dropped'> {
    const chosen = await this.files.onDisk((folder) => folder.select(places));
    if (!chosen.ok) return chosen;
    return done({ selection: this.#selections.keep(this.#options.newId(), chosen.result) });
  }

  async #add({
    sessionId,
    selection: token,
    placement,
    linkTo,
    role,
    sameName,
  }: Params<'files.add'>): Result<'files.add'> {
    // Before anything is copied, and the selection stays as it is.
    const wrong = typeof placement === 'object' && refuseWrongFolder(placement.folder);
    if (wrong) return wrong;
    const held = this.#selections.take(token);
    if (!held) return unknownSelection();
    const { timer, send, newId } = this.#options;
    const progress = throttled(timer, ({ files, bytes }: { files: number; bytes: number }) => {
      send('files.progress', { sessionId, selection: token, files, bytes });
    });
    let isAdded = false;
    try {
      const outcome = await this.files.act(() =>
        addSelection(
          held,
          { placement, linkTo, role, sameName },
          { files: this.files, actions: this.#actions, newId, progress },
        ),
      );
      isAdded = outcome.ok && outcome.result.conflicts.length === 0;
      return outcome;
    } finally {
      if (isAdded) this.#selections.forget(token);
      else this.#selections.giveBack(held);
    }
  }

  /** undefined if it is no web link. */
  #addressOf(id: Id): string | undefined {
    const artifact = this.files.session.graph.object(id);
    const url = artifact && propsOf(artifact)['url'];
    return isAddress(url) ? url : undefined;
  }

  /** With the path as the disk writes it. Whether it is there, is asked right now. */
  async #withPath<T>(
    wanted: Wanted,
    use: (folder: string, path: string) => Promise<Outcome<T>>,
  ): Promise<Outcome<T>> {
    const { folder } = this.files.session;
    // Nothing is above it that could have another name.
    if ('path' in wanted && wanted.path === 'files') return use(folder, 'files');
    const path = this.#pathOf(wanted);
    if (!path.ok) return path;
    const onDisk = await this.files.onDisk((open) => open.pathOnDisk(path.result));
    return onDisk.ok ? use(folder, onDisk.result) : onDisk;
  }

  /** Where the file is, as far as the last run knows; before the first one, as the model says. */
  #pathOf(wanted: Wanted): Outcome<string> {
    const { last, session } = this.files;
    if ('path' in wanted) {
      const { path } = wanted;
      const isKnown =
        !last ||
        last.found.folders.includes(path) ||
        last.found.files.some((file) => file.path === path);
      return isKnown ? done(path) : refuseFiles({ code: 'not-found', path });
    }
    const artifact = session.graph.object(wanted.id);
    if (!artifact) return refuse('not-found', { key: commandTexts.unknownObject });
    if (kindOf(artifact) !== 'file') return refuse('constraint', { key: commandTexts.notAFile });
    const { path } = propsOf(artifact);
    if (typeof path !== 'string') return refuse('constraint', { key: commandTexts.notAFile });
    if (!last) return done(path);
    const placed = placedArtifacts(last.compared, session.graph);
    const file = placed.find(({ id }) => id === wanted.id)?.file;
    return file === undefined
      ? refuseFiles({ code: 'not-found', path: nameOfPath(path) })
      : done(file);
  }
}

const unknownSelection = () => refuse('not-found', { key: hostTexts.unknownSelection });

/** A call with too many arguments fails, so it is done piece by piece. */
const PIECE = 3 * 8192;
function inBase64(data: Uint8Array): string {
  let text = '';
  for (let start = 0; start < data.length; start += PIECE) {
    text += btoa(String.fromCharCode(...data.subarray(start, start + PIECE)));
  }
  return text;
}
