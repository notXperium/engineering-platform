// The collection against the schema and against everything that the core and
// the modules refer to: no key without a text, and no text without a key.

import { referenceSchema, textRefs } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { appName } from './app-name.ts';
import {
  choiceTexts,
  commonFieldTexts,
  countOf,
  fieldName,
  fieldTexts,
  findingActionTexts,
  inputFieldTexts,
  messageText,
  messageTexts,
  moduleTexts,
  relationTexts,
  typeTexts,
} from './index.ts';

const { types, relations, metrics } = referenceSchema;
type PropDef = (typeof types)[number]['props'][string];

/** What a value with a unit consists of (01-datenschema.md, section 7.8). */
const partsOfQuantity: Readonly<Record<string, PropDef>> = {
  unit: { type: 'string', required: true },
  value: { type: 'number', required: true },
  basis: { type: 'enum', values: ['total'] },
};

/** All fields below this one, with the texts of a list or a map at its own path. */
function pathsOf(path: string, def: PropDef): readonly (readonly [string, PropDef])[] {
  if (def.type === 'list') return [[path, def], ...pathsOf(path, def.of).slice(1), [path, def.of]];
  if (def.type === 'map' && def.keys === 'metric') {
    // The parts are the same for all metrics, so the path leaves the metric out.
    const parts = def.of.type === 'quantity' ? Object.entries(partsOfQuantity) : [];
    return [
      [path, def],
      ...metrics.map(({ id }) => [`${path}.${id}`, def.of] as const),
      ...parts.map(([name, part]) => [`${path}.${name}`, part] as const),
    ];
  }
  if (def.type === 'map') return [[path, def], ...pathsOf(path, def.of).slice(1)];
  const fields = def.type === 'object' ? Object.entries(def.fields) : [];
  return [[path, def], ...fields.flatMap(([name, inner]) => pathsOf(`${path}.${name}`, inner))];
}

/** Hidden properties need no name: the user interface shows them nowhere. */
const propsOf = (props: Readonly<Record<string, PropDef>>) =>
  Object.entries(props)
    .filter(([, { hidden }]) => hidden !== true)
    .flatMap(([name, def]) => pathsOf(`props.${name}`, def));

const sorted = (names: Iterable<string>): readonly string[] => [...new Set(names)].sort();

/** Fields inside of a list or a map; a finding names only the field around them. */
const withoutOwnName = [
  'props.columns.field',
  'props.columns.width',
  // The number and its unit stand in the field of the metric.
  'props.metrics.unit',
  'props.metrics.value',
  'props.nodes.collapsed',
  'props.nodes.h',
  'props.nodes.w',
  'props.nodes.x',
  'props.nodes.y',
  'props.sort.dir',
  'props.sort.field',
];

describe('names from the schema', () => {
  it('every type has one, and no other has', () => {
    const expected = [...types.map(({ id }) => id), 'project', 'object'];
    expect(sorted(Object.keys(typeTexts))).toEqual(sorted(expected));
  });

  it.each(types)('every field of the type $id has one, and no other has', ({ id, props }) => {
    const names = Object.keys((fieldTexts as Record<string, object>)[id] ?? { missing: true });
    const expected = propsOf(props).map(([path]) => path);
    expect(sorted(names.filter((name) => name.startsWith('props.')))).toEqual(
      sorted(expected.filter((path) => !withoutOwnName.includes(path))),
    );
    // Others are fields that every object has, called differently here.
    const others = names.filter((name) => !name.startsWith('props.'));
    expect(others.filter((name) => !Object.hasOwn(commonFieldTexts, name))).toEqual([]);
  });

  it('the fields of every object, of links and of the project have one', () => {
    // 01-datenschema.md, sections 5, 6 and 9.1, without what no user ever sees.
    expect(sorted(Object.keys(commonFieldTexts))).toEqual(
      sorted(['type', 'key', 'title', 'status', 'variants', 'origin', 'props', 'description']),
    );
    expect(sorted(Object.keys(fieldTexts.link))).toEqual(['review', 'source', 'target']);
    expect(sorted(Object.keys(fieldTexts.project))).toEqual(
      sorted(['title', 'phase', 'phases', 'currency', 'modules', 'counters']),
    );
  });

  it('there are no groups of fields besides these', () => {
    const withProps = relations.filter(({ props }) => Object.keys(props).length > 0);
    const expected = [...types, ...withProps].map(({ id }) => id);
    expect(sorted(Object.keys(fieldTexts))).toEqual(sorted([...expected, 'link', 'project']));
    for (const { id, props } of withProps) {
      const names = Object.keys((fieldTexts as Record<string, object>)[id] ?? {});
      expect(sorted(names)).toEqual(sorted(propsOf(props).map(([path]) => path)));
    }
  });

  it('every value to choose from has one, and no other has', () => {
    const expected = types.flatMap(({ id, statuses = [], props }) => [
      ...statuses.map((status) => `${id} status ${status}`),
      ...propsOf(props).flatMap(([path, def]) =>
        def.type === 'enum' ? def.values.map((value) => `${id} ${path} ${value}`) : [],
      ),
    ]);
    const ofRelations = relations.flatMap(({ id, props }) =>
      propsOf(props).flatMap(([path, def]) =>
        def.type === 'enum' ? def.values.map((value) => `${id} ${path} ${value}`) : [],
      ),
    );
    const found = Object.entries(choiceTexts).flatMap(([id, fields]) =>
      Object.entries(fields).flatMap(([path, values]) =>
        Object.keys(values as object).map((value) => `${id} ${path} ${value}`),
      ),
    );
    expect(sorted(found)).toEqual(sorted([...expected, ...ofRelations]));
    expect(found.length).toBeGreaterThan(30);
  });

  it('every relation has one for each direction, and no other has', () => {
    expect(sorted(Object.keys(relationTexts))).toEqual(sorted(relations.map(({ id }) => id)));
    for (const texts of Object.values(relationTexts)) {
      expect(Object.keys(texts)).toEqual(['forward', 'backward']);
    }
  });

  it('the modules that the user sees have one', () => {
    const ids = new Set([...types, ...relations].map(({ module }) => module));
    ids.delete('kernel');
    expect(sorted(Object.keys(moduleTexts))).toEqual(sorted(ids));
  });

  it('follows the rules for writing: a capital letter, no full stop', () => {
    const choices = Object.values(choiceTexts).flatMap((fields) => Object.entries(fields));
    const names = [
      ...Object.values(typeTexts).flatMap((forms) => Object.values(forms)),
      ...Object.values(commonFieldTexts),
      ...Object.values(inputFieldTexts),
      ...Object.values(fieldTexts).flatMap((fields) => Object.values(fields) as string[]),
      ...Object.values(relationTexts).flatMap((texts) => Object.values(texts)),
      // Conditions of a filter stand in the middle of a line.
      ...choices
        .filter(([path]) => path !== 'props.filter.op')
        .flatMap(([, values]) => Object.values(values as object) as string[]),
    ];
    for (const name of names) expect(name).toMatch(/^[A-Z][a-z]+( [a-z]+)*$/);
  });
});

