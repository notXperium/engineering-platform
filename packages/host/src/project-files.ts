// The files of an open project (06-speicher.md, section 8): has the disk read,
// compared with the model, enters what follows from it and tells the window how
// it stands. Everything that concerns the files of a project happens one after
// the other in here; the calls of the session go on meanwhile, and only what
// changes the model takes its turn among them.

import type { CommandCall, Refusal } from '@platform/core/engine';
import type { Graph } from '@platform/core/model';
import type {
  FilesProblem,
  FilesResult,
  FilesWatch,
  FoundFiles,
  RememberedFiles,
  WorkFiles,
  WorkFolder,
} from '@platform/core/ports';
import {
  fileStatus,
  forgetDeleted,
  knownFiles,
  reconcile,
  scanningStatus,
  type InternalCall,
  type Reconciled,
} from '@platform/module-resources/model';
import type { FileStatus } from '@platform/protocol';
import { refuseFiles } from './file-problems.ts';
import type { Journal } from './journal.ts';
import { hostTexts, refuse } from './problems.ts';
import type { ProjectSession, SendEvent } from './project-session.ts';
import { Queue } from './queue.ts';

export type Outcome<T> = { readonly ok: true; readonly result: T } | Refusal;
export const done = <T>(result: T): { readonly ok: true; readonly result: T } => ({
  ok: true,
  result,
});

/** What the last run has found out. */
export interface LastRun {
  readonly found: FoundFiles;
  readonly compared: Reconciled;
}

/**
 * What the service enters by itself after an action at the disk, in the same
 * moment in which the comparison sees what has become of it.
 */
export interface OwnEntry<T> {
  /** Only what the disk shows: no step for undo. */
  readonly late?: readonly InternalCall[];
  /** What the user has wanted: one step for undo. */
  readonly wanted?: CommandCall | undefined;
  /** If something else is to be remembered than what was before. */
  readonly memory?: RememberedFiles;
  readonly result: T;
}
export type MakeEntry<T> = (
  found: FoundFiles,
  memory: RememberedFiles,
  graph: Graph,
) => OwnEntry<T> | Refusal;

export interface ProjectFilesOptions {
  readonly port: WorkFiles;
  readonly session: ProjectSession;
  readonly journal: Journal;
  readonly send: SendEvent;
  /** Comes back when nobody else uses the folder any more. */
  readonly isFree: Promise<void>;
}

export class ProjectFiles {
  readonly #options: ProjectFilesOptions;
  readonly #queue = new Queue();
  #folder: WorkFolder | undefined;
  #watch: FilesWatch | undefined;
  /** The beginning of the watch can take long; nothing waits for it but closing. */
  #watching: Promise<void> | undefined;
  #status: FileStatus = scanningStatus(false);
  #last: LastRun | undefined;
  /** What the next run has to read, if one is waiting: some folders, or everything. */
  #toRead: readonly string[] | 'everything' | undefined;
  #isClosed = false;
  #opening: Promise<FilesResult<WorkFolder>> | undefined;
  /** What is under way at the disk, and how much of it. */
  #work: Promise<unknown> = Promise.resolve();
  #busy = 0;

  constructor(options: ProjectFilesOptions) {
    this.#options = options;
    options.session.onArtifactsChanged = () => {
      // The disk is as it was, but the artifacts are others, such as after undo.
      this.#askToRun([]);
    };
  }

  /** Nobody waits for it: the project is open before anything is known about its files. */
  start(): void {
    this.#askToRun('everything');
  }

  get status(): FileStatus {
    return this.#status;
  }

  /** undefined until the first comparison is done. */
  get last(): LastRun | undefined {
    return this.#last;
  }

  get session(): ProjectSession {
    return this.#options.session;
  }

  get isClosed(): boolean {
    return this.#isClosed;
  }

  /** For when the window comes to the front. */
  lookAgain(): void {
    this.#askToRun('everything');
  }

  /** An action of the user that changes something: after everything that was asked before. */
  act<T>(action: () => Promise<Outcome<T>>): Promise<Outcome<T>> {
    return this.#queue.run(() => (this.#isClosed ? unknownSession() : action()));
  }

