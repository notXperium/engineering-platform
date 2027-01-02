// The projects on the disk (06-speicher.md, sections 1 to 7).

import path from 'node:path';
import { titleOf } from '@platform/core/model';
import type {
  BackupReason,
  ChangedFiles,
  Clock,
  MoveControl,
  MoveResult,
  OpenedProject,
  ProjectEntry,
  ProjectHandle,
  ProjectInit,
  ProjectsFolder,
  ProjectStore,
  StoreResult,
  Unsubscribe,
} from '@platform/core/ports';
import { findState, settle, writeFiles } from './atomic-write.ts';
import {
  findBackups,
  listBackups,
  makeBackup,
  readBackup,
  UNFINISHED,
  writeNewFolder,
} from './backups.ts';
import { contentOf, type Content } from './content.ts';
import { forceNames, patientDisk, replaceFile, type Disk, type Pause } from './disk.ts';
import type { ProjectFormat } from './format.ts';
import { jsonFile, parseRecord } from './json.ts';
import { isLocked, takeLock, type Lock, type LockContext } from './lock.ts';
import { moveProjects } from './move.ts';
import { isProjectFile, isReservedName, LOCAL_FOLDER, MODEL_FOLDER } from './model-files.ts';
import { nodeDisk } from './node-disk.ts';
import { countObjects } from './object-count.ts';
import { isLocalReached, unlessLinked } from './own-files.ts';
import {
  asResult,
  failureProblem,
  ifPossible,
  isLinkProblem,
  refuse,
  refuseMissing,
} from './problems.ts';
import { systemProcesses, type Processes } from './processes.ts';
import { findProjects, folderNameFor, type FoundProject, type ProjectFolders } from './projects.ts';
import { Queue } from './queue.ts';
import { Session } from './session.ts';
import {
  readProjectsFolder,
  readUnlisted,
  writeProjectsFolder,
  writeUnlisted,
} from './settings.ts';
import { decodeText, encodeText } from './utf8.ts';

export interface StoreOptions {
  /**
   * Everything lies in here, except for the projects if the user has chosen
   * another folder for them. dataFolder() gives the usual place.
   */
  readonly folder: string;
  readonly format: ProjectFormat;
  readonly clock: Clock;
  /** The real ones. Only tests put something else in their place. */
  readonly disk?: Disk;
  readonly processes?: Processes;
  readonly pause?: Pause;
}

export function createProjectStore(options: StoreOptions): ProjectStore {
  return new DiskStore(options);
}

const STATE_FILE = 'state.json';
/** What the store and later stages keep in "local" themselves. */
const ownNames = /^(lock|state|files-index|device)$/i;

const realPause: Pause = (milliseconds) =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

/** The names of the backups hold the time to the second, in UTC. Not every clock tells it so. */
function inSeconds(time: string): string {
  return new Date(time).toISOString().replace(/\.\d+Z$/, 'Z');
}

class DiskStore implements ProjectStore {
  readonly #options: StoreOptions;
  readonly #disk: Disk;
  readonly #folder: string;
  /** Where the projects are if the user has chosen no other folder. */
  readonly #usualFolder: string;
  readonly #backups: string;
  readonly #lockContext: LockContext;
  readonly #sessions = new Map<ProjectHandle, Session>();
  /** For what concerns more than one project, or one that is not open: folders and the settings. */
  readonly #queue = new Queue();
  /** How many calls that move the projects are not done yet. */
  #moves = 0;

  constructor(options: StoreOptions) {
    const { disk = nodeDisk, processes = systemProcesses, pause = realPause } = options;
    this.#options = { ...options, clock: { now: () => inSeconds(options.clock.now()) } };
    this.#disk = patientDisk(disk, pause);
    this.#folder = path.resolve(options.folder);
    this.#usualFolder = path.join(this.#folder, 'projects');
    this.#backups = path.join(this.#folder, 'backups');
    this.#lockContext = { disk: this.#disk, processes, pause };
  }

  /** Asked every time: another running application can have moved the projects. */
  async #folders(): Promise<ProjectFolders> {
    const chosen = await readProjectsFolder(this.#disk, this.#folder);
    return { projects: chosen ?? this.#usualFolder, backups: this.#backups };
  }

  /** The usual folder is made when it is needed. The chosen one is there, or its drive is not. */
  async #isMissing({ projects }: ProjectFolders): Promise<boolean> {
    return projects !== this.#usualFolder && !(await this.#disk.identify(projects));
  }

