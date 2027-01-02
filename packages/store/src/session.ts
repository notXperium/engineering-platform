// A project that is open: loading its files, writing them, and noticing when
// somebody else has changed them (06-speicher.md, sections 2 to 6).

import path from 'node:path';
import { migrateFiles, type MigrationProblem } from '@platform/core/engine';
import {
  dataFilePath,
  PROJECT_FILE,
  SCHEMA_FILE,
  type OpenProblem,
  type ProjectFiles,
  type ReadResult,
} from '@platform/core/model';
import type {
  BackupReason,
  ChangedFiles,
  Clock,
  DiskProblem,
  OpenedProject,
  ProjectHandle,
  Unsubscribe,
} from '@platform/core/ports';
import { findState, settle, writeFiles } from './atomic-write.ts';
import { hasDailyBackup, makeBackup, makeMigrationBackup } from './backups.ts';
import { contentOf, contentOfText, type Content } from './content.ts';
import type { Disk } from './disk.ts';
import type { ProjectFormat } from './format.ts';
import type { Lock } from './lock.ts';
import { isProjectFile, LOCAL_FOLDER, placeOf } from './model-files.ts';
import { findOwnFiles, requireOwnFolders } from './own-files.ts';
import { diskProblem, refuse } from './problems.ts';
import { Queue } from './queue.ts';
import { decodeText } from './utf8.ts';

export interface SessionOptions {
  readonly disk: Disk;
  readonly format: ProjectFormat;
  readonly clock: Clock;
  readonly projectId: string;
  /** The folder ".platform" of the project. */
  readonly root: string;
  /** The folder with the backups of this project. */
  readonly backups: string;
  readonly lock: Lock;
}

/** What the store last read from a file or wrote to it. */
interface KnownFile {
  readonly hash: string;
  /** undefined if the content has to be compared. */
  readonly stamp: string | undefined;
}

type LoadedProject = Omit<OpenedProject, 'handle' | 'backupProblem'>;

export class Session {
  readonly handle: ProjectHandle;
  /** Whatever touches the files goes through here. */
  readonly queue = new Queue();
  readonly #options: SessionOptions;
  readonly #listeners = new Set<() => void>();
  #known = new Map<string, KnownFile>();
  /** Data files no type of the schema knows. They are never touched. */
  #unknownFiles: ReadonlySet<string> = new Set();
  /** A write that failed on the way. It is put in order before anything else happens. */
  #unfinished: ReadonlyMap<string, Content | undefined> | undefined;
  #isChangeReported = false;

  constructor(options: SessionOptions) {
    this.#options = options;
    this.handle = Object.freeze({ projectId: options.projectId });
  }

  /** The folder for what belongs to this computer only. Refused if it leads elsewhere. */
  async localFolder(): Promise<string> {
    const { disk, root } = this.#options;
    await requireOwnFolders(disk, root);
    return path.join(root, LOCAL_FOLDER);
  }

  /** Reads all files. An older format is brought up to date first. */
  async load(): Promise<LoadedProject> {
    const { disk, root, format } = this.#options;
    await settle(disk, root);
    const { files, known } = await this.#readFiles();
    let current: ProjectFiles = files;
    let result = format.read(files);
    if (!result.ok && result.problem.code === 'older-format') {
      ({ files: current, result } = await this.#migrate(files, known));
    }
    if (!result.ok) refuse(result.problem);
    const { graph, findings, rootReplacement } = result;
    this.#known = known;
    this.#unknownFiles = new Set(graph.notes.unknownFiles.map(dataFilePath));
    this.#unfinished = undefined;
    this.#isChangeReported = false;
    return { files: current, graph, findings, ...(rootReplacement && { rootReplacement }) };
  }

  async #readFiles(): Promise<{ files: ProjectFiles; known: Map<string, KnownFile> }> {
    const { disk, root } = this.#options;
    const files: [string, string][] = [];
    const known = new Map<string, KnownFile>();
    for (const [name, place] of (await findState(disk, root)).places) {
      // The stamp comes first: a change while reading is then noticed later.
      const stamp = await disk.stamp(place);
      const bytes = await disk.read(place);
      if (!bytes) continue;
      files.push([name, decodeText(bytes)]);
      known.set(name, { hash: contentOf(bytes).hash, stamp });
    }
    return { files: Object.fromEntries(files), known };
  }

