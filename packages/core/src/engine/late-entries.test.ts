// What the service enters late is worked into the steps to undo and redo
// (02-befehle.md, section 6). The same with the commands for files and any
// order of steps: packages/modules/resources/src/engine/late-entries.test.ts.

import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { propsOf, z, type JsonObject, type JsonValue } from '../model/index.ts';
import { idInput, propsInput } from './command-input.ts';
import { defineCommand } from './command.ts';
import { redo, undo } from './model-state.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Writes down what something looks like by now. */
const enter = defineCommand({
  name: 'probe.enter',
  module: 'probe',
  internal: true,
  input: z.strictObject({
    id: idInput,
    title: z.string().optional(),
    description: z.string().nullable().optional(),
    props: propsInput.optional(),
  }),
  run(tx, { id, ...patch }) {
    if (tx.graph.link(id)) tx.patchLink(id, { props: patch.props });
    else tx.patchObject(id, patch);
  },
  label: () => ({ key: 'command.probe.enter' }),
});

const enterProject = defineCommand({
  name: 'probe.enterProject',
  module: 'probe',
  internal: true,
  input: z.strictObject({ title: z.string() }),
  run(tx, patch) {
    tx.patchProject(patch);
  },
  label: () => ({ key: 'command.probe.enter' }),
});

const createBench = (): Bench =>
  new Bench(benchProject(referenceSchema), { clock: createFixedClock(), ids: createFixedIds() }, [
    enter,
    enterProject,
  ]);

const update = (bench: Bench, id: string, patch: JsonObject): void => {
  bench.run('object.update', { id, patch });
};
const late = (bench: Bench, input: JsonObject) =>
  bench.runInternal('probe.enter', input, 'external');