  /** Something at the disk. Closing waits until it has come to its end. */
  async onDisk<T>(use: (folder: WorkFolder) => Promise<FilesResult<T>>): Promise<Outcome<T>> {
    const opened = await this.#open();
    const result = opened.ok ? await this.#atWork(use(opened.value)) : opened;
    if (result.ok) return done(result.value);
    this.#options.journal.files('disk', result.problem);
    return refuseFiles(result.problem);
  }

  /** Reads everything, so an action knows how it stands right now. Runs inside of `act`. */
  compareAll(): Promise<Outcome<undefined>> {
    return this.compare(undefined, nothingToEnter);
  }

  /**
   * One run: remembered, read, entered, compared, kept. Without `folders`
   * everything is read. Runs inside of `act`.
   */
  async compare<T>(
    folders: readonly string[] | undefined,
    makeEntry: MakeEntry<T>,
  ): Promise<Outcome<T>> {
    const opened = await this.#open();
    if (!opened.ok) return this.#cannotRead(opened.problem);
    const folder = opened.value;
    const remembered = await this.#atWork(folder.remembered());
    if (!remembered.ok) return this.#cannotRead(remembered.problem);
    const read = await this.#atWork(folder.read(folders));
    if (!read.ok) return this.#cannotRead(read.problem);

    const { session, journal } = this.#options;
    const { outcome, memory } = await session.queue.run(() =>
      this.#enter(read.value, remembered.value, makeEntry),
    );
    if (memory && !this.#isClosed) await this.#remember(folder, memory);
    this.#watching ??= this.#beginWatch(folder);
    // In a large project the rules take longer than a command, so nobody waits for them.
    session.queue
      .run(() => {
        session.reviewFindings();
      })
      .catch((cause: unknown) => {
        journal.crash('findings', cause);
      });
    return outcome;
  }

  /** The application works without it, and only the log can tell that something is wrong. */
  async #remember(folder: WorkFolder, memory: RememberedFiles): Promise<void> {
    const kept = await this.#atWork(folder.remember(memory));
    if (!kept.ok && kept.problem.code !== 'not-open') {
      this.#options.journal.files('remember', kept.problem);
    }
  }

