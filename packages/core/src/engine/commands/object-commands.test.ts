import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { nodesOf } from '../positions.ts';
import { at, Bench, benchId, benchProject } from '../test-bench.ts';

function createBench(): Bench {
  return new Bench(benchProject(referenceSchema), {
    clock: createFixedClock('2026-12-22T09:30:00Z'),
    ids: createFixedIds(),
  });
}

describe('object.create', () => {
  it('gives identifier, short name and first status, and raises the counter', () => {
    const bench = createBench();
    const { result, changeSet } = bench.run('object.create', {
      type: 'requirement',
      title: 'Runs 20 hours',
      props: { priority: 'must' },
      description: 'On one charge.',
    });
    expect(result).toEqual({ id: fixedId(1), key: 'REQ-003' });
    expect(bench.graph.object(fixedId(1))).toEqual({
      id: fixedId(1),
      type: 'requirement',
      key: 'REQ-003',
      title: 'Runs 20 hours',
      status: 'draft',
      props: { priority: 'must' },
      description: 'On one charge.',
    });
    expect(bench.graph.project.counters).toEqual({ EL: 6, FN: 1, IF: 2, REQ: 3 });
    expect(changeSet?.label).toEqual({
      key: 'command.object.create',
      params: { type: 'requirement' },
    });
  });

  it('gives no short name and no status to types without them', () => {
    const bench = createBench();
    expect(bench.run('object.create', { type: 'variant', title: 'Red' }).result).toEqual({
      id: fixedId(1),
    });
    expect(bench.graph.object(fixedId(1))).toEqual({
      id: fixedId(1),
      type: 'variant',
      title: 'Red',
    });
  });

  it.each([{}, { props: {} }, { props: { date: '' } }, { props: { date: null } }])(
    'sets the current time where the schema wants it: %j',
    (given) => {
      const bench = createBench();
      bench.run('object.create', { type: 'note', title: 'New', ...given });
      expect(bench.graph.object(fixedId(1))?.props).toEqual({ date: '2026-12-22T09:30:00Z' });
    },
  );

  it('keeps a time, a status, variants and an identifier that are given', () => {
    const bench = createBench();
    const id = benchId(900);
    bench.run('object.create', {
      type: 'note',
      title: 'Old',
      id,
      variants: [at.green],
      props: { date: '2020-01-01T00:00:00Z' },
    });
    expect(bench.graph.object(id)).toMatchObject({
      variants: [at.green],
      props: { date: '2020-01-01T00:00:00Z' },
    });
    bench.run('object.create', { type: 'requirement', title: 'Done', status: 'approved' });
    expect(bench.graph.object(fixedId(1))?.status).toBe('approved');
  });

  it.each([
    ['unknown type', { type: 'gadget', title: 'X' }, 'constraint', 'unknown-type', 'type'],
    ['no title', { type: 'element' }, 'invalid-input', 'missing', 'title'],
    ['empty title', { type: 'element', title: '' }, 'constraint', 'required', 'title'],
    ['title of two lines', { type: 'element', title: 'a\nb' }, 'constraint', 'wrong-form', 'title'],
    ['no type', { title: 'X' }, 'invalid-input', 'missing', 'type'],
    [
      'unknown field',
      { type: 'element', title: 'X', key: 'EL-9' },
      'invalid-input',
      'unknown-field',
      'key',
    ],
    [
      'identifier of another form',
      { type: 'element', title: 'X', id: 'x' },
      'invalid-input',
      'invalid-id',
      'id',
    ],
    [
      'identifier of an object',
      { type: 'element', title: 'X', id: at.board },
      'constraint',
      'id-taken',
      'id',
    ],
    [
      'identifier of a link',
      { type: 'element', title: 'X', id: at.busAtChip },
      'constraint',
      'id-taken',
      'id',
    ],
    [
      'identifier of the project',
      { type: 'element', title: 'X', id: at.project },
      'constraint',
      'id-taken',
      'id',
    ],
    [
      'unknown status',
      { type: 'requirement', title: 'X', status: 'open' },
      'constraint',
      'unknown-choice',
      'status',
    ],
    [
      'status without statuses',
      { type: 'element', title: 'X', status: 'draft' },
      'constraint',
      'not-allowed',
      'status',
    ],
    [
      'variant that is none',
      { type: 'element', title: 'X', variants: [at.board] },
      'constraint',
      'missing-object',
      'variants.0',
    ],
    [
      'value of another type',
      { type: 'element', title: 'X', props: { quantity: 'two' } },
      'constraint',
      'wrong-type',
      'props.quantity',
    ],
    [
      'value too small',
      { type: 'element', title: 'X', props: { quantity: 0 } },
      'constraint',
      'too-small',
      'props.quantity',
    ],
    [
      'value too long',
      { type: 'element', title: 'X', props: { label: 'x'.repeat(41) } },
      'constraint',
      'too-long',
      'props.label',
    ],
    [
      'reference to nothing',
      { type: 'view', title: 'X', props: { kind: 'graph', scope: benchId(999) } },
      'constraint',
      'missing-object',
      'props.scope',
    ],
    [
      'props that are a list',
      { type: 'element', title: 'X', props: [] },
      'invalid-input',
      'wrong-type',
      'props',
    ],
    [
      'a value that is no JSON',
      { type: 'element', title: 'X', props: { x: () => 1 } },
      'invalid-input',
      'not-json',
      'props.x',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const error = createBench().refusal('object.create', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
    expect(error.message).toEqual(error.issues?.[0]?.message);
  });

  it('tells the text what would have fitted', () => {
    const bench = createBench();
    const props = { label: 'x'.repeat(41), quantity: 0 };
    const { issues } = bench.refusal('object.create', { type: 'element', title: 'X', props });
    expect(issues?.map(({ message }) => message)).toEqual([
      {
        key: 'error.constraint.too-long',
        params: { field: 'props.label', expected: 'string', max: 40 },
      },
      {
        key: 'error.constraint.too-small',
        params: { field: 'props.quantity', expected: 'integer', min: 1 },
      },
    ]);
  });
});

describe('object.update', () => {
  it('merges the patch: null clears, objects are merged, lists replaced', () => {
    const bench = createBench();
    bench.run('object.update', {
      id: at.sensor,
      patch: {
        title: 'Fast sensor',
        description: null,
        props: {
          phase: null,
          label: 'Component',
          disciplines: ['software'],
          metrics: { mass: { value: 7, basis: null }, power: { unit: 'W', value: 1 } },
        },
      },
    });
    expect(bench.graph.object(at.sensor)).toEqual({
      id: at.sensor,
      type: 'element',
      key: 'EL-004',
      title: 'Fast sensor',
      props: {
        disciplines: ['software'],
        label: 'Component',
        metrics: { mass: { unit: 'g', value: 7 }, power: { unit: 'W', value: 1 } },
      },
    });
  });

  it('sets and clears variants and status', () => {
    const bench = createBench();
    bench.run('object.update', { id: at.chip, patch: { variants: [at.blue, at.green] } });
    expect(bench.graph.object(at.chip)?.variants).toEqual([at.green, at.blue]);
    bench.run('object.update', { id: at.chip, patch: { variants: null } });
    expect(bench.graph.object(at.chip)).not.toHaveProperty('variants');
    bench.run('object.update', { id: at.range, patch: { status: 'approved' } });
    expect(bench.graph.object(at.range)?.status).toBe('approved');
  });

  it('is no step if nothing changes', () => {
    const bench = createBench();
    bench.run('object.update', { id: at.board, patch: { title: 'Main board' } });
    bench.undo();
    const { state } = bench;
    const { changeSet } = bench.run('object.update', {
      id: at.board,
      patch: { title: 'Board', props: { quantity: 2, phase: null } },
    });
    expect(changeSet).toBeUndefined();
    // No revision, nothing to undo, and what was undone can still be redone.
    expect(bench.state).toBe(state);
    expect(bench.state.redoStack).toHaveLength(1);
  });

  it.each([
    [{ title: 'X' }, 'command.object.rename'],
    [{ status: 'approved' }, 'command.object.change-status'],
    [{ title: 'X', status: 'approved' }, 'command.object.update'],
    [{ description: 'X' }, 'command.object.update'],
  ])('is called after what it changes: %j', (patch, key) => {
    const { changeSet } = createBench().run('object.update', { id: at.range, patch });
    expect(changeSet?.label).toEqual({ key, params: { type: 'requirement' } });
  });

  it.each([
    ['unknown object', { id: benchId(999), patch: {} }, 'not-found', 'object', 'id'],
    ['identifier of a link', { id: at.busAtChip, patch: {} }, 'not-found', 'object', 'id'],
    ['no patch', { id: at.board }, 'invalid-input', 'missing', 'patch'],
    [
      'a field that is not to be changed',
      { id: at.board, patch: { key: 'EL-9' } },
      'invalid-input',
      'unknown-field',
      'patch.key',
    ],
    [
      'the type',
      { id: at.board, patch: { type: 'function' } },
      'invalid-input',
      'unknown-field',
      'patch.type',
    ],
    ['title cleared', { id: at.board, patch: { title: null } }, 'constraint', 'required', 'title'],
    [
      'status cleared',
      { id: at.range, patch: { status: null } },
      'constraint',
      'required',
      'status',
    ],
    [
      'required property cleared',
      { id: at.note, patch: { props: { date: null } } },
      'constraint',
      'required',
      'props.date',
    ],
    [
      'all properties cleared',
      { id: at.graphView, patch: { props: null } },
      'constraint',
      'required',
      'props.kind',
    ],
    [
      'value of another type',
      { id: at.board, patch: { props: { quantity: 1.5 } } },
      'constraint',
      'wrong-type',
      'props.quantity',
    ],
    [
      'wrong unit',
      { id: at.sensor, patch: { props: { metrics: { mass: { unit: 'W' } } } } },
      'constraint',
      'wrong-unit',
      'props.metrics.mass.unit',
    ],
    [
      'unknown phase',
      { id: at.sensor, patch: { props: { phase: 'later' } } },
      'constraint',
      'unknown-phase',
      'props.phase',
    ],
    [
      'position of nothing',
      { id: at.graphView, patch: { props: { nodes: { [benchId(999)]: { x: 1, y: 1 } } } } },
      'constraint',
      'missing-object-of-entry',
      `props.nodes.${benchId(999)}`,
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const error = createBench().refusal('object.update', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});

describe('object.delete', () => {
  it('takes along links, positions in all views and references in properties', () => {
    const bench = createBench();
    const secondView = benchId(900);
    bench.run('object.create', {
      id: secondView,
      type: 'view',
      title: 'Only the sensor',
      props: { kind: 'graph', scope: at.sensor, nodes: { [at.sensor]: { x: 1, y: 2 } } },
    });
    const { result, changeSet } = bench.run('object.delete', { ids: [at.sensor] });
    // contains, two connects, satisfies, concerns, relates-to
    expect(result).toEqual({ links: 6 });
    expect(bench.graph.object(at.sensor)).toBeUndefined();
    expect(bench.graph.linksOf(at.sensor)).toEqual([]);
    expect(bench.graph.object(secondView)?.props).toEqual({ kind: 'graph' });
    expect(JSON.stringify(bench.files())).not.toContain(at.sensor);
    expect(changeSet?.label).toEqual({
      key: 'command.object.delete',
      params: { type: 'element', count: 1 },
    });
    expect(changeSet?.changes.map((change) => change.kind === 'project' || change.id)).toEqual([
      at.sensor,
      at.graphView,
      secondView,
      at.boardHoldsSensor,
      at.busAtSensor,
      at.plugAtSensor,
      at.sensorSatisfies,
      at.noteConcerns,
      at.relatedInBlue,
    ]);
  });

  it('deletes several objects at once and names their type, if it is one', () => {
    const bench = createBench();
    const deleted = bench.run('object.delete', { ids: [at.range, at.accuracy, at.range] });
    // satisfies, derives-from (once), relates-to
    expect(deleted.result).toEqual({ links: 3 });
    expect(deleted.changeSet?.label.params).toEqual({ type: 'requirement', count: 2 });
    const { changeSet } = bench.run('object.delete', { ids: [at.note, at.measure] });
    expect(changeSet?.label.params).toEqual({ type: 'object', count: 2 });
  });

  it('drops the position of an interface that moves to another box by losing an end', () => {
    const bench = createBench();
    bench.run('object.delete', { ids: [at.housing] });
    const nodes = Object.keys(positions(bench));
    // The bus now ends at sensor and chip only: its box is the board, no longer the device.
    expect(nodes).not.toContain(at.bus);
    expect(nodes).toContain(at.plug);
  });

  it('deletes a variant once nothing is meant for it any more', () => {
    const bench = createBench();
    bench.run('object.update', { id: at.chip, patch: { variants: null } });
    bench.run('object.create', { type: 'note', title: 'On green', id: benchId(900) });
    bench.run('link.create', { type: 'concerns', source: benchId(900), target: at.green });
    // A note about the variant is no reason to keep it, its link goes along.
    expect(bench.run('object.delete', { ids: [at.green] }).result).toEqual({ links: 1 });
    expect(bench.graph.object(at.green)).toBeUndefined();
  });

  it('deletes a variant together with everything that is meant for it', () => {
    const bench = createBench();
    bench.run('object.delete', { ids: [at.green, at.chip] });
    expect(bench.graph.object(at.green)).toBeUndefined();
  });

  it('does nothing without objects', () => {
    const bench = createBench();
    expect(bench.run('object.delete', { ids: [] })).toEqual({ result: { links: 0 } });
  });

  it.each([
    ['unknown object', [at.note, benchId(999)], 'not-found', 'object', undefined],
    ['the root element', [at.device], 'constraint', 'root-element', at.device],
    [
      'an element with elements inside',
      [at.note, at.board],
      'constraint',
      'has-children',
      at.board,
    ],
    ['a variant an object is meant for', [at.green], 'constraint', 'variant-in-use', at.green],
    ['a variant a link is meant for', [at.blue], 'constraint', 'variant-in-use', at.blue],
    ['no identifier', ['x'], 'invalid-input', 'invalid-id', undefined],
  ])('is refused: %s', (_, ids, code, issue, objectId) => {
    const error = createBench().refusal('object.delete', { ids });
    expect(error).toMatchObject({ code, issues: [{ code: issue }] });
    expect(error.issues?.[0]?.objectId).toBe(objectId);
  });
});

function positions(bench: Bench): object {
  return nodesOf(bench.graph.object(at.graphView) ?? { id: '', type: '' });
}
