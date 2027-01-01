// Random models for property tests. Every model is valid, and it contains the
// cases that are easy to get wrong: keys that look like numbers, characters
// outside ASCII, texts with several lines, empty and default values, unknown
// fields.

import {
  allowsType,
  createGraph,
  FORMAT_VERSION,
  formatKey,
  linkProblem,
  type Graph,
  type JsonObject,
  type JsonValue,
  type Link,
  type ModelObject,
  type PropDef,
  type PropDefs,
  type Schema,
} from '@platform/core/model';
import * as fc from 'fast-check';
import { fixedId } from './fixed-ports.ts';
import { referenceSchema } from './comparison-schema.ts';

const character = fc.oneof(
  { weight: 6, arbitrary: fc.constantFrom(...'abcXYZ019 -_.,"\\/{}[]:') },
  // Composed and decomposed umlaut, beyond the first plane, a combining accent, separators.
  { weight: 2, arbitrary: fc.constantFrom('ä', 'a\u0308', '×', '😀', 'ｚ', '\u0301', '\u2028') },
  { weight: 1, arbitrary: fc.constantFrom('\t', '\u0000', '\u007f', '\ud800', '\ufeff') },
);

function text(maxLength: number): fc.Arbitrary<string> {
  return fc.string({ unit: character, maxLength });
}

/** Several lines, also with the line ends of other systems. */
const longText = fc
  .array(text(12), { maxLength: 4 })
  .chain((lines) => fc.constantFrom('\n', '\r\n', '\r').map((end) => lines.join(end)));

/** A text for one line, without space at its edges and at most `max` long. */
function lineOfText(max: number): fc.Arbitrary<string> {
  return text(Math.min(max, 16)).map((line) => line.normalize('NFC').slice(0, max).trim());
}

const key = fc.oneof(
  fc.constantFrom('10', '9', '1', '0', '-1', '01', '4294967295', '__proto__', 'constructor', ''),
  fc.constantFrom('value', 'Value', 'ä', '😀', 'ｚ'),
  text(6),
);

const number = fc.oneof(
  fc.integer(),
  fc.double({ noNaN: true, noDefaultInfinity: true }),
  fc.constantFrom(0, -0, 0.1, 1e21, 1e-7, 123456789012345680000, Number.MAX_SAFE_INTEGER),
);

/** Any JSON value, with empty values on every level. */
export const arbitraryJson: fc.Arbitrary<JsonValue> = fc.letrec<{ value: JsonValue }>((tie) => ({
  value: fc.oneof(
    { depthSize: 'small', withCrossShrink: true },
    fc.constantFrom<JsonValue>(null, true, false, '', [], {}),
    number,
    longText,
    fc.array(tie('value'), { maxLength: 4 }),
    fc.array(fc.tuple(key, tie('value')), { maxLength: 4 }).map(Object.fromEntries<JsonValue>),
  ),
})).value;

function propValue(def: PropDef, ids: IdPool): fc.Arbitrary<JsonValue> {
  switch (def.type) {
    case 'string':
      return lineOfText(def.max ?? 200);
    case 'text':
      return longText;
    case 'integer':
      return fc.integer({ min: def.min ?? -5000, max: 5000 }).chain((value) =>
        // The default value itself often enough.
        def.default === undefined
          ? fc.constant(value)
          : fc.constantFrom<number>(value, def.default),
      );
    case 'number':
      return number;
    case 'boolean':
      return fc.boolean();
    case 'date':
      return fc.constantFrom('2026-12-21', '2024-02-29');
    case 'datetime':
      return fc.constantFrom('2026-12-21T20:15:00Z', '2024-02-29T23:59:59Z');
    case 'enum':
      return fc.constantFrom(...def.values);
    case 'phase':
      return fc.constantFrom('concept', 'alpha');
    case 'ref': {
      const targets = def.to.flatMap((type) => ids.ofType(type));
      return targets.length === 0 ? fc.constant('') : fc.constantFrom(...targets);
    }
    case 'quantity':
      return quantity('g');
    case 'list':
      return fc.array(propValue(def.of, ids), { maxLength: 4 });
    case 'map':
      return mapValue(def, ids);
    case 'object':
      return propValues(def.fields, ids);
  }
}

function quantity(unit: string): fc.Arbitrary<JsonValue> {
  return fc
    .tuple(number, fc.constantFrom('total', 'own', ''))
    .map(([value, basis]) => ({ value, unit, basis }));
}

function mapValue(def: PropDef & { type: 'map' }, ids: IdPool): fc.Arbitrary<JsonValue> {
  if (def.keys === 'metric') {
    return fc.record(
      { power: quantity('mW'), mass: quantity('kg'), cost: quantity('EUR') },
      { requiredKeys: [] },
    );
  }
  const keys = def.keys === 'id' ? fc.constantFrom(...ids.all) : key;
  return fc
    .array(fc.tuple(keys, propValue(def.of, ids)), { maxLength: 4 })
    .map(Object.fromEntries<JsonValue>);
}