  async list(): Promise<readonly ProjectEntry[]> {
    const unlisted = await ifPossible(() => readUnlisted(this.#disk, this.#folder));
    const folders = await ifPossible(() => this.#folders());
    const projects = folders ? await this.#findProjects(folders) : [];
    return Promise.all(
      projects.filter(({ id }) => !unlisted?.has(id)).map((project) => this.#describe(project)),
    );
  }

  async #describe(project: FoundProject): Promise<ProjectEntry> {
    const { id, name, formatVersion, root } = project;
    const lastOpened = await ifPossible(() => this.#lastOpened(root));
    const backups = await ifPossible(() => listBackups(this.#disk, this.#backupsOf(id)));
    const details = project.problem ? { problem: project.problem } : await this.#count(root);
    return {
      id,
      name,
      ...(formatVersion !== undefined && { formatVersion }),
      ...(lastOpened !== undefined && { lastOpened }),
      ...details,
      backups: backups ?? [],
    };
  }

  async #count(root: string): Promise<Pick<ProjectEntry, 'objectCount' | 'problem'>> {
    try {
      const { places } = await findState(this.#disk, root);
      return { objectCount: await countObjects(this.#disk, places) };
    } catch (error) {
      return { problem: failureProblem(error) };
    }
  }

  async #lastOpened(root: string): Promise<string | undefined> {
    const local = path.join(root, LOCAL_FOLDER);
    if (!(await isLocalReached(this.#disk, local))) return undefined;
    const state = parseRecord(await this.#disk.read(path.join(local, STATE_FILE)));
    const time = state['lastOpened'];
    // Anybody can change the file, and whoever gets the list relies on a time. For what is no
    // time at all, inSeconds throws, and the list leaves it out as well.
    return typeof time === 'string' && inSeconds(time) === time ? time : undefined;
  }

  #findProjects(folders: ProjectFolders): Promise<FoundProject[]> {
    return findProjects(this.#disk, folders, this.#options.format);
  }

  async #find(projectId: string): Promise<FoundProject> {
    const projects = await this.#findProjects(await this.#folders());
    return projects.find(({ id }) => id === projectId) ?? refuse('unknown-project');
  }

  #backupsOf(projectId: string): string {
    return path.join(this.#backups, projectId);
  }

  async #lock(root: string): Promise<Lock> {
    const local = path.join(root, LOCAL_FOLDER);
    const lock = (await takeLock(this.#lockContext, local)) ?? refuse('project-in-use');
    try {
      // Until now the projects can have been moved. Whoever moves them later finds the lock.
      const { projects } = await this.#folders();
      if (path.dirname(path.dirname(root)) !== projects) refuse('project-in-use');
      return lock;
    } catch (error) {
      await ifPossible(() => lock.release(local));
      throw error;
    }
  }

  #startSession(projectId: string, root: string, lock: Lock): Session {
    const { format, clock } = this.#options;
    const backups = this.#backupsOf(projectId);
    return new Session({ disk: this.#disk, format, clock, projectId, root, backups, lock });
  }

  create({ files }: ProjectInit): Promise<StoreResult<ProjectHandle>> {
    return this.#queue.run(() =>
      asResult(async () => {
        if (!Object.keys(files).every(isProjectFile)) refuse('invalid-name');
        const read = this.#options.format.read(files);
        if (!read.ok) refuse(read.problem);
        const { project } = read.graph;
        const folderName = folderNameFor(titleOf(project) ?? '', project.id);
        const folders = await this.#folders();
        if (await this.#isMissing(folders)) refuseMissing();
        for (const { id, folder } of await this.#findProjects(folders)) {
          if (id === project.id || path.basename(folder) === folderName) refuse('project-exists');
        }
        await this.#clearUnfinishedProjects(folders);

        // It gets its real name only when everything is in it.
        const unfinished = path.join(folders.projects, UNFINISHED + folderName);
        const finished = path.join(folders.projects, folderName);
        const contents = Object.entries(files).filter(([, text]) => text !== '');
        const lock = await this.#lock(path.join(unfinished, MODEL_FOLDER));
        const session = this.#startSession(project.id, path.join(finished, MODEL_FOLDER), lock);
        try {
          await writeNewFolder(
            this.#disk,
            path.join(unfinished, MODEL_FOLDER),
            new Map(contents.map(([name, text]) => [name, encodeText(text)])),
          );
          await this.#disk.rename(unfinished, finished);
          await this.#forceNames(folders);
          await session.load();
        } catch (error) {
          await ifPossible(() => session.close());
          await ifPossible(() => this.#disk.remove(unfinished));
          throw error;
        }
        this.#sessions.set(session.handle, session);
        return session.handle;
      }),
    );
  }

  /**
   * Forces the names of the projects to the disk. The application that gave
   * them can have crashed before it did so, and nobody can tell.
   */
  async #forceNames({ projects }: ProjectFolders): Promise<void> {
    // A folder the user has chosen was safe before it counted. Those above it are not ours.
    await forceNames(this.#disk, projects, projects === this.#usualFolder ? 1 : 0);
    // The name of the data folder stands in a folder that need not belong to the user.
    await ifPossible(() => this.#disk.syncFolder(path.dirname(this.#folder)));
  }

  /** What an interrupted "create" has left behind, unless somebody is still at it. */
  async #clearUnfinishedProjects({ projects }: ProjectFolders): Promise<void> {
    for (const { name } of await this.#disk.list(projects)) {
      const local = path.join(projects, name, MODEL_FOLDER, LOCAL_FOLDER);
      if (name.startsWith(UNFINISHED) && !(await isLocked(this.#lockContext, local))) {
        await ifPossible(() => this.#disk.remove(path.join(projects, name)));
      }
    }
  }

  open(projectId: string): Promise<StoreResult<OpenedProject>> {
    return asResult(async () => {
      const { problem, root } = await this.#find(projectId);
      // Not even a lock is written into a project that cannot be opened.
      if (problem) refuse(problem);
      const session = this.#startSession(projectId, root, await this.#lock(root));
      try {
        // From here on the user works in it.
        await this.#forceNames(await this.#folders());
        const loaded = await session.load();
        const backupProblem = await session.makeDailyBackup();
        const state = jsonFile({ lastOpened: this.#options.clock.now() });
        await ifPossible(async () =>
          replaceFile(this.#disk, path.join(await session.localFolder(), STATE_FILE), state),
        );
        this.#sessions.set(session.handle, session);
        return { handle: session.handle, ...loaded, ...(backupProblem && { backupProblem }) };
      } catch (error) {
        await ifPossible(() => session.close());
        throw error;
      }
    });
  }

  /** Runs an action on a project that is open, after all the others asked for before. */
  #inSession<T>(
    handle: ProjectHandle,
    action: (session: Session) => Promise<T>,
  ): Promise<StoreResult<T>> {
    return asResult(async () => {
      const session = this.#sessions.get(handle) ?? refuse('project-not-open');
      return session.queue.run(() =>
        // By now it can have been closed.
        this.#sessions.has(handle) ? action(session) : refuse('project-not-open'),
      );
    });
  }

  write(handle: ProjectHandle, changed: ChangedFiles): Promise<StoreResult> {
    return this.#inSession(handle, (session) => session.write(changed));
  }

  checkpoint(handle: ProjectHandle, reason: BackupReason): Promise<StoreResult> {
    return this.#inSession(handle, (session) => session.checkpoint(reason));
  }

  onExternalChange(handle: ProjectHandle, listener: () => void): Unsubscribe {
    return this.#sessions.get(handle)?.onExternalChange(listener) ?? (() => undefined);
  }

  checkForChanges(handle: ProjectHandle): Promise<StoreResult<boolean>> {
    return this.#inSession(handle, (session) => session.checkForChanges());
  }

  reload(handle: ProjectHandle): Promise<StoreResult<OpenedProject>> {
    return this.#inSession(handle, async (session) => ({ handle, ...(await session.load()) }));
  }

  async close(handle: ProjectHandle): Promise<void> {
    await this.#inSession(handle, (session) => {
      this.#sessions.delete(handle);
      return session.close();
    });
  }

  restoreBackup(projectId: string, backupId: string): Promise<StoreResult> {
    return this.#inQueue(async () => {
      const { root, problem } = await this.#find(projectId);
      // Nothing is written into it, not even a lock. Any other damage is what a backup is for.
      if (problem && isLinkProblem(problem)) refuse(problem);
      const backups = this.#backupsOf(projectId);
      const known = await findBackups(this.#disk, backups);
      if (!known.some(({ id }) => id === backupId)) refuse('unknown-backup');
      const lock = await this.#lock(root);
      try {
        await settle(this.#disk, root);
        const copied = await unlessLinked(readBackup(this.#disk, path.join(backups, backupId)));
        const backup = copied ?? refuse('unknown-backup');
        const now = this.#options.clock.now();
        await makeBackup(this.#disk, root, backups, { reason: 'restore', now });
        const changes = new Map<string, Content | undefined>();
        for (const name of (await findState(this.#disk, root)).places.keys()) {
          changes.set(name, undefined);
        }
        for (const [name, bytes] of backup) changes.set(name, contentOf(bytes));
        await writeFiles(this.#disk, root, changes);
      } finally {
        await lock.release(path.join(root, LOCAL_FOLDER));
      }
    });
  }

  /** So it cannot happen while the projects are moved, which does not lock all of them. */
  #inQueue<T>(action: () => Promise<T>): Promise<StoreResult<T>> {
    return this.#queue.run(() => asResult(action));
  }

  async #findClosed(projectId: string): Promise<FoundProject> {
    const project = await this.#find(projectId);
    const isOpen = await isLocked(this.#lockContext, path.join(project.root, LOCAL_FOLDER));
    return isOpen ? refuse('project-in-use') : project;
  }

  setListed(projectId: string, isListed: boolean): Promise<StoreResult> {
    return this.#inQueue(async () => {
      await this.#findClosed(projectId);
      const unlisted = new Set(await readUnlisted(this.#disk, this.#folder));
      if (unlisted.has(projectId) === !isListed) return;
      if (isListed) unlisted.delete(projectId);
      else unlisted.add(projectId);
      await writeUnlisted(this.#disk, this.#folder, unlisted);
    });
  }

  locate(projectId: string): Promise<StoreResult<{ readonly folder: string }>> {
    return this.#inQueue(async () => ({ folder: (await this.#findClosed(projectId)).folder }));
  }

  projectsFolder(): Promise<StoreResult<ProjectsFolder>> {
    return asResult(async () => {
      const folders = await this.#folders();
      const isMissing = await this.#isMissing(folders);
      return {
        folder: folders.projects,
        ...(isMissing && { problem: { code: 'projects-folder-missing' } as const }),
      };
    });
  }

  moveProjects(folder: string, control: MoveControl): Promise<MoveResult> {
    const context = {
      lockContext: this.#lockContext,
      format: this.#options.format,
      dataFolder: this.#folder,
      usualFolder: this.#usualFolder,
      findFolders: () => this.#folders(),
    };
    this.#moves++;
    return this.#queue
      .run(() => moveProjects(context, folder, control))
      .finally(() => {
        this.#moves--;
      });
  }

  async useUsualFolder(): Promise<StoreResult> {
    return asResult(async () => {
      if (this.#moves > 0) refuse('project-in-use');
      await this.#queue.run(async () => {
        // Also one whose folder is gone: it is still open here.
        if (this.#sessions.size > 0) refuse('project-in-use');
        for (const { root } of await this.#findProjects(await this.#folders())) {
          const local = path.join(root, LOCAL_FOLDER);
          if (await isLocked(this.#lockContext, local)) refuse('project-in-use');
        }
        await writeProjectsFolder(this.#disk, this.#folder, undefined);
      });
    });
  }

  readLocal(handle: ProjectHandle, name: string): Promise<StoreResult<string | undefined>> {
    return this.#inSession(handle, async (session) => {
      const bytes = await this.#disk.read(await localFile(session, name));
      return bytes && decodeText(bytes);
    });
  }

  writeLocal(handle: ProjectHandle, name: string, text: string): Promise<StoreResult> {
    return this.#inSession(handle, async (session) =>
      replaceFile(this.#disk, await localFile(session, name), encodeText(text)),
    );
  }
}

/** The name comes from outside: it must never lead out of the folder "local". */
async function localFile(session: Session, name: string): Promise<string> {
  const isSimple = /^[a-z0-9-]{1,64}$/i.test(name);
  if (!isSimple || ownNames.test(name) || isReservedName(name)) refuse('invalid-name');
  return path.join(await session.localFolder(), `${name}.json`);
}
