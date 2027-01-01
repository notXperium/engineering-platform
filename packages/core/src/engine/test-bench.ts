// Help for the tests of the engine, used by nothing else: a small project with
// one of everything, and a bench on which commands run one after the other.

import {
  createGraph,
  FORMAT_VERSION,
  writeProject,
  type Graph,
  type Id,
  type ModelObject,
  type ProjectFiles,
  type Schema,
} from '../model/index.ts';
import type { ChangeSet } from './change-set.ts';
import type { CommandError } from './command-error.ts';
import type { CommandDef, KnownModule } from './command.ts';
import { kernelCommands } from './commands/index.ts';
import { createEngine, type CommandOrigin, type Engine } from './engine.ts';
import { createModelState, redo, undo, type ModelState, type StepResult } from './model-state.ts';
import type { EnginePorts } from './transaction.ts';

/** The identifier with this number, in a series of its own. */
export function benchId(number: number): Id {
  return `01MC${String(number).padStart(22, '0')}`;
}

/** Everything in the project of the bench, by name. */
export const at = {
  project: benchId(0),
  green: benchId(1),
  blue: benchId(2),
  /** The root. It holds board and housing. */
  device: benchId(10),
  /** Holds sensor and chip. Has two fields the schema does not know. */
  board: benchId(11),
  housing: benchId(12),
  sensor: benchId(13),
  /** Only in green. */
  chip: benchId(14),
  /** Not placed in the structure. */
  loose: benchId(15),
  measure: benchId(20),
  /** Ends at sensor, chip and housing, so its box is the device. */
  bus: benchId(25),
  /** Ends at sensor and chip, so its box is the board. */
  plug: benchId(26),
  accuracy: benchId(30),
  range: benchId(31),
  /** About the sensor. */
  note: benchId(40),
  /** Shows the board, with positions for all elements and interfaces. */
  graphView: benchId(50),
  tableView: benchId(51),
  deviceHoldsBoard: benchId(60),
  deviceHoldsHousing: benchId(61),
  boardHoldsSensor: benchId(62),
  boardHoldsChip: benchId(63),
  busAtSensor: benchId(64),
  busAtChip: benchId(65),
  busAtHousing: benchId(66),
  plugAtSensor: benchId(67),
  plugAtChip: benchId(68),
  sensorSatisfies: benchId(69),
  rangeDerives: benchId(70),
  noteConcerns: benchId(71),
  /** Between the sensor and the range, only in blue. */
  relatedInBlue: benchId(72),
} as const;

export function benchProject(schema: Schema): Graph {
  const element = (id: Id, number: number, title: string, more: Partial<ModelObject> = {}) => ({
    id,
    type: 'element',
    key: `EL-00${number}`,
    title,
    ...more,
  });
  const link = (id: Id, type: string, source: Id, target: Id) => ({ id, type, source, target });
  return createGraph({
    schema,
    project: {
      formatVersion: FORMAT_VERSION,
      id: at.project,
      title: 'Bench',
      root: at.device,
      phases: [
        { id: 'concept', title: 'Concept' },
        { id: 'release', title: 'Release' },
      ],
      modules: { hidden: ['requirements'] },
      counters: { EL: 6, FN: 1, IF: 2, REQ: 2 },
    },
    objects: [
      { id: at.green, type: 'variant', title: 'Green' },
      { id: at.blue, type: 'variant', title: 'Blue' },
      element(at.device, 1, 'Device'),
      element(at.board, 2, 'Board', {
        props: { label: 'Assembly', quantity: 2, legacy: { a: 1, b: [2] } },
        legacyNote: 'Unknown to the schema, like "legacy".',
      }),
      element(at.housing, 3, 'Housing'),
      element(at.sensor, 4, 'Sensor', {
        description: 'Measures.\nTwice a second.',
        props: {
          disciplines: ['electronics'],
          metrics: { mass: { unit: 'g', value: 5, basis: 'total' } },
          phase: 'concept',
        },
      }),
      element(at.chip, 5, 'Chip', { variants: [at.green] }),
      element(at.loose, 6, 'Loose part'),
      { id: at.measure, type: 'function', key: 'FN-001', title: 'Measure' },
      { id: at.bus, type: 'interface', key: 'IF-001', title: 'Bus', props: { kind: 'data' } },
      { id: at.plug, type: 'interface', key: 'IF-002', title: 'Plug' },
      {
        id: at.accuracy,
        type: 'requirement',
        key: 'REQ-001',
        title: 'Accuracy',
        status: 'approved',
      },
      { id: at.range, type: 'requirement', key: 'REQ-002', title: 'Range', status: 'draft' },
      { id: at.note, type: 'note', title: 'Note', props: { date: '2026-12-21T08:00:00Z' } },
      {
        id: at.graphView,
        type: 'view',
        title: 'System graph',
        props: {
          kind: 'graph',
          scope: at.board,
          nodes: {
            [at.device]: { x: 0, y: 0, w: 900, h: 600 },
            [at.board]: { x: 10, y: 20, collapsed: true },
            [at.housing]: { x: 400, y: 20 },
            [at.sensor]: { x: 30, y: 40 },
            [at.chip]: { x: 200, y: 40 },
            [at.loose]: { x: 1000, y: 0 },
            [at.bus]: { x: 350, y: 200 },
            [at.plug]: { x: 150, y: 90 },
          },
        },
      },
      {
        id: at.tableView,
        type: 'view',
        title: 'Elements',
        props: { kind: 'table', target: 'element', columns: [{ field: 'title', width: 300 }] },
      },
    ],
    links: [
      link(at.deviceHoldsBoard, 'contains', at.device, at.board),
      link(at.deviceHoldsHousing, 'contains', at.device, at.housing),
      link(at.boardHoldsSensor, 'contains', at.board, at.sensor),
      link(at.boardHoldsChip, 'contains', at.board, at.chip),
      { ...link(at.busAtSensor, 'connects', at.bus, at.sensor), props: { port: 'J1' } },
      link(at.busAtChip, 'connects', at.bus, at.chip),
      link(at.busAtHousing, 'connects', at.bus, at.housing),
      link(at.plugAtSensor, 'connects', at.plug, at.sensor),
      link(at.plugAtChip, 'connects', at.plug, at.chip),
      link(at.sensorSatisfies, 'satisfies', at.sensor, at.accuracy),
      link(at.rangeDerives, 'derives-from', at.range, at.accuracy),
      link(at.noteConcerns, 'concerns', at.note, at.sensor),
      { ...link(at.relatedInBlue, 'relates-to', at.sensor, at.range), variants: [at.blue] },
    ],
  });
}