  /** Runs among the calls of the session, so nobody changes the model meanwhile. */
  #enter<T>(
    found: FoundFiles,
    remembered: RememberedFiles,
    makeEntry: MakeEntry<T>,
  ): { readonly outcome: Outcome<T>; readonly memory?: RememberedFiles } {
    const { session, journal } = this.#options;
    if (this.#isClosed || session.isClosed) return { outcome: unknownSession() };
    // Who ended without closing has left what belongs to artifacts that are gone.
    let memory = this.#last ? remembered : forgetDeleted(remembered, session.graph);

    const entry = makeEntry(found, memory, session.graph);
    let outcome: Outcome<T>;
    if ('ok' in entry) outcome = entry;
    else {
      const refusal = session.enterOwn(entry);
      outcome = refusal ?? done(entry.result);
      if (!refusal) memory = entry.memory ?? memory;
    }

    const compared = reconcile(knownFiles(session.graph), found.files, memory);
    const refusal = session.enterOwn({ late: compared.lateEntry.commands });
    if (refusal) {
      // Nothing of this run counts then: the next one finds the same once more.
      journal.refused('files', refusal.error.code);
      return { outcome };
    }
    this.#last = { found, compared };
    const { folders } = found;
    const previous = this.#status.scanning ? undefined : this.#status;
    this.#tell(fileStatus(compared, { folders, watching: this.#isWatching, previous }));
    return { outcome, memory: compared.memory };
  }

  get #isWatching(): boolean {
    return this.#watch?.isRunning ?? false;
  }

  /** Says it only if it is another one. */
  #tell(status: FileStatus): void {
    const { session, send } = this.#options;
    if (JSON.stringify(status) !== JSON.stringify(this.#status)) {
      this.#status = status;
      session.setFileStatus(status);
      send('files.changed', { sessionId: session.id, status });
    }
  }

  /** The state before still counts, and nothing is entered: nobody knows what is there. */
  async #cannotRead(problem: FilesProblem): Promise<Refusal> {
    const { session, journal } = this.#options;
    if (this.#isClosed) return unknownSession();
    journal.files('read', problem);
    await session.queue.run(() => {
      if (this.#isClosed) return;
      this.#tell({
        ...this.#status,
        watching: this.#isWatching,
        problem: unreadable,
      });
    });
    return refuse('internal', unreadable.message);
  }

  /**
   * There is never more than one: the first reading of another one would take
   * the copies that are being made for left behind. It can fail because a drive
   * is away, so the next run tries it again.
   */
  #open(): Promise<FilesResult<WorkFolder>> {
    if (this.#isClosed) return Promise.resolve({ ok: false, problem: { code: 'not-open' } });
    if (this.#folder) return Promise.resolve({ ok: true, value: this.#folder });
    this.#opening ??= this.#openNow().finally(() => {
      this.#opening = undefined;
    });
    return this.#opening;
  }

  async #openNow(): Promise<FilesResult<WorkFolder>> {
    const { port, session, isFree } = this.#options;
    await isFree;
    if (this.#isClosed) return { ok: false, problem: { code: 'not-open' } };
    const opened = await this.#atWork(port.open(session.folder));
    if (!opened.ok) return opened;
    // Closed in the meantime: nobody else would end it.
    if (this.#isClosed) {
      await opened.value.close();
      return { ok: false, problem: { code: 'not-open' } };
    }
    this.#folder = opened.value;
    return opened;
  }

  #atWork<T>(work: Promise<T>): Promise<T> {
    this.#busy++;
    const ended = work.finally(() => {
      this.#busy--;
    });
    this.#work = Promise.allSettled([this.#work, ended]);
    return ended;
  }

  /** From when on it watches, only its end says. What has happened until then is read after it. */
  async #beginWatch(folder: WorkFolder): Promise<void> {
    const { journal } = this.#options;
    try {
      const watch = await folder.watch((folders) => {
        this.#askToRun(folders);
      });
      this.#watch = watch;
      if (this.#isClosed) return;
      journal.watch(watch.isRunning);
      this.#askToRun('everything');
    } catch (cause) {
      journal.crash('files', cause);
    }
  }

  /** Several hints while something else is under way become one run. */
  #askToRun(folders: readonly string[] | 'everything'): void {
    if (this.#isClosed) return;
    const waiting = this.#toRead;
    this.#toRead =
      folders === 'everything' || waiting === 'everything'
        ? 'everything'
        : [...(waiting ?? []), ...folders];
    if (waiting !== undefined) return;
    this.#queue
      .run(async () => {
        const toRead = this.#toRead;
        this.#toRead = undefined;
        if (this.#isClosed) return;
        await this.compare(toRead === 'everything' ? undefined : toRead, nothingToEnter);
      })
      .catch((cause: unknown) => {
        this.#options.journal.crash('files', cause);
      });
  }

  /**
   * Runs among the calls of the session, so it must not wait for the queue in
   * here, in which somebody may wait for that one. Gives a promise for the
   * moment when the folder is free; only a watch that is still beginning keeps
   * anybody waiting for longer than an instant.
   */
  async close(): Promise<{ readonly isFree: Promise<void> }> {
    const isIdle = this.#busy === 0;
    this.#isClosed = true;
    this.#options.session.onArtifactsChanged = undefined;
    const folder = this.#folder;
    if (!folder) return { isFree: this.#work.then(() => undefined) };
    if (isIdle && this.#last) {
      const { memory } = this.#last.compared;
      // What cannot be kept is asked once more the next time. Opening does the same again.
      await this.#remember(folder, forgetDeleted(memory, this.#options.session.graph));
    }
    // Copying and hashing end with "not-open" as soon as this has begun.
    const closed = folder.close();
    await this.#work;
    const isBeginning = this.#watching !== undefined && !this.#watch;
    if (!isBeginning) await closed;
    return { isFree: closed };
  }
}

const nothingToEnter = () => ({ result: undefined });
const unknownSession = (): Refusal => refuse('not-found', { key: hostTexts.unknownSession });
/** Whatever the reason is: it stands in the log, and the user can only look after the drive. */
const unreadable: NonNullable<FileStatus['problem']> = {
  code: 'not-readable',
  message: { key: hostTexts.filesUnreadable },
};
