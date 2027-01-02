// A project that is open: its model, what can be undone, and the way of every
// change to the disk (06-speicher.md, sections 3 and 5).

import {
  BATCH,
  createModelState,
  redo,
  undo,
  type Change,
  type ChangeSet,
  type CommandCall,
  type Engine,
  type ModelState,
  type Refusal,
  type StepResult,
} from '@platform/core/engine';
import {
  evaluateRules,
  filesToWrite,
  readBack,
  withFiles,
  type FilesToWrite,
  type Finding,
  type Graph,
  type ProjectFiles,
  type RuleDef,
} from '@platform/core/model';
import type { OpenedProject, ProjectStore, StoreProblem, StoreResult } from '@platform/core/ports';
import { ARTIFACT, fileFindings, type InternalCall } from '@platform/module-resources/model';
import {
  changedEvent,
  snapshotOf,
  type FileStatus,
  type Snapshot,
  type Topic,
  type TopicMap,
} from '@platform/protocol';
import type { Journal } from './journal.ts';
import { hostTexts, publicError } from './problems.ts';
import type { Queue } from './queue.ts';
import type { Timer } from './surroundings.ts';
import { carryOver } from './unsaved-steps.ts';

/** At the latest this long after a change it is written (06-speicher.md, section 3). */
export const SAVE_AFTER_MS = 250;
/** How long to wait before the next try, after one, two, three ... failures in a row. */
export const RETRY_AFTER_MS = [1_000, 2_000, 5_000, 10_000, 30_000] as const;
/** Somebody who changes the files all the time must not keep the service busy for ever. */
const MAX_RELOADS = 5;

export type SendEvent = <T extends Topic>(topic: T, payload: TopicMap[T]) => void;

export interface SessionTools {
  readonly store: ProjectStore;
  readonly engine: Engine;
  readonly rules: readonly RuleDef[];
  readonly timer: Timer;
  readonly journal: Journal;
  readonly send: SendEvent;
}

export class ProjectSession {
  readonly id: string;
  /** Never in a message. */
  readonly folder: string;
  /** Calls and everything else that must not come between them. */
  readonly queue: Queue;
  readonly #tools: SessionTools;
  readonly #handle: OpenedProject['handle'];
  #state: ModelState;
  /** What stands on the disk. */
  #files: ProjectFiles;
  /** In their order. Empty: everything is on the disk. */
  #unsaved: readonly ChangeSet[] = [];
  /** How many of them a failed write may have brought to the disk all the same. */
  #attempted = 0;
  /** Files were changed from outside, and the model does not know them yet. */
  #isOutdated = false;
  #writing: Promise<StoreProblem | undefined> | undefined;
  /** The next try, and when it comes. */
  #timer: { readonly at: number; readonly cancel: () => void } | undefined;
  #failures = 0;
  #isClosed = false;
  /** What the rules have found last. */
  #findings: { readonly graph: Graph; readonly list: readonly Finding[] } | undefined;
  /** How it stands with the files. undefined if nobody looks after them. */
  #fileStatus: FileStatus | undefined;
  /** The model and the files whose findings all windows know. Whoever only asks changes nothing. */
  #told: Grounds;
  /**
   * Called when artifacts are others than before, but not for what the service
   * enters about the files itself.
   */
  onArtifactsChanged: (() => void) | undefined;
  #isEntering = false;

  constructor(
    id: string,
    project: OpenedProject,
    folder: string,
    queue: Queue,
    tools: SessionTools,
  ) {
    this.id = id;
    this.folder = folder;
    this.queue = queue;
    this.#tools = tools;
    this.#handle = project.handle;
    this.#state = createModelState(project.graph);
    this.#told = { graph: project.graph, fileStatus: undefined };
    this.#files = project.files;
  }

  get projectId(): string {
    return this.#handle.projectId;
  }

  get isClosed(): boolean {
    return this.#isClosed;
  }

