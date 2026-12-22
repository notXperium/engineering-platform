// Fields come from the schema (AP9: T5, T11). The schema of the tests is the one
// of the stage with a type more, which has a field of every data type.

import {
  composeSchema,
  createGraph,
  readProject,
  type Graph,
  type JsonObject,
  type ModelObject,
  type PropDef,
} from '@platform/core/model';
import { fixedId, loadSampleProject, referenceContributions } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { compareSortValues, meets, sortValueOf, textOfValue } from './value-text.ts';
import {
  fieldAt,
  faultOf,
  fieldsOf,
  patchOf,
  unknownFieldsOf,
  valueAt,
  type Field,
} from './field.ts';

const composed = composeSchema([
  ...referenceContributions,
  {
    id: 'probe',
    kind: 'core',
    types: [
      {
        id: 'probe',
        module: 'probe',
        file: 'probes',
        linkable: true,
        props: {
          line: { type: 'string', max: 5 },
          text: { type: 'text' },
          whole: { type: 'integer', min: 1 },
          number: { type: 'number' },
          yes: { type: 'boolean' },
          day: { type: 'date' },
          moment: { type: 'datetime', required: true },
          one: { type: 'enum', values: ['b', 'a'] },
          some: { type: 'list', of: { type: 'enum', values: ['b', 'a'] }, set: true },
          phase: { type: 'phase' },
          object: { type: 'ref', to: ['element'] },
          objects: { type: 'list', of: { type: 'ref', to: ['element'] }, set: true },
          sizes: { type: 'map', keys: 'metric', of: { type: 'quantity' } },
          place: { type: 'object', fields: { x: { type: 'integer' } } },
          // As a later version of the application may bring it along.
          color: { type: 'color' } as unknown as PropDef,
        },
      },
    ],
    // As a module of the disciplines will do it (03-module.md, section 2).
    extendTypes: [{ type: 'element', props: { voltage: { type: 'integer', min: 0 } } }],
  },
]);
if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
const { schema } = composed;
const read = readProject(loadSampleProject(), schema);
if (!read.ok) throw new Error(read.problem.code);
const graph: Graph = read.graph;

const probe = (props: JsonObject): ModelObject => ({
  id: fixedId(900),
  type: 'probe',
  title: 'Probe',
  props: { moment: '2026-12-19T13:05:00Z', ...props },
});
const fields = fieldsOf(graph, 'probe');
const field = (path: string): Field => fieldAt(fields, path, 'probe');
const faultIn = (props: JsonObject, name: string) => {
  const object = probe(props);
  return faultOf(graph.with({ putObjects: [object] }), object, field(`props.${name}`));
};

describe('the fields of a type', () => {
  const names = (type: string) => fieldsOf(graph, type).map(({ name }) => name);

  it('are those of the schema, in the order of the design (17.4)', () => {
    const own = 'Label Disciplines Phase Quantity Manufacturer Model'.split(' ');
    expect(names('element')).toEqual([
      'Key',
      'Title',
      // What a module adds to the type of another one stands first in the schema.
      'voltage',
      ...own,
      'Part number',
      'Mass',
      'Power',
      'Cost',
      'Description',
    ]);
    expect(names('function')).toEqual(['Key', 'Title', 'Description']);
    expect(names('interface')).toEqual(['Key', 'Title', 'Kind', 'Spec', 'Description']);
    expect(names('requirement')).toEqual([
      ...['Key', 'Title', 'Status', 'Kind', 'Priority', 'Verification', 'Rationale'],
      'Description',
    ]);
    // A note has no key, and its description is called "Text".
    expect(names('note')).toEqual(['Title', 'Date', 'Text']);
    expect(names('nothing')).toEqual([]);
  });

  it('have the data type, the choices and the limits of the schema', () => {
    expect(Object.fromEntries(fields.map(({ path, kind }) => [path, kind]))).toEqual({
      title: 'string',
      'props.line': 'string',
      'props.text': 'text',
      'props.whole': 'integer',
      'props.number': 'number',
      'props.yes': 'boolean',
      'props.day': 'date',
      'props.moment': 'datetime',
      'props.one': 'choice',
      'props.some': 'choices',
      'props.phase': 'phase',
      'props.object': 'object',
      'props.objects': 'objects',
      'props.sizes.mass': 'quantity',
      'props.sizes.power': 'quantity',
      'props.sizes.cost': 'quantity',
      'props.place': 'other',
      'props.color': 'other',
      description: 'text',
    });
    expect(field('props.moment').required).toBe(true);
    expect(field('props.one').options.map(({ value }) => value)).toEqual(['b', 'a']);
    const priority = fieldAt(fieldsOf(graph, 'requirement'), 'props.priority', 'requirement');
    expect(priority.options.map(({ label }) => label)).toEqual(['Must', 'Should', 'Could']);
    expect(fieldAt(fieldsOf(graph, 'element'), 'props.quantity', 'element')).toMatchObject({
      min: 1,
      default: 1,
      shortName: 'Qty',
    });
  });

  it('take phases and the currency from the project', () => {
    const project = {
      ...graph.project,
      currency: 'CHF',
      phases: [{ id: 'x', title: 'Mein Entwurf' }],
    };
    const own = fieldsOf(graph.with({ project }), 'element');
    expect(fieldAt(own, 'props.phase', 'element').options).toEqual([
      { value: 'x', label: 'Mein Entwurf' },
    ]);
    expect(fieldAt(own, 'props.metrics.cost', 'element').units).toEqual(['CHF']);
    expect(fieldAt(own, 'props.metrics.mass', 'element').units).toEqual(['g', 'kg', 'mg']);
  });

  it('that the schema does not know can be looked at, not changed', () => {
    const object: ModelObject = { ...probe({ legacy: { a: 1 } }), note: 'x' };
    expect(unknownFieldsOf(graph, object)).toMatchObject([
      { path: 'note', name: 'note', kind: 'other', readOnly: true, unknown: true },
      { path: 'props.legacy', name: 'legacy', kind: 'other', readOnly: true, unknown: true },
    ]);
    expect(faultOf(graph, object, field('props.legacy'))).toBeUndefined();
  });
});

