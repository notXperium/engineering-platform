import { isId, readProject, type ModelObject } from '@platform/core/model';
import { fixedId, loadSampleProject, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fieldAt, fieldsOf, type FieldKind } from '../fields/field.ts';
import { tokens } from '../tokens/values.ts';
import { nextSort } from './table-head.tsx';
import { roomFor } from './view-bar.tsx';
import { configOf, firstViewId, fixedColumns, propsFor, viewsOf, widthOf } from './view-config.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error(read.problem.code);
const { graph } = read;
const view = (props: ModelObject['props']): ModelObject => ({
  id: fixedId(1),
  type: 'view',
  title: 'View',
  ...(props !== undefined && { props }),
});

describe('the identifier of the first view', () => {
  it('is valid, the same every time, and another one for each type and project', () => {
    const { id } = graph.project;
    const types = ['element', 'function', 'interface', 'requirement', 'note'];
    const ids = [id, fixedId(7)].flatMap((project) =>
      types.map((type) => firstViewId(project, type)),
    );
    expect(ids.every(isId)).toBe(true);
    expect(firstViewId(id, 'element')).toBe(ids[0]);
    // The part behind the time is what keeps them apart.
    expect(new Set(ids.map((one) => one.slice(10))).size).toBe(ids.length);
    expect(new Set(firstViewId(id, 'note').slice(10)).size).toBeGreaterThan(5);
  });
});

describe('a saved view', () => {
  it('is found by the type it shows', () => {
    expect(viewsOf(graph, 'requirement').map(({ title }) => title)).toEqual([
      'Requirements by priority',
    ]);
    expect(viewsOf(graph, 'element')).toEqual([]);
  });

  it('is read as it stands there, and written back the same way', () => {
    const [saved] = viewsOf(graph, 'requirement');
    const config = configOf(saved ?? view(undefined), fixedColumns(graph, 'requirement'));
    expect(config).toMatchObject({ group: 'props.priority' });
    const { kind, target, ...rest } = (saved?.props ?? {}) as Record<string, unknown>;
    expect([kind, target]).toEqual(['table', 'requirement']);
    expect(propsFor(config)).toEqual(rest);
  });

  it('never fails, whatever stands in it, and always names the object', async () => {
    const fixed = fixedColumns(graph, 'element');
    const odd = fc.object({
      key: fc.constantFrom('columns', 'sort', 'filter', 'group', 'field', 'width', 'op', 'x'),
      values: [fc.string(), fc.integer(), fc.constant(null), fc.constant('key')],
      maxDepth: 3,
    });
    await fc.assert(
      fc.property(odd, (props) => {
        const { columns, sort } = configOf(view(props as ModelObject['props']), fixed);
        const fields = columns.map(({ field }) => field);
        expect(fields).toEqual(expect.arrayContaining([...fixed]));
        expect(new Set(fields).size).toBe(fields.length);
        expect(sort.every(({ dir }) => dir === 'asc' || dir === 'desc')).toBe(true);
      }),
    );
  });

  it('says nothing with null', () => {
    expect(propsFor({ sort: [], filter: [], group: undefined })).toEqual({
      sort: null,
      filter: null,
      group: null,
    });
    expect(propsFor({ sort: [{ field: 'key', dir: 'asc' }] })).toEqual({
      sort: [{ field: 'key', dir: 'asc' }],
    });
  });
});

describe('the width of a column (10.1)', () => {
  const [title] = fieldsOf(graph, 'element').filter(({ path }) => path === 'title');
  if (!title) throw new Error('No title');
  const of = (kind: FieldKind, path = 'props.x') =>
    widthOf({ field: path }, { ...title, path, kind });

  it('is the one of its data type as long as nobody has changed it', () => {
    expect(widthOf({ field: 'title' }, title)).toBe(240);
    const widths: Readonly<Record<FieldKind, number>> = {
      key: 84,
      string: 128,
      text: 240,
      integer: 56,
      boolean: 56,
      number: 100,
      quantity: 100,
      choice: 120,
      state: 120,
      phase: 120,
      choices: 176,
      date: 96,
      datetime: 136,
      object: 176,
      objects: 176,
      other: tokens['size.table.column-width'],
    };
    for (const [kind, width] of Object.entries(widths)) {
      expect([kind, of(kind as FieldKind)]).toEqual([kind, width]);
    }
    // What the schema no longer knows.
    const gone = fieldAt([], 'props.gone', 'element');
    expect(widthOf({ field: gone.path }, gone)).toBe(tokens['size.table.column-width']);
  });

  it('is the saved one as soon as there is one, but never too small to grip', () => {
    expect(widthOf({ field: 'title', width: 380 }, title)).toBe(380);
    expect(widthOf({ field: 'title', width: 3 }, title)).toBe(
      tokens['size.table.column-min-width'],
    );
  });
});

it('a click on a head goes on to the next order (10.3)', () => {
  const first = nextSort([{ field: 'key', dir: 'asc' }], 'title');
  expect(first).toEqual([{ field: 'title', dir: 'asc' }]);
  const second = nextSort(first, 'title');
  expect(second).toEqual([{ field: 'title', dir: 'desc' }]);
  expect(nextSort(second, 'title')).toEqual([]);
});

describe('little room in the bar (7.9, rules 5 and 6)', () => {
  /** View, new, search, filter, group, columns, more, "+2", and three marks. */
  const parts = [100, 100, 26, 90, 80, 90, 70, 30, 120, 120, 120];

  it('takes the marks first, then the tools from the right', () => {
    const rooms = [1200, 900, 760, 640, 560, 480, 380, 200].map((width) => roomFor(parts, width));
    expect(rooms[0]).toEqual({ chips: 3, tools: 3 });
    expect(rooms.at(-1)).toEqual({ chips: 0, tools: 0 });
    for (const [index, now] of rooms.entries()) {
      const before = rooms[index - 1] ?? now;
      expect(now.chips).toBeLessThanOrEqual(before.chips);
      expect(now.tools).toBeLessThanOrEqual(before.tools);
      // As long as a mark is there, so are all tools.
      if (now.chips > 0) expect(now.tools).toBe(3);
    }
  });

  it('never promises more than there is', async () => {
    const width = fc.integer({ min: 10, max: 300 });
    await fc.assert(
      fc.property(
        fc.array(width, { minLength: 8, maxLength: 14 }),
        fc.integer({ min: 480, max: 1600 }),
        (widths, available) => {
          const { chips, tools } = roomFor(widths, available);
          const gap = 8;
          const marks = widths.slice(8);
          const shown = [
            ...widths.slice(0, 3),
            1,
            ...widths.slice(3, 3 + tools),
            ...marks.slice(0, chips),
            ...(tools < 3 ? widths.slice(6, 7) : []),
            ...(chips < marks.length ? widths.slice(7, 8) : []),
          ];
          const needed = shown.reduce((sum, one) => sum + one + gap, 0);
          if (tools > 0) expect(needed).toBeLessThanOrEqual(available);
        },
      ),
    );
  });
});
