// A project that is open: its model, what can be undone, and the way of every
// change to the disk (06-speicher.md, sections 3 and 5).

import {
  createModelState,
  redo,
  undo,
  type ChangeSet,
  type CommandCall,
  type Engine,
  type ModelState,
  type Refusal,
  type StepResult,
} from '@platform/core/engine';
import {
  dataFileName,
  dataFilePath,
  evaluateRules,
  LINKS_FILE,
  PROJECT_FILE,
  ROOT_TYPE,
  schemaIndex,
  writeDataFile,
  writeProjectFile,
  type Finding,
  type Graph,
  type ProjectFiles,
  type RuleDef,
} from '@platform/core/model';
import type {
  ChangedFiles,
  OpenedProject,
  ProjectStore,
  StoreProblem,
  StoreResult,
} from '@platform/core/ports';
import type { Snapshot } from '@platform/protocol';
import type { Journal } from './journal.ts';
import { changedEvent, snapshotOf, type SendEvent } from './messages.ts';
import { publicError } from './problems.ts';
import type { Queue } from './queue.ts';
import { readBack } from './reading-back.ts';
import type { Timer } from './surroundings.ts';
import { carryOver } from './unsaved-steps.ts';

/** At the latest this long after a change it is written (06-speicher.md, section 3). */
export const SAVE_AFTER_MS = 250;
/** How long to wait before the next try, after one, two, three ... failures in a row. */
export const RETRY_AFTER_MS = [1_000, 2_000, 5_000, 10_000, 30_000] as const;
/** Somebody who changes the files all the time must not keep the service busy for ever. */
const MAX_RELOADS = 5;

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
  #cancelTimer: (() => void) | undefined;
  #failures = 0;
  #isClosed = false;
  /** What the user interface was told last about the findings, and for which model. */
  #findings: { readonly graph: Graph; readonly list: readonly Finding[] } | undefined;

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
    if (done.changeSet) this.#advance(done.state, done.changeSet);
    return { ok: true, result: done.result };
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
    if (done.ok) this.#advance(done.state, done.changeSet);
    return done;
  }

  /** Puts the new state in place and tells everybody, before the call is answered. */
  #advance(state: ModelState, changeSet: ChangeSet): void {
    const unsaved = [...this.#unsaved, changeSet];
    const back = readBack(state.graph, (graph) => this.#filesWith(graph, unsaved));
    this.#state = state;
    this.#unsaved = unsaved;
    this.#tools.send('session.changed', changedEvent(this.id, state, changeSet));
    // Only the numbers of damaged lines differ, or a line counts again (reading-back.ts).
    if (back && !back.isOther) this.#state = { ...state, graph: back.graph };
    if (back?.isOther) this.#replace(back.graph);
    this.#saveSoon(SAVE_AFTER_MS);
  }

  /** The files as they are once these steps are written. */
  #filesWith(graph: Graph, steps: readonly ChangeSet[]): ProjectFiles {
    return withChanges(this.#files, changedFiles(graph, steps));
  }

  /** Another model than the one that the last change gave. Nothing can be undone after it. */
  #replace(graph: Graph, skipped: readonly { readonly label: ChangeSet['label'] }[] = []): void {
    this.#state = createModelState(graph, this.#state.rev + 1);
    this.#tools.send('session.reloaded', {
      sessionId: this.id,
      snapshot: this.snapshot(),
      ...(skipped.length > 0 && { skipped }),
    });
  }

  findings(): readonly Finding[] {
    const { graph } = this.#state;
    if (this.#findings?.graph !== graph) {
      this.#findings = { graph, list: evaluateRules(graph, this.#tools.rules) };
    }
    return this.#findings.list;
  }

  /**
   * Tells everybody if the findings are not what they were. In a large project
   * the rules take longer than a command, so this comes after the answer.
   */
  reviewFindings(): void {
    const before = this.#findings;
    if (this.#isClosed || before?.graph === this.#state.graph) return;
    const now = this.findings();
    if (before && JSON.stringify(before.list) !== JSON.stringify(now)) {
      this.#tools.send('session.findingsChanged', { sessionId: this.id });
    }
  }

  // The way to the disk

  #saveSoon(milliseconds: number): void {
    if (this.#isClosed || this.#cancelTimer) return;
    this.#cancelTimer = this.#tools.timer.after(milliseconds, () => {
      this.#cancelTimer = undefined;
      this.#saveInBackground().catch((cause: unknown) => {
        this.#tools.journal.crash('save', cause);
      });
    });
  }

  #stopTimer(): void {
    this.#cancelTimer?.();
    this.#cancelTimer = undefined;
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
      if (!this.#isClosed) await this.save();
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
    const changed = changedFiles(graph, steps);
    const result = await store.write(this.#handle, changed);
    if (!result.ok) {
      if (result.problem.code === 'changed-outside') this.#isOutdated = true;
      else this.#attempted = Math.max(this.#attempted, steps.length);
      journal.saved(result.problem);
      return result.problem;
    }
    this.#files = withChanges(this.#files, changed);
    this.#unsaved = this.#unsaved.slice(steps.length);
    this.#attempted = 0;
    this.#failures = 0;
    journal.saved();
    this.#tools.send('session.saved', { sessionId: this.id, rev });
    return undefined;
  }

  /** Nothing is lost: the steps stay, and after a while there is another try. */
  #failed(problem: StoreProblem): void {
    const error = publicError(problem);
    this.#tools.send('session.saveFailed', { sessionId: this.id, error });
    const pause = RETRY_AFTER_MS[Math.min(this.#failures, RETRY_AFTER_MS.length - 1)];
    this.#failures++;
    this.#stopTimer();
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
    this.#isOutdated = false;
    this.#files = loaded.value.files;
    const { graph, steps, skipped } = carryOver(loaded.value.graph, this.#unsaved, this.#attempted);
    this.#unsaved = steps;
    this.#attempted = 0;
    journal.reloaded(skipped.length);
    const back = readBack(graph, (each) => this.#filesWith(each, steps));
    this.#replace(back?.graph ?? graph, skipped);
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

/** The files in which these steps have changed something, as they are to be now. */
function changedFiles(graph: Graph, steps: readonly ChangeSet[]): ChangedFiles {
  if (steps.length === 0) return {};
  const { types } = schemaIndex(graph.schema);
  const fileOf = (type: string | undefined): string[] => {
    const file = type === undefined ? undefined : types.get(type)?.file;
    return file === undefined ? [] : [dataFilePath(file)];
  };
  const names = steps.flatMap(({ changes }) =>
    changes.flatMap((change) => {
      if (change.kind === 'project') return [PROJECT_FILE];
      if (change.kind === 'link') return [dataFilePath(LINKS_FILE)];
      return [change.before, change.after].flatMap((object) => fileOf(object?.type));
    }),
  );
  // The replacement of the root element is written with whatever comes first. The store skips
  // what is there already.
  if (graph.notes.rootReplaced) names.push(PROJECT_FILE, ...fileOf(ROOT_TYPE));
  return Object.fromEntries(
    [...new Set(names)].map((name) => {
      const dataFile = dataFileName(name);
      return [
        name,
        dataFile === undefined ? writeProjectFile(graph) : writeDataFile(graph, dataFile),
      ];
    }),
  );
}

function withChanges(files: ProjectFiles, changed: ChangedFiles): ProjectFiles {
  const all = Object.entries({ ...files, ...changed });
  return Object.fromEntries(
    all.flatMap(([name, text]) => (text === undefined ? [] : [[name, text] as const])),
  );
}
