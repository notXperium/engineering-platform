// A bench on which the commands of modules run one after the other, each
// tried with undo and redo.

import {
  createEngine,
  createModelState,
  redo,
  undo,
  type ChangeSet,
  type CommandDef,
  type CommandError,
  type KnownModule,
  type ModelState,
  type StepResult,
} from '@platform/core/engine';
import {
  readProject,
  writeProject,
  type Graph,
  type ModelObject,
  type ProjectFiles,
  type TextRef,
} from '@platform/core/model';
import { referenceSchema } from './comparison-schema.ts';
import { createFixedClock, createFixedIds } from './fixed-ports.ts';
import { textRefs } from './text-refs.ts';

export interface CommandBenchOptions {
  readonly graph: Graph;
  readonly commands: readonly CommandDef[];
  readonly modules?: readonly KnownModule[];
  /** What the clock shows. */
  readonly time?: string;
}

/** What the files hold, read with the reference schema. */
export function openProject(files: ProjectFiles): Graph {
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

/** The bench stands for the service, which may run internal commands as well. */
const allowed = { internal: true };

const knownTexts = new Set(textRefs.map(({ key }) => key));

/** Every reference a command gives has to lead to a text. */
function expectText({ key }: TextRef): void {
  if (!knownTexts.has(key)) throw new Error(`${key} is missing in text-refs.ts.`);
}

export class CommandBench {
  readonly #engine: ReturnType<typeof createEngine>;
  #state: ModelState;

  constructor({ graph, commands, modules = [], time }: CommandBenchOptions) {
    const clock = createFixedClock(time);
    this.#engine = createEngine({ commands, modules, clock, ids: createFixedIds() });
    this.#state = createModelState(graph);
  }

  get graph(): Graph {
    return this.#state.graph;
  }

  /** The object with this short name, or with this title if it has none. */
  find(name: string): ModelObject {
    const [found, ...others] = this.graph
      .objects()
      .filter(({ key, title }) => (key ?? title) === name);
    if (!found || others.length > 0) throw new Error(`Not exactly one object is called ${name}.`);
    return found;
  }

  /**
   * Runs a command that must succeed and change something. Undo then has to
   * give the bytes from before, except for the counters of the short names,
   * and redo those from after.
   */
  run(name: string, input: unknown): { readonly result: unknown; readonly changeSet: ChangeSet } {
    const before = withoutCounters(this.graph);
    const done = this.#engine.execute(this.#state, { name, input }, 'user', allowed);
    if (!done.ok) throw new Error(`${name}: ${JSON.stringify(done.error)}`, { cause: done.cause });
    if (!done.changeSet) throw new Error(`${name} changed nothing.`);
    expectText(done.changeSet.label);
    const after = writeProject(done.state.graph);
    const undone = successOf(undo(done.state));
    expectSame(withoutCounters(undone.graph), before, `${name}, then undo`);
    const redone = successOf(redo(undone));
    expectSame(writeProject(redone.graph), after, `${name}, then undo and redo`);
    this.#state = redone;
    return { result: done.result, changeSet: done.changeSet };
  }

  /**
   * Enters late what has changed outside, as the service does it: no step to
   * undo, but the steps that are there take it in.
   */
  enter(name: string, input: unknown): ChangeSet {
    const { undoStack, redoStack } = this.#state;
    const done = this.#engine.execute(this.#state, { name, input }, 'external', allowed);
    if (!done.ok) throw new Error(`${name}: ${JSON.stringify(done.error)}`, { cause: done.cause });
    if (!done.changeSet) throw new Error(`${name} changed nothing.`);
    expectText(done.changeSet.label);
    const isSame =
      done.state.undoStack.length === undoStack.length &&
      done.state.redoStack.length === redoStack.length;
    if (!isSame) throw new Error(`${name} became a step.`);
    this.#state = done.state;
    return done.changeSet;
  }

  undo(): void {
    this.#state = successOf(undo(this.#state));
  }

  redo(): void {
    this.#state = successOf(redo(this.#state));
  }

  /** Runs a command that must be refused, and says why it was. */
  refusal(name: string, input: unknown): CommandError {
    const done = this.#engine.execute(this.#state, { name, input }, 'user', allowed);
    if (done.ok) throw new Error(`${name} was not refused.`);
    if (done.cause) throw new Error(`${name} failed.`, { cause: done.cause });
    for (const { message } of [done.error, ...(done.error.issues ?? [])]) expectText(message);
    return done.error;
  }

  /** Runs a command that has nothing to do. */
  runWithoutEffect(name: string, input: unknown): void {
    const done = this.#engine.execute(this.#state, { name, input }, 'user', allowed);
    if (!done.ok) throw new Error(`${name}: ${JSON.stringify(done.error)}`, { cause: done.cause });
    if (done.changeSet) throw new Error(`${name} changed something.`);
  }
}

function successOf(step: StepResult): ModelState {
  if (!step.ok) throw new Error(JSON.stringify(step.error));
  return step.state;
}

function withoutCounters(graph: Graph): ProjectFiles {
  return writeProject(graph.with({ project: { ...graph.project, counters: {} } }));
}

function expectSame(actual: ProjectFiles, expected: ProjectFiles, what: string): void {
  const names = new Set([...Object.keys(actual), ...Object.keys(expected)]);
  const wrong = [...names].filter((name) => actual[name] !== expected[name]);
  if (wrong.length > 0) throw new Error(`${what}: other bytes in ${wrong.join(', ')}.`);
}