it('a data type that nobody knows can be read, searched and ordered, not changed', () => {
  const color = field('props.color');
  expect(color).toMatchObject({ kind: 'other', readOnly: true });
  expect(textOfValue(color, { r: 1 }, graph)).toBe('{"r":1}');
  expect(textOfValue(color, 'red', graph)).toBe('red');
  const [red, blue] = ['red', 'blue'].map((one) =>
    sortValueOf(color, probe({ color: one }), graph),
  );
  expect(compareSortValues(red ?? '', blue ?? '')).toBeGreaterThan(0);
  const condition = { field: color.path, op: 'contains', value: 're' } as const;
  expect(meets(color, condition, probe({ color: 'red' }), graph)).toBe(true);
  expect(faultIn({ color: 'red' }, 'color')).toBeUndefined();
});

describe('a value that does not fit', () => {
  it.each([
    ['line', 7, '7', 'This value is not text.'],
    ['line', 'too long', 'too long', 'Use 5 characters or fewer.'],
    ['text', 7, '7', 'This value is not text.'],
    ['whole', 'two', 'two', 'This value is not a whole number.'],
    ['whole', 1.5, '1.5', 'This value is not a whole number.'],
    ['whole', 0, '0', 'Enter a whole number of 1 or more.'],
    ['number', 'two', 'two', 'This value is not a number.'],
    ['yes', 'ja', 'ja', 'This value is neither yes nor no.'],
    ['day', 5, '5', 'This value is not a date.'],
    ['day', '2026-13-01', '2026-13-01', 'Enter a date like 2026-12-19.'],
    ['moment', 5, '5', 'This value is not a date.'],
    ['one', 'c', 'c', 'Choose one of the values in the list.'],
    ['one', 5, '5', 'This value is not text.'],
    ['some', 'a', 'a', 'This value is not a list of choices.'],
    ['some', ['a', 'c'], '["a","c"]', 'Choose one of the values in the list.'],
    [
      'phase',
      'nowhere',
      'nowhere',
      'This phase does not exist in the project. Choose another one.',
    ],
    [
      'object',
      fixedId(5),
      fixedId(5),
      'The object in “object” does not exist. Choose another one.',
    ],
    ['sizes.mass', 150, '150', 'This value is not a number with a unit.'],
    [
      'sizes.mass',
      { unit: 'lb', value: 1 },
      '{"unit":"lb","value":1}',
      'The unit does not belong to “sizes.mass”. Choose another one.',
    ],
  ])('%s: %j is shown as it stands there, with the reason', (path, value, raw, sentence) => {
    const [name = '', metric] = path.split('.');
    const props = metric === undefined ? { [name]: value } : { [name]: { [metric]: value } };
    expect(faultIn(props, path)).toEqual({ raw, sentence });
  });

  it('is one even if it is missing, where the schema wants it', () => {
    const object = { ...probe({}), props: {} };
    expect(faultOf(graph, object, field('props.moment'))).toEqual({
      sentence: '“moment” is required.',
    });
  });

  it('leaves the other fields alone', () => {
    expect(faultIn({ whole: 'two' }, 'line')).toBeUndefined();
    expect(faultIn({ whole: 2, some: ['a'], object: graph.project.root }, 'whole')).toBeUndefined();
    expect(faultIn({ object: graph.project.root }, 'object')).toBeUndefined();
    // "sizes.mass" is not "sizes.massive".
    expect(faultIn({ sizes: { massive: 1 } }, 'sizes.mass')).toBeUndefined();
  });
});

describe('the patch for a field', () => {
  it('names nothing but this field, and null empties it', () => {
    const object = probe({ line: 'a' });
    expect(patchOf(object, 'title', 'New')).toEqual({ title: 'New' });
    expect(patchOf(object, 'props.line', null)).toEqual({ props: { line: null } });
    expect(patchOf(object, 'props.sizes.mass', { unit: 'g', value: 1 })).toEqual({
      props: { sizes: { mass: { unit: 'g', value: 1 } } },
    });
  });

  it('leaves nothing over of an object that it replaces', () => {
    const object = probe({ sizes: { mass: { unit: 'g', value: 1, basis: 'total', odd: 1 } } });
    const value = { unit: 'kg', value: 2 };
    expect(patchOf(object, 'props.sizes.mass', value)).toEqual({
      props: { sizes: { mass: { ...value, basis: null, odd: null } } },
    });
  });

  it('reads own fields only', () => {
    expect(valueAt(probe({}), 'props.constructor')).toBeUndefined();
    expect(valueAt({ id: fixedId(1), type: 'probe', props: 'odd' }, 'props.line')).toBeUndefined();
  });
});

it('a graph without anything has the fields of its schema all the same', () => {
  const empty = createGraph({ schema, project: { ...graph.project, phases: 'odd' } });
  expect(fieldAt(fieldsOf(empty, 'element'), 'props.phase', 'element').options).toEqual([]);
});