describe('an entry of the service', () => {
  it('names its command, is no step and leaves redo alone', () => {
    const bench = createBench();
    update(bench, at.sensor, { title: 'A' });
    update(bench, at.sensor, { title: 'B' });
    bench.undo();
    const input = { id: at.sensor, description: 'Late' };
    const { changeSet } = late(bench, input);
    expect(changeSet).toMatchObject({
      rev: 4,
      origin: 'external',
      command: { name: 'probe.enter', input },
    });
    expect(bench.state.undoStack).toHaveLength(1);
    expect(bench.state.redoStack).toHaveLength(1);
    bench.redo();
    bench.undo();
    bench.undo();
    expect(bench.graph.object(at.sensor)).toMatchObject({ title: 'Sensor', description: 'Late' });
  });

  it('is taken in where a foreign change at the same field makes undo refuse', () => {
    const outcomes = (['probe.enter', 'object.update'] as const).map((name) => {
      const bench = createBench();
      update(bench, at.sensor, { title: 'Mine' });
      const input =
        name === 'probe.enter'
          ? { id: at.sensor, title: 'Theirs' }
          : { id: at.sensor, patch: { title: 'Theirs' } };
      const { changeSet } = bench.runInternal(name, input, 'external');
      const undone = undo(bench.state);
      return [
        'command' in (changeSet ?? {}),
        undone.ok ? undone.state.graph.object(at.sensor)?.title : undone.error.code,
      ];
    });
    expect(outcomes).toEqual([
      [true, 'Sensor'],
      [false, 'conflict'],
    ]);
  });

  it('comes back with the object that undo has taken out', () => {
    const bench = createBench();
    const id = benchId(900);
    bench.run('object.create', { type: 'element', title: 'New', id });
    late(bench, { id, title: 'Renamed', props: { label: 'Late', quantity: 2 } });
    bench.undo();
    expect(bench.graph.object(id)).toBeUndefined();
    bench.redo();
    expect(bench.graph.object(id)).toMatchObject({
      title: 'Renamed',
      props: { label: 'Late', quantity: 2 },
    });
  });

  it('comes back with an object that was deleted after it, and redo deletes it again', () => {
    const bench = createBench();
    bench.run('object.delete', { ids: [at.loose] });
    bench.undo();
    late(bench, { id: at.loose, title: 'Late' });
    bench.redo();
    expect(bench.graph.object(at.loose)).toBeUndefined();
    bench.undo();
    expect(bench.graph.object(at.loose)?.title).toBe('Late');
  });

  it('follows a value through all steps that hold it, and leaves others alone', () => {
    const bench = createBench();
    for (const title of ['A', 'B', 'C']) update(bench, at.sensor, { title });
    bench.undo();
    late(bench, { id: at.sensor, title: 'Late' });
    const titles = [bench.graph.object(at.sensor)?.title];
    for (const step of ['redo', 'undo', 'undo', 'undo'] as const) {
      bench[step]();
      titles.push(bench.graph.object(at.sensor)?.title);
    }
    expect(titles).toEqual(['Late', 'C', 'Late', 'A', 'Sensor']);
  });

  it('reaches single keys of properties, and removes what it removed', () => {
    const bench = createBench();
    const metrics = { mass: { unit: 'g', value: 7 }, power: { unit: 'W', value: 1 } };
    update(bench, at.sensor, { props: { metrics, label: 'Mine' } });
    const power: JsonValue = { unit: 'mW', value: 3 };
    late(bench, { id: at.sensor, description: null, props: { phase: null, metrics: { power } } });
    bench.undo();
    const sensor = bench.graph.object(at.sensor);
    expect(sensor).not.toHaveProperty('description');
    expect(propsOf(sensor ?? { id: '', type: '' })).toEqual({
      disciplines: ['electronics'],
      metrics: { mass: { basis: 'total', unit: 'g', value: 5 } },
    });
    bench.redo();
    expect(bench.graph.object(at.sensor)?.props).toMatchObject({
      label: 'Mine',
      metrics: { mass: { value: 7 }, power },
    });
  });

  it('works for links and for the project, whose counters stay as they are', () => {
    const bench = createBench();
    bench.run('link.update', { id: at.busAtSensor, patch: { props: { port: 'J2' } } });
    late(bench, { id: at.busAtSensor, props: { port: 'J3', role: 'host' } });
    bench.undo();
    expect(bench.graph.link(at.busAtSensor)?.props).toEqual({ port: 'J1', role: 'host' });

    bench.run('project.update', { title: 'Mine', description: 'Mine' });
    bench.run('object.create', { type: 'element', title: 'New' });
    bench.runInternal('probe.enterProject', { title: 'Late' }, 'external');
    bench.undo();
    bench.undo();
    expect(bench.graph.project).toMatchObject({ title: 'Bench', counters: { EL: 7 } });
    expect(bench.graph.project).not.toHaveProperty('description');
    bench.redo();
    expect(bench.graph.project).toMatchObject({ title: 'Late', description: 'Mine' });
  });

  it('changes no step that is not about it, and no state that somebody holds', () => {
    const bench = createBench();
    update(bench, at.board, { title: 'Other' });
    update(bench, at.sensor, { title: 'Mine' });
    const { state } = bench;
    const held = JSON.stringify(state.undoStack);
    late(bench, { id: at.sensor, title: 'Late' });
    const [first, second] = bench.state.undoStack;
    expect(first).toBe(state.undoStack[0]);
    expect(second).not.toBe(state.undoStack[1]);
    expect(JSON.stringify(state.undoStack)).toBe(held);
    for (const kept of [bench.state.undoStack, second, second?.changes, second?.changes[0]]) {
      expect(Object.isFrozen(kept)).toBe(true);
    }
    // One that reaches no step leaves the stacks as they are.
    const { undoStack, redoStack } = bench.state;
    late(bench, { id: at.housing, title: 'Late' });
    expect(bench.state.undoStack).toBe(undoStack);
    expect(bench.state.redoStack).toBe(redoStack);
  });

  it('can be several in a batch, but one public command makes it a foreign change', () => {
    const entry = { name: 'probe.enter', input: { id: at.sensor, title: 'Late' } };
    const other = { name: 'probe.enter', input: { id: at.chip, title: 'Late' } };
    const foreign = { name: 'object.update', input: { id: at.chip, patch: { title: 'Late' } } };
    const outcomes = [
      [entry, other],
      [entry, foreign],
    ].map((commands) => {
      const bench = createBench();
      update(bench, at.sensor, { title: 'Mine' });
      bench.undo();
      bench.redo();
      const { changeSet } = bench.runInternal('batch', { commands }, 'external');
      return [changeSet?.command?.name, undo(bench.state).ok, redo(bench.state).ok];
    });
    expect(outcomes).toEqual([
      ['batch', true, false],
      [undefined, false, false],
    ]);
  });
});