  get graph(): Graph {
    return this.#state.graph;
  }

  get rev(): number {
    return this.#state.rev;
  }

  snapshot(): Snapshot {
    return snapshotOf(this.#state);
  }

  // The model

  execute(call: CommandCall): { readonly ok: true; readonly result: unknown } | Refusal {
    const done = this.#tools.engine.execute(this.#state, call);
    if (!done.ok) return done;
    const refusal = done.changeSet && this.#advance(done.state, done.changeSet);
    return refusal ?? { ok: true, result: done.result };
  }

  /**
   * What the service itself enters about files, also with internal commands.
   * `late` only says what the disk shows, so it is never a step to undo; `wanted`
   * is one. Gives the refusal if something of it was not entered.
   */
  enterOwn({ late = [], wanted }: OwnCalls): Refusal | undefined {
    const [first] = late;
    const lateCall = late.length > 1 ? { name: BATCH, input: { commands: late } } : first;
    this.#isEntering = true;
    try {
      const refusal = lateCall && this.#enter(lateCall, 'external');
      return refusal ?? (wanted && this.#enter(wanted, 'user'));
    } finally {
      this.#isEntering = false;
    }
  }

  #enter(call: CommandCall, origin: 'external' | 'user'): Refusal | undefined {
    const done = this.#tools.engine.execute(this.#state, call, origin, { internal: true });
    if (!done.ok) return done;
    return done.changeSet && this.#advance(done.state, done.changeSet);
  }

  /** Why this could not be entered right now, if so. Nothing changes. */
  refusalOf(wanted: CommandCall): Refusal | undefined {
    const done = this.#tools.engine.execute(this.#state, wanted, 'user', { internal: true });
    return done.ok ? undefined : done;
  }

  preview(calls: readonly CommandCall[]): ReturnType<Engine['preview']> {
    return this.#tools.engine.preview(this.#state, calls);
  }

  undo(): StepResult {
    return this.#step(undo);
  }

  redo(): StepResult {
    return this.#step(redo);
  }

  #step(take: (state: ModelState) => StepResult): StepResult {
    const done = take(this.#state);
    if (!done.ok) return done;
    return this.#advance(done.state, done.changeSet) ?? done;
  }

  /**
   * Puts the new state in place and tells everybody, before the call is
   * answered. Refuses, and changes nothing, if the files could not be read then.
   */
  #advance(state: ModelState, changeSet: ChangeSet): Refusal | undefined {
    const unsaved = [...this.#unsaved, changeSet];
    const back = readBack(state.graph, (graph) => withFiles(this.#files, filesOf(graph, unsaved)));
    if (!back.ok) {
      const error = { code: 'internal', message: { key: hostTexts.internal } } as const;
      return { ok: false, error, cause: back.problem };
    }
    this.#state = state;
    this.#unsaved = unsaved;
    this.#tools.send('session.changed', changedEvent(this.id, state, changeSet));
    // Damaged lines have other numbers at most, or one of them counts again (read-back.ts).
    if (back.isOther) this.#replace('damaged-lines', back.graph);
    else {
      this.#state = { ...state, graph: back.graph };
      if (changeSet.changes.some(isAboutArtifact)) this.#artifactsChanged();
    }
    this.#saveSoon(SAVE_AFTER_MS);
    return undefined;
  }

  /** Another model than the one that the last change gave. Nothing can be undone after it. */
  #replace(
    reason: TopicMap['session.reloaded']['reason'],
    graph: Graph,
    skipped: readonly { readonly label: ChangeSet['label'] }[] = [],
  ): void {
    this.#state = createModelState(graph, this.#state.rev + 1);
    this.#tools.send('session.reloaded', {
      sessionId: this.id,
      reason,
      snapshot: this.snapshot(),
      ...(skipped.length > 0 && { skipped }),
    });
    this.#artifactsChanged();
  }

  #artifactsChanged(): void {
    if (!this.#isEntering) this.onArtifactsChanged?.();
  }

