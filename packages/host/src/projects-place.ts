// Where all projects stand on this computer (06-speicher.md, section 1): showing
// the place, moving them, and going back to the usual one. The store copies and
// decides; here the user is asked where to, and what the store names goes into
// the trash.

import type { CommandErrorCode, Refusal } from '@platform/core/engine';
import type { MoveProblem, MoveProgress, ProjectStore } from '@platform/core/ports';
import type { Method, MethodMap } from '@platform/protocol';
import type { Journal } from './journal.ts';
import { hostTexts, moveTexts, oldFoldersTexts, refusalOf, refuse } from './problems.ts';
import { done, type Outcome } from './project-files.ts';
import type { SendEvent } from './project-session.ts';
import type { Shell, Timer } from './surroundings.ts';
import { throttled } from './throttle.ts';

export interface ProjectsPlaceOptions {
  readonly store: ProjectStore;
  readonly shell: Shell;
  readonly timer: Timer;
  readonly journal: Journal;
  readonly send: SendEvent;
  readonly hasOpenProjects: () => boolean;
  /** Comes back when nobody holds a folder of a project that was closed. */
  readonly untilFree: () => Promise<unknown>;
}

type Result<M extends Method> = Promise<Outcome<MethodMap[M]['result']>>;

/** The user can do something about these, or is the reason for them. */
const codes: Readonly<Partial<Record<MoveProblem['code'], CommandErrorCode>>> = {
  'project-open': 'conflict',
  'projects-changed': 'conflict',
  cancelled: 'conflict',
  'projects-folder-missing': 'constraint',
  'folder-not-empty': 'constraint',
  'folder-overlaps': 'constraint',
  'folder-not-usable': 'constraint',
};

export const refuseMove = ({ code }: Pick<MoveProblem, 'code'>): Refusal =>
  refuse(codes[code] ?? 'internal', { key: moveTexts[code] });

export class ProjectsPlace {
  readonly #options: ProjectsPlaceOptions;
  #isMoving = false;
  #isCancelled = false;

  constructor(options: ProjectsPlaceOptions) {
    this.#options = options;
  }

  /** Meanwhile nobody may create a project, change the list or put a backup in place. */
  get isMoving(): boolean {
    return this.#isMoving;
  }

  async show(): Result<'app.projectsFolder'> {
    const found = await this.#options.store.projectsFolder();
    if (!found.ok) {
      this.#options.journal.problem('app.projectsFolder', found.problem);
      return refusalOf(found.problem);
    }
    const { folder, problem } = found.value;
    return done({
      folder,
      ...(problem && {
        problem: { code: problem.code, message: { key: moveTexts['projects-folder-missing'] } },
      }),
    });
  }

  async useUsual(): Result<'app.useUsualFolder'> {
    if (this.#isMoving) return refuse('conflict', { key: hostTexts.projectsMoving });
    if (this.#options.hasOpenProjects()) return refuseMove({ code: 'project-open' });
    const used = await this.#options.store.useUsualFolder();
    if (used.ok) return done(null);
    this.#options.journal.problem('app.useUsualFolder', used.problem);
    return used.problem.code === 'project-in-use'
      ? refuseMove({ code: 'project-open' })
      : refusalOf(used.problem);
  }

  cancel(): Result<'app.cancelMove'> {
    this.#isCancelled = true;
    return Promise.resolve(done(null));
  }

  async move(): Result<'app.moveProjects'> {
    const { shell, journal, hasOpenProjects } = this.#options;
    if (!shell.files) return refuse('internal', { key: hostTexts.filesUnavailable });
    if (this.#isMoving) return refuse('conflict', { key: hostTexts.projectsMoving });
    // Before the user is asked for anything.
    if (hasOpenProjects()) return refuseMove({ code: 'project-open' });
    this.#isMoving = true;
    this.#isCancelled = false;
    try {
      let folder: string | undefined;
      try {
        [folder] = (await shell.files.choose('projects-folder')) ?? [];
      } catch (cause) {
        journal.crash('app.moveProjects', cause);
        return refuse('internal', { key: hostTexts.chooseFailed });
      }
      return folder === undefined ? done({ moved: false }) : await this.#moveTo(folder);
    } finally {
      this.#isMoving = false;
    }
  }

  async #moveTo(folder: string): Result<'app.moveProjects'> {
    const { store, timer, send, journal, untilFree } = this.#options;
    // Windows gives nothing to the trash that somebody still watches.
    await untilFree();
    const progressOf = throttled(timer, (progress: MoveProgress) => {
      const { files, bytes, totalFiles, totalBytes } = progress;
      send('app.moveProgress', { files, bytes, totalFiles, totalBytes });
    });
    let hasAny = false;
    const result = await store.moveProjects(folder, {
      onProgress: (progress) => {
        hasAny ||= progress.totalFiles > 0;
        progressOf.tell(progress);
      },
      isCancelled: () => this.#isCancelled,
    });
    if (result.ok) progressOf.finish();
    const isAllInTrash = await this.#toTrash(result.forTrash);
    if (!result.ok) {
      journal.moved(result.problem);
      return refuseMove(result.problem);
    }
    // The store names nothing if a power failure could still take away the new place.
    const isNamed = result.forTrash.length > 0 || !hasAny;
    if (isNamed && isAllInTrash) {
      journal.moved();
      return done({ moved: true });
    }
    const code = isNamed ? 'trash-failed' : 'not-safe-yet';
    journal.moved({ code: 'old-folders-kept' });
    return done({ moved: true, oldFoldersKept: { code, message: { key: oldFoldersTexts[code] } } });
  }

  /** Goes on with the others if the system does not take one. */
  async #toTrash(places: readonly string[]): Promise<boolean> {
    const { shell, journal } = this.#options;
    let areAllGone = true;
    for (const place of places) {
      try {
        await shell.moveToTrash(place);
      } catch (cause) {
        journal.crash('app.moveProjects', cause);
        areAllGone = false;
      }
    }
    return areAllGone;
  }
}