  /** First the backup, and nothing is written unless the result can be read. */
  async #migrate(
    files: ProjectFiles,
    known: Map<string, KnownFile>,
  ): Promise<{ files: ProjectFiles; result: ReadResult }> {
    const { format } = this.#options;
    const { disk, root, backups, clock } = this.#options;
    const backupId = await makeMigrationBackup(disk, root, backups, clock.now());
    const fail = (cause: MigrationProblem | OpenProblem): never =>
      refuse({
        code: 'migration-failed',
        message: {
          key: 'error.store.migration-failed',
          params: { version: format.version, backup: backupId },
        },
        cause,
        backupId,
      });
    const migrated = migrateFiles(files, { steps: format.migrations, target: format.version });
    if (!migrated.ok) return fail(migrated.problem);
    const result = format.read(migrated.files);
    if (!result.ok) return fail(result.problem);
    const removed = Object.keys(files).filter((name) => !Object.hasOwn(migrated.files, name));
    const changes = new Map<string, Content | undefined>(removed.map((name) => [name, undefined]));
    for (const [name, text] of Object.entries(migrated.files)) {
      if (text !== files[name]) changes.set(name, contentOfText(text));
    }
    await this.#put(changes, known);
    return { files: migrated.files, result };
  }

  async #put(
    changes: ReadonlyMap<string, Content | undefined>,
    known: Map<string, KnownFile>,
  ): Promise<void> {
    const { disk, root } = this.#options;
    await writeFiles(disk, root, changes);
    for (const [name, content] of changes) {
      if (!content) known.delete(name);
      // Whoever has changed the file since it got its place must not go unnoticed. So the
      // next check compares the content instead of trusting what the file looks like now.
      else known.set(name, { hash: content.hash, stamp: undefined });
    }
  }

  async write(changed: ChangedFiles): Promise<void> {
    for (const [name, text] of Object.entries(changed)) {
      if (!this.#mayWrite(name, text)) refuse('invalid-name');
    }
    await this.#settle();
    if (await this.#findChanges()) refuse('changed-outside');
    const changes = new Map<string, Content | undefined>();
    for (const [name, text] of Object.entries(changed)) {
      const content = text ? contentOfText(text) : undefined;
      if (content?.hash !== this.#known.get(name)?.hash) changes.set(name, content);
    }
    if (changes.size === 0) return;
    this.#unfinished = changes;
    await this.#put(changes, this.#known);
    this.#unfinished = undefined;
  }

  #mayWrite(name: string, text: string | undefined): boolean {
    // These two always exist (01-datenschema.md, section 2).
    if (name === PROJECT_FILE || name === SCHEMA_FILE) return Boolean(text);
    return isProjectFile(name) && !this.#unknownFiles.has(name);
  }

  /** Finishes a write that failed on the way, or takes back what it had begun. */
  async #settle(): Promise<void> {
    const { disk, root } = this.#options;
    if (!this.#unfinished) return;
    await settle(disk, root);
    for (const [name, content] of this.#unfinished) {
      const bytes = await disk.read(placeOf(root, name));
      const hash = bytes && contentOf(bytes).hash;
      // Otherwise the old content is still there, or somebody else's.
      if (hash !== content?.hash) continue;
      if (hash === undefined) this.#known.delete(name);
      else this.#known.set(name, { hash, stamp: undefined });
    }
    this.#unfinished = undefined;
  }

  async checkForChanges(): Promise<boolean> {
    await this.#settle();
    return this.#findChanges();
  }

  /** Looks at all files, not only at those that are to be written. */
  async #findChanges(): Promise<boolean> {
    const { disk, root } = this.#options;
    const { names } = await findOwnFiles(disk, root);
    const areSame = await Promise.all(names.map((name) => this.#isAsKnown(name)));
    const isChanged = names.length !== this.#known.size || areSame.includes(false);
    if (isChanged && !this.#isChangeReported) {
      this.#isChangeReported = true;
      for (const listener of [...this.#listeners]) listener();
    }
    return isChanged;
  }

  async #isAsKnown(name: string): Promise<boolean> {
    const { disk, root } = this.#options;
    const known = this.#known.get(name);
    if (!known) return false;
    const stamp = await disk.stamp(placeOf(root, name));
    if (stamp !== undefined && stamp === known.stamp) return true;
    const bytes = await disk.read(placeOf(root, name));
    if (!bytes || contentOf(bytes).hash !== known.hash) return false;
    this.#known.set(name, { hash: known.hash, stamp });
    return true;
  }

  onExternalChange(listener: () => void): Unsubscribe {
    // An own function each time, so the same listener can be given twice.
    const own = () => {
      listener();
    };
    this.#listeners.add(own);
    return () => {
      this.#listeners.delete(own);
    };
  }

  async checkpoint(reason: BackupReason): Promise<void> {
    await this.#settle();
    await this.makeBackup(reason);
  }

  async makeBackup(reason: BackupReason): Promise<string> {
    const { disk, root, backups, clock } = this.#options;
    return makeBackup(disk, root, backups, { reason, now: clock.now() });
  }

  /** The first time on a day, in UTC. The project is usable without it as well. */
  async makeDailyBackup(): Promise<DiskProblem | undefined> {
    const { disk, backups, clock } = this.#options;
    try {
      if (!(await hasDailyBackup(disk, backups, clock.now()))) await this.makeBackup('daily');
      return undefined;
    } catch (error) {
      const problem = diskProblem(error);
      if (!problem) throw error;
      return problem;
    }
  }

  async close(): Promise<void> {
    try {
      await this.#settle();
    } finally {
      await this.#options.lock.release(path.join(this.#options.root, LOCAL_FOLDER));
    }
  }
}