  setFileStatus(status: FileStatus): void {
    this.#fileStatus = status;
  }

  get #grounds(): Grounds {
    return { graph: this.#state.graph, fileStatus: this.#fileStatus };
  }

  findings(): readonly Finding[] {
    return this.#findingsOf(this.#grounds);
  }

  /** What the rules say about the model, and what is to be said about the files. */
  #findingsOf({ graph, fileStatus }: Grounds): readonly Finding[] {
    if (this.#findings?.graph !== graph) {
      this.#findings = { graph, list: evaluateRules(graph, this.#tools.rules) };
    }
    const { list } = this.#findings;
    return fileStatus ? [...list, ...fileFindings(fileStatus, graph)] : list;
  }

  /**
   * Tells everybody if the findings are not what they were. In a large project
   * the rules take longer than a command, so this comes after the answer.
   */
  reviewFindings(): void {
    const grounds = this.#grounds;
    const { graph, fileStatus } = this.#told;
    if (this.#isClosed || (graph === grounds.graph && fileStatus === grounds.fileStatus)) return;
    try {
      const [before, now] = [this.#told, grounds].map((each) =>
        JSON.stringify(this.#findingsOf(each)),
      );
      this.#told = grounds;
      if (before !== now) this.#tools.send('session.findingsChanged', { sessionId: this.id });
    } catch (cause) {
      this.#tools.journal.crash('findings', cause);
    }
  }

  // The way to the disk

  /** Tries within this time. A try that would come later anyway is brought forward. */
  #saveSoon(milliseconds: number): void {
    const { timer, journal } = this.#tools;
    const at = timer.elapsed() + milliseconds;
    if (this.#isClosed || (this.#timer && this.#timer.at <= at)) return;
    this.#stopTimer();
    const cancel = timer.after(milliseconds, () => {
      this.#timer = undefined;
      this.#saveInBackground().catch((cause: unknown) => {
        journal.crash('save', cause);
      });
    });
    this.#timer = { at, cancel };
  }

  #stopTimer(): void {
    this.#timer?.cancel();
    this.#timer = undefined;
  }

  /** Commands go on while the files are written; loading them again takes the place of one. */
  async #saveInBackground(): Promise<void> {
    if (!this.#isOutdated) {
      const problem = await this.#write();
      if (this.#isClosed) return;
      if (problem && !this.#isOutdated) {
        this.#failed(problem);
        return;
      }
      if (!this.#isOutdated) {
        if (this.#unsaved.length > 0) this.#saveSoon(SAVE_AFTER_MS);
        return;
      }
    }
    await this.queue.run(async () => {
      if (this.#isClosed) return;
      await this.save();
      // Nobody has asked for anything, so no answer comes after which this is done.
      this.reviewFindings();
    });
  }

  /**
   * Writes everything that is not on the disk yet. Runs in the queue, so
   * nothing is added meanwhile. Gives the problem if it stays unwritten.
   */
  async save(): Promise<StoreProblem | undefined> {
    let problem = await this.#writing;
    for (let reloads = 0; reloads < MAX_RELOADS; reloads++) {
      if (this.#isOutdated) {
        problem = await this.#reload();
        if (problem) break;
      }
      problem = await this.#write();
      if (!this.#isOutdated) break;
    }
    if (problem) this.#failed(problem);
    else this.#stopTimer();
    return problem;
  }

  /** One write at a time, all steps so far at once. */
  #write(): Promise<StoreProblem | undefined> {
    this.#writing ??= this.#writeNow().finally(() => {
      this.#writing = undefined;
    });
    return this.#writing;
  }

  async #writeNow(): Promise<StoreProblem | undefined> {
    const { graph, rev } = this.#state;
    const steps = this.#unsaved;
    if (steps.length === 0) return undefined;
    const { store, journal } = this.#tools;
    const changed = filesOf(graph, steps);
    const result = await store.write(this.#handle, changed);
    if (!result.ok) {
      if (result.problem.code === 'changed-outside') this.#isOutdated = true;
      else this.#attempted = Math.max(this.#attempted, steps.length);
      journal.saved(result.problem);
      return result.problem;
    }
    this.#files = withFiles(this.#files, changed);
    this.#unsaved = this.#unsaved.slice(steps.length);
    this.#attempted = 0;
    this.#failures = 0;
    journal.saved();
    this.#tools.send('session.saved', { sessionId: this.id, rev });
    return undefined;
  }

  /** Nothing is lost: the steps stay, and after a while there is another try by itself. */
  #failed(problem: StoreProblem): void {
    const error = publicError(problem);
    this.#tools.send('session.saveFailed', { sessionId: this.id, error });
    const pause = RETRY_AFTER_MS[Math.min(this.#failures, RETRY_AFTER_MS.length - 1)];
    this.#failures++;
    // A change that was made meanwhile still has its own try, which comes sooner.
    this.#saveSoon(pause ?? SAVE_AFTER_MS);
  }

  /** Whether everything is on the disk. */
  get isSaved(): boolean {
    return this.#unsaved.length === 0;
  }

  /** For "session.save": says that everything is there, also if it was before. */
  confirmSaved(): void {
    this.#tools.send('session.saved', { sessionId: this.id, rev: this.#state.rev });
  }

  // Changes from outside

  /** Looks whether somebody else has changed the files. Runs in the queue. */
  async checkForChanges(): Promise<void> {
    await this.#writing;
    const found = await this.#tools.store.checkForChanges(this.#handle);
    // If the disk does not answer now, the next write will say so.
    if (found.ok && !found.value) return;
    if (found.ok) this.#isOutdated = true;
    if (this.#isOutdated) await this.save();
  }

  async #reload(): Promise<StoreProblem | undefined> {
    const { store, journal } = this.#tools;
    const loaded = await store.reload(this.#handle);
    if (!loaded.ok) {
      journal.reloaded(0, loaded.problem);
      return loaded.problem;
    }
    const { files } = loaded.value;
    const { graph, steps, skipped } = carryOver(loaded.value.graph, this.#unsaved, this.#attempted);
    const back = readBack(graph, (each) => withFiles(files, filesOf(each, steps)));
    if (!back.ok) {
      journal.reloaded(0, back.problem);
      return back.problem;
    }
    this.#isOutdated = false;
    this.#files = files;
    this.#unsaved = steps;
    this.#attempted = 0;
    journal.reloaded(skipped.length);
    this.#replace('outside', back.graph, skipped);
    if (steps.length === 0) {
      this.#failures = 0;
      this.confirmSaved();
    }
    return undefined;
  }

  // Settings of this computer for the project

  readLocal(name: string): Promise<StoreResult<string | undefined>> {
    return this.#tools.store.readLocal(this.#handle, name);
  }

  writeLocal(name: string, text: string): Promise<StoreResult> {
    return this.#tools.store.writeLocal(this.#handle, name, text);
  }

  /** The project is free afterwards, whether everything was written or not. */
  async close(): Promise<void> {
    this.#isClosed = true;
    this.#stopTimer();
    await this.#writing;
    await this.#tools.store.close(this.#handle);
  }
}

/** What findings are about. */
interface Grounds {
  readonly graph: Graph;
  readonly fileStatus: FileStatus | undefined;
}

export interface OwnCalls {
  readonly late?: readonly InternalCall[] | undefined;
  readonly wanted?: CommandCall | undefined;
}

const isAboutArtifact = (change: Change): boolean =>
  change.kind === 'object' && (change.before ?? change.after)?.type === ARTIFACT;

/** The files in which these steps have changed something, as they are to be now. */
function filesOf(graph: Graph, steps: readonly ChangeSet[]): FilesToWrite {
  return filesToWrite(
    graph,
    steps.flatMap(({ changes }) => changes),
  );
}