/** Required fields are there; the others are missing half of the time. */
function propValues(defs: PropDefs, ids: IdPool): fc.Arbitrary<JsonObject> {
  const fields = Object.entries(defs).map(([name, def]) => {
    const value = propValue(def, ids);
    return def.required === true
      ? value.map((given) => [[name, given === '' ? 'x' : given]] as const)
      : fc.option(value, { nil: null }).map((given) => [[name, given]] as const);
  });
  return fc.tuple(...fields).map((entries) => Object.fromEntries<JsonValue>(entries.flat()));
}

const unknownFields = fc
  .array(fc.tuple(key, arbitraryJson), { maxLength: 2 })
  .map((entries) => Object.fromEntries<JsonValue>(entries));

interface IdPool {
  readonly all: readonly string[];
  ofType(type: string): readonly string[];
}

/**
 * A valid graph: the root element, up to 12 more objects and up to 20 links.
 * Unknown fields stand at the top level and among the properties.
 */
export function arbitraryGraph(schema: Schema = referenceSchema): fc.Arbitrary<Graph> {
  const typeIds = schema.types.map((type) => type.id);
  return fc
    .array(fc.constantFrom(...typeIds), { minLength: 1, maxLength: 12 })
    .chain((types) => {
      // fixedId(0) is the project, fixedId(1) the root.
      const all = ['element', ...types].map((type, index) => ({ type, id: fixedId(index + 1) }));
      const ids: IdPool = {
        all: all.map(({ id }) => id),
        ofType: (type) => all.filter((object) => object.type === type).map(({ id }) => id),
      };
      return fc.record({
        objects: fc.tuple(
          ...all.map(({ id, type }, index) => object(schema, id, type, index, ids)),
        ),
        links: fc.array(link(schema, all, ids), { maxLength: 20 }),
        project: projectFields,
      });
    })
    .map(({ objects, links, project }) => {
      const base = createGraph({
        schema,
        project: { ...project, formatVersion: FORMAT_VERSION, id: fixedId(0), root: fixedId(1) },
        objects,
      });
      return links.reduce((graph, fields, index) => {
        const next = { ...fields, id: fixedId(100 + index) };
        const extended = graph.with({ putLinks: [next] });
        return linkProblem(extended, next) ? graph : extended;
      }, base);
    });
}

const projectFields = fc
  .record({
    title: lineOfText(40),
    description: longText,
    phase: fc.constantFrom('', 'alpha'),
    currency: fc.constantFrom('', 'EUR'),
    hidden: fc.array(fc.constantFrom('planning', 'issues', 'verification')),
    counters: fc.integer({ min: 100, max: 2000 }),
    unknown: unknownFields,
  })
  .map(({ title, hidden, counters, unknown, ...fields }) => ({
    ...unknown,
    ...fields,
    title: title || 'Project',
    phases: [
      { title: 'Concept', id: 'concept' },
      { id: 'alpha', title: 'Alpha' },
    ],
    modules: { hidden },
    counters: { REQ: counters, EL: counters, IF: counters, FN: counters },
  }));

function object(
  schema: Schema,
  id: string,
  typeId: string,
  index: number,
  ids: IdPool,
): fc.Arbitrary<ModelObject> {
  const type = schema.types.find((candidate) => candidate.id === typeId);
  if (!type) throw new Error(`No such type: ${typeId}`);
  return fc
    .record({
      title: lineOfText(200),
      description: longText,
      status: fc.constantFrom(...(type.statuses ?? [''])),
      variants: variants(ids),
      props: propValues(type.props, ids),
      unknown: unknownFields,
      unknownProps: unknownFields,
    })
    .map(({ title, unknown, unknownProps, props, ...fields }) => ({
      ...unknown,
      ...fields,
      id,
      type: typeId,
      key: type.keyPrefix === undefined ? '' : formatKey(type.keyPrefix, index + 1),
      title: title || 'Untitled',
      props: { ...unknownProps, ...props },
    }));
}

function variants(ids: IdPool): fc.Arbitrary<JsonValue> {
  const all = ids.ofType('variant');
  return all.length === 0 ? fc.constant([]) : fc.array(fc.constantFrom(...all), { maxLength: 3 });
}

/** Its id comes later, when all links are known. */
function link(
  schema: Schema,
  objects: readonly { readonly id: string; readonly type: string }[],
  ids: IdPool,
): fc.Arbitrary<Link> {
  return fc.constantFrom(...schema.relations).chain((relation) => {
    const ends = (end: typeof relation.from): fc.Arbitrary<string> => {
      const allowed = objects.filter(({ type }) => allowsType(schema, end, type));
      return fc.constantFrom(...(allowed.length > 0 ? allowed : objects)).map(({ id }) => id);
    };
    return fc
      .record({
        source: ends(relation.from),
        target: ends(relation.to),
        variants: variants(ids),
        props: propValues(relation.props, ids),
        unknown: unknownFields,
      })
      .map(({ unknown, ...fields }) => ({ ...unknown, ...fields, id: '', type: relation.id }));
  });
}
