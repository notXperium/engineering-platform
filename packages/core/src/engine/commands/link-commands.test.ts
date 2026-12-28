import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { nodesOf } from '../positions.ts';
import { at, Bench, benchId, benchProject } from '../test-bench.ts';

function createBench(): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(benchProject(referenceSchema), ports);
}

/** Which of these still have a position in the graph view. */
function placed(bench: Bench, ...ids: readonly string[]): readonly string[] {
  const view = bench.graph.object(at.graphView);
  return view ? ids.filter((id) => id in nodesOf(view)) : [];
}

describe('link.create', () => {
  it('creates a link', () => {
    const bench = createBench();
    const { result, changeSet } = bench.run('link.create', {
      type: 'connects',
      source: at.plug,
      target: at.loose,
      props: { port: 'J9', role: '' },
      variants: [at.green],
    });
    expect(result).toEqual({ id: fixedId(1) });
    expect(bench.graph.link(fixedId(1))).toEqual({
      id: fixedId(1),
      type: 'connects',
      source: at.plug,
      target: at.loose,
      props: { port: 'J9' },
      variants: [at.green],
    });
    expect(changeSet?.label).toEqual({ key: 'command.link.create' });
  });

  it('takes the identifier that is given', () => {
    const bench = createBench();
    const input = { type: 'realizes', source: at.chip, target: at.measure, id: benchId(900) };
    expect(bench.run('link.create', input).result).toEqual({ id: benchId(900) });
  });

  it('allows a second link between the same objects for other variants', () => {
    const bench = createBench();
    const input = { type: 'relates-to', source: at.range, target: at.sensor };
    bench.run('link.create', { ...input, variants: [at.green] });
    expect(bench.graph.links('relates-to')).toHaveLength(2);
  });

  it('drops the position of an interface whose innermost box changes', () => {
    const bench = createBench();
    // Another end inside the device: the box of the bus stays, that of the plug does not.
    bench.run('link.create', { type: 'connects', source: at.bus, target: at.board });
    expect(placed(bench, at.bus, at.plug)).toEqual([at.bus, at.plug]);
    bench.run('link.create', { type: 'connects', source: at.plug, target: at.housing });
    expect(placed(bench, at.bus, at.plug)).toEqual([at.bus]);
  });

  it('drops the position of an element that gets a parent', () => {
    const bench = createBench();
    bench.run('link.create', { type: 'connects', source: at.plug, target: at.loose });
    bench.run('view.setNodes', { view: at.graphView, nodes: { [at.plug]: { x: 1, y: 1 } } });
    // With the loose part, the plug moves from the canvas into the device.
    bench.run('link.create', { type: 'contains', source: at.housing, target: at.loose });
    expect(placed(bench, at.loose, at.plug, at.bus, at.sensor)).toEqual([at.bus, at.sensor]);
  });

  it.each([
    ['unknown type', { type: 'likes' }, 'constraint', 'unknown-type', 'type'],
    ['no source', { source: undefined }, 'invalid-input', 'missing', 'source'],
    ['unknown source', { source: benchId(999) }, 'not-found', 'object', 'source'],
    ['unknown target', { target: benchId(999) }, 'not-found', 'object', 'target'],
    ['a link as target', { target: at.busAtChip }, 'not-found', 'object', 'target'],
    ['identifier in use', { id: at.chip }, 'constraint', 'id-taken', 'id'],
    ['unknown field', { review: {} }, 'invalid-input', 'unknown-field', 'review'],
    ['types that do not fit', { target: at.accuracy }, 'constraint', 'forbidden-ends', ''],
    ['itself', { type: 'depends-on', target: at.loose }, 'constraint', 'same-ends', ''],
    ['the root inside something', { target: at.device }, 'constraint', 'root-with-parent', ''],
    ['a second parent', { target: at.chip }, 'constraint', 'too-many-incoming', ''],
    [
      'the same link again',
      { type: 'connects', source: at.bus, target: at.chip },
      'constraint',
      'duplicate-link',
      '',
    ],
    [
      'the same link for one variant',
      { type: 'satisfies', source: at.sensor, target: at.accuracy, variants: [at.green] },
      'constraint',
      'duplicate-link',
      '',
    ],
    [
      'the same link the other way round',
      { type: 'relates-to', source: at.range, target: at.sensor },
      'constraint',
      'duplicate-link',
      '',
    ],
    [
      'a circle',
      { type: 'derives-from', source: at.accuracy, target: at.range },
      'constraint',
      'cycle',
      '',
    ],
    [
      'variant that is none',
      { target: at.measure, type: 'realizes', variants: [at.chip] },
      'constraint',
      'missing-object',
      'variants.0',
    ],
    [
      'value too long',
      { type: 'connects', source: at.bus, target: at.loose, props: { role: 'x'.repeat(31) } },
      'constraint',
      'too-long',
      'props.role',
    ],
  ])('is refused: %s', (_, changed, code, issue, path) => {
    const input = { type: 'contains', source: at.loose, target: at.measure, ...changed };
    const error = createBench().refusal('link.create', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
  });

  it('names the link and its type, not an object', () => {
    const input = { type: 'contains', source: at.loose, target: at.chip };
    expect(createBench().refusal('link.create', input).issues).toEqual([
      {
        path: '',
        code: 'too-many-incoming',
        message: {
          key: 'error.constraint.too-many-incoming',
          params: { link: fixedId(1), relation: 'contains' },
        },
      },
    ]);
  });
});

describe('link.update', () => {
  it('merges the patch', () => {
    const bench = createBench();
    const { changeSet } = bench.run('link.update', {
      id: at.busAtSensor,
      patch: { props: { port: null, role: 'host' }, variants: [at.blue] },
    });
    expect(bench.graph.link(at.busAtSensor)).toEqual({
      id: at.busAtSensor,
      type: 'connects',
      source: at.bus,
      target: at.sensor,
      props: { role: 'host' },
      variants: [at.blue],
    });
    expect(changeSet?.label).toEqual({ key: 'command.link.update' });
  });

  it.each([
    ['unknown link', { id: benchId(999), patch: {} }, 'not-found', 'link', 'id'],
    ['identifier of an object', { id: at.board, patch: {} }, 'not-found', 'link', 'id'],
    [
      'another end',
      { id: at.busAtChip, patch: { target: at.board } },
      'invalid-input',
      'unknown-field',
      'patch.target',
    ],
    [
      'value of another type',
      { id: at.busAtChip, patch: { props: { port: 5 } } },
      'constraint',
      'wrong-type',
      'props.port',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const error = createBench().refusal('link.update', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
  });

  it('is refused if its variants would overlap with those of the same link', () => {
    const bench = createBench();
    const second = { type: 'relates-to', source: at.sensor, target: at.range, id: benchId(900) };
    bench.run('link.create', { ...second, variants: [at.green] });
    const patch = { variants: [at.green, at.blue] };
    expect(bench.refusal('link.update', { id: benchId(900), patch })).toMatchObject({
      code: 'constraint',
      issues: [{ code: 'duplicate-link', message: { params: { link: benchId(900) } } }],
    });
    // Without variants, a link is meant for all of them.
    const cleared = bench.refusal('link.update', { id: benchId(900), patch: { variants: null } });
    expect(cleared.issues?.[0]?.code).toBe('duplicate-link');
  });
});

describe('link.delete', () => {
  it('deletes links', () => {
    const bench = createBench();
    const ids = [at.noteConcerns, at.rangeDerives, at.noteConcerns];
    const { changeSet } = bench.run('link.delete', { ids });
    expect(bench.graph.link(at.noteConcerns)).toBeUndefined();
    expect(bench.graph.link(at.rangeDerives)).toBeUndefined();
    expect(changeSet?.changes).toHaveLength(2);
    expect(changeSet?.label).toEqual({ key: 'command.link.delete', params: { count: 2 } });
  });

  it('drops positions that would count from another box', () => {
    const bench = createBench();
    // Without its end at the housing, the bus belongs to the board.
    bench.run('link.delete', { ids: [at.busAtHousing] });
    expect(placed(bench, at.bus, at.plug, at.housing)).toEqual([at.plug, at.housing]);
    // Taken out of the device, the board stays where it is with everything inside.
    bench.run('link.delete', { ids: [at.deviceHoldsBoard] });
    expect(placed(bench, at.board, at.sensor, at.plug)).toEqual([at.sensor, at.plug]);
  });

  it.each([
    ['unknown link', [at.busAtChip, benchId(999)], 'not-found', 'link'],
    ['identifier of an object', [at.board], 'not-found', 'link'],
    ['no list', at.busAtChip, 'invalid-input', 'wrong-type'],
  ])('is refused: %s', (_, ids, code, issue) => {
    const error = createBench().refusal('link.delete', { ids });
    expect(error).toMatchObject({ code, issues: [{ code: issue, path: 'ids' }] });
  });
});