/** The modules of an application that has more of them than this stage. */
export const benchModules: readonly KnownModule[] = [
  { id: 'kernel' },
  { id: 'architecture' },
  { id: 'requirements', hideable: true },
  { id: 'planning', hideable: true },
  { id: 'ee' },
  { id: 'firmware' },
];

export interface BenchRun {
  readonly result: unknown;
  readonly changeSet: ChangeSet | undefined;
}

/** Keeps the current state, like the service will. What must work throws if it does not. */
export class Bench {
  readonly engine: Engine;
  state: ModelState;

  constructor(graph: Graph, ports: EnginePorts, commands: readonly CommandDef[] = []) {
    this.engine = createEngine({
      commands: [...kernelCommands, ...commands],
      modules: benchModules,
      ...ports,
    });
    this.state = createModelState(graph);
  }

  get graph(): Graph {
    return this.state.graph;
  }

  run(name: string, input: unknown, origin?: CommandOrigin): BenchRun {
    const done = this.engine.execute(this.state, { name, input }, origin);
    if (!done.ok) throw new Error(`${name}: ${JSON.stringify(done.error)}`, { cause: done.cause });
    this.state = done.state;
    return { result: done.result, changeSet: done.changeSet };
  }

  /** Runs it like the service does for a call that it made up itself: internal commands as well. */
  runInternal(name: string, input: unknown, origin?: CommandOrigin): BenchRun {
    const done = this.engine.execute(this.state, { name, input }, origin, { internal: true });
    if (!done.ok) throw new Error(`${name}: ${JSON.stringify(done.error)}`, { cause: done.cause });
    this.state = done.state;
    return { result: done.result, changeSet: done.changeSet };
  }

  /** Runs a command that must be refused, and says why it was. */
  refusal(name: string, input: unknown): CommandError {
    const before = JSON.stringify(writeProject(this.graph));
    const done = this.engine.execute(this.state, { name, input });
    if (done.ok) throw new Error(`${name} was not refused`);
    if (done.cause) throw new Error(`${name} failed`, { cause: done.cause });
    if (JSON.stringify(writeProject(this.graph)) !== before) throw new Error('The model changed.');
    return done.error;
  }

  undo(): ChangeSet {
    return this.#step(undo(this.state));
  }

  redo(): ChangeSet {
    return this.#step(redo(this.state));
  }

  #step(done: StepResult): ChangeSet {
    if (!done.ok) throw new Error(JSON.stringify(done.error));
    this.state = done.state;
    return done.changeSet;
  }

  /** The bytes of all files, as the model is now. */
  files(): ProjectFiles {
    return writeProject(this.graph);
  }

  /** The same, but with the counters of the short names left out: they never go back. */
  filesWithoutCounters(): ProjectFiles {
    return filesWithoutCounters(this.graph);
  }
}

export function filesWithoutCounters(graph: Graph): ProjectFiles {
  return writeProject(graph.with({ project: { ...graph.project, counters: {} } }));
}