describe('texts that the service refers to', () => {
  it('has one for every key, and no key is without use', () => {
    expect(sorted(Object.keys(messageTexts))).toEqual(sorted(textRefs.map(({ key }) => key)));
  });

  it.each(textRefs)('$key is written by the rules', (ref) => {
    const text = messageText(ref);
    expect(text).not.toBe(ref.key);
    expect(text).not.toMatch(/undefined|NaN|\[object|["'!]|please|sorry|oops|\b(we|I)\b|\.{3}/i);
    // Whole sentences end with a full stop, the names of steps do not. A sentence can begin with
    // the name of an object, in quotation marks and as the user writes it (section 10.9).
    const name = `“${String(ref.params?.['name'])}”`;
    const begun = text.startsWith(name) ? `A${text.slice(name.length)}` : text;
    expect(begun).toMatch(ref.key.startsWith('command.') ? /^[A-Z].*[^.]$/ : /^[A-Z].*\.$/);
  });

  it('has a name for what can be done about a finding (section 10.9)', () => {
    expect(findingActionTexts).toEqual({ 'resources.file-unclear': 'Choose file' });
  });

  it('gives back a key that has no text', () => {
    expect(messageText({ key: 'finding.unheard-of' })).toBe('finding.unheard-of');
    expect(messageText({ key: 'constructor' })).toBe('constructor');
  });
});

// Word for word from docs/design.md, sections 15.3 and 15.4; the names and the commands stand in approved-names.test.ts.
describe('approved texts', () => {
  it.each([
    [
      'finding.damaged-line.not-an-object',
      { file: 'elements.jsonl', line: 14 },
      'Line 14 of elements.jsonl could not be read. It is kept unchanged and left out of the project.',
    ],
    [
      'finding.damaged-line.duplicate-id',
      { file: 'elements.jsonl', line: 14 },
      'Line 14 of elements.jsonl repeats an ID that is already in use. It is kept unchanged and left out of the project.',
    ],
    [
      'finding.damaged-line.missing-end',
      { file: 'links.jsonl', line: 9 },
      'Line 9 of links.jsonl points to an object that does not exist. It is kept unchanged and left out of the project.',
    ],
    [
      'finding.damaged-line.too-many-incoming',
      { file: 'links.jsonl', line: 9 },
      'Line 9 of links.jsonl gives an element a second parent. It is kept unchanged and left out of the project.',
    ],
    [
      'finding.damaged-line.duplicate-link',
      { file: 'links.jsonl', line: 9 },
      'Line 9 of links.jsonl repeats a link that already exists. It is kept unchanged and left out of the project.',
    ],
    [
      'finding.root-replaced',
      {},
      'The line of the root element was damaged. A replacement is in use.',
    ],
    [
      'finding.faulty-field',
      { field: 'props.quantity' },
      'The field “Quantity” has a value that does not fit. Replace or clear it.',
    ],
    [
      'finding.interface-ends',
      { count: 1 },
      'This interface has only one end. An interface needs at least two.',
    ],
    [
      'finding.interface-ends',
      { count: 0 },
      'This interface has no ends yet. An interface needs at least two.',
    ],
    ['finding.unplaced-element', {}, 'Not placed in the structure yet.'],
    // Section 10.9
    [
      'finding.path-too-long',
      { name: 'case-front.step' },
      'The path of “case-front.step” has more than 150 characters. Some programs on Windows can’t open it.',
    ],
    [
      'finding.file-missing',
      { name: 'faceplate.kicad_pcb', path: 'files/electronics/faceplate.kicad_pcb' },
      '“faceplate.kicad_pcb” is missing. It is no longer at files/electronics/faceplate.kicad_pcb.',
    ],
    [
      'finding.file-unclear',
      { name: 'battery-holder.step' },
      `${appName} is not sure which file “battery-holder.step” is.`,
    ],
    // Section 17.6
    [
      'error.invalid-input.path-outside',
      { field: 'path' },
      'The file must be in the files folder of the project.',
    ],
    [
      'error.invalid-input.path-not-normal',
      { field: 'path' },
      'The name uses characters in a form that does not work on every computer. Rename the file or its folder.',
    ],
    [
      'finding.unknown-field',
      { field: 'legacyNote' },
      'The field “legacyNote” is unknown to this version. It is kept unchanged.',
    ],
    ['error.constraint.too-long', { max: 40 }, 'Use 40 characters or fewer.'],
    [
      'error.constraint.too-small',
      { expected: 'integer', min: 1 },
      'Enter a whole number of 1 or more.',
    ],
    ['error.constraint.required', { field: 'title' }, 'A title is required.'],
    ['error.constraint.root-element', {}, 'The root element can’t be deleted.'],
    [
      'error.open-project.unreadable-file',
      { file: 'project.json' },
      'The project file is not valid JSON.',
    ],
    [
      'error.store.project-in-use',
      {},
      `This project is already open in another window of ${appName}.`,
    ],
    [
      'error.internal.trash-failed',
      {},
      'Can’t move the project files to the trash. Nothing was changed.',
    ],
  ])('%s %j', (key, params, text) => {
    expect(messageText({ key, params })).toBe(text);
  });

  it('names the object if the user interface says which one it is', () => {
    const ref = { key: 'error.constraint.into-own-child', params: { field: 'parent' } };
    expect(messageText(ref, { name: 'Mainboard' })).toBe(
      'Can’t move “Mainboard” into one of its own child elements.',
    );
    expect(messageText(ref)).toBe('Can’t move the element into one of its own child elements.');
  });
});

describe('texts that depend on what they are about', () => {
  it('does not show the answer of the system', () => {
    const disk = { key: 'error.store.disk-failed', params: { system: 'ENOSPC' } };
    expect(messageText(disk)).not.toContain('ENOSPC');
  });

  // The first two sentences are the approved ones; 06-speicher.md, section 6, asks for the third.
  it('names the version that an update was for, and the backup', () => {
    const backup = '2026-12-22T08-00-00Z-migration';
    const key = 'error.store.migration-failed';
    expect(messageText({ key, params: { version: 2, backup } })).toBe(
      `The update to format version 2 failed. Nothing was changed. The files from before are in the backup “${backup}”.`,
    );
  });

  it('does not ask to replace what no command can change', () => {
    const ref = { key: 'finding.faulty-field', params: { field: 'key' } };
    const text = 'The field “Key” has a value that does not fit. It is kept unchanged.';
    expect(messageText(ref)).toBe(text);
  });

  it('says if the field belongs to a link', () => {
    const params = { field: 'props.port', link: 'x' };
    expect(messageText({ key: 'finding.faulty-field', params })).toBe(
      'The field “Port” of a link has a value that does not fit. Replace or clear it.',
    );
  });

  it('calls a field by the name it has in its type', () => {
    const ref = { key: 'error.conflict.field-changed', params: { field: 'title' } };
    expect(messageText(ref)).toBe('The title was changed in the meantime.');
    expect(messageText(ref, { type: 'view' })).toBe('The name was changed in the meantime.');
  });

  it.each([
    ['props.quantity', undefined, 'Quantity'],
    ['patch.title', undefined, 'Title'],
    ['title', 'project', 'Name'],
    ['description', undefined, 'Description'],
    ['description', 'note', 'Text'],
    ['props.metrics.mass.unit', 'element', 'Mass'],
    ['props.metrics.height', 'element', 'Metrics'],
    ['props.columns.0.width', 'view', 'Columns'],
    ['props.filter.2.op', 'view', 'Condition'],
    ['variants.0', 'element', 'Variants'],
    ['props', undefined, 'Properties'],
    ['props.legacy', 'element', 'legacy'],
    ['legacyNote', 'element', 'legacyNote'],
    ['toString', 'constructor', 'toString'],
  ])('names the field %s of %s', (path, type, name) => {
    expect(fieldName(path, type)).toBe(name);
  });

  it.each([
    [0, '0 elements'],
    [1, '1 element'],
    [3, '3 elements'],
  ])('counts %i', (count, text) => {
    expect(countOf('element', count)).toBe(text);
  });

  it('stands with the name of the application from its one place', () => {
    expect(messageText({ key: 'error.internal' })).toContain(appName);
  });
});
