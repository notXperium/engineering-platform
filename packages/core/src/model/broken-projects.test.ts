// One damaged project per row of the table in 05-teststrategie.md, section 4,
// and per kind of damage in 01-datenschema.md, section 3.

import {
  brokenProjectNames,
  loadBrokenProject,
  loadEdgeCases,
  referenceSchema,
} from '@platform/testing';
import { afterAll, describe, expect, it } from 'vitest';
import {
  readProject,
  writeProject,
  type Finding,
  type Graph,
  type ProjectFiles,
  type RootReplacement,
} from './index.ts';

/** The ids in the fixtures end in a number of two digits. */
const id = (number: number): string => `01MB00000000000000000000${number}`;
const device = id(10);
const board = id(11);
const sensor = id(12);
const housing = id(13);

const elements = 'data/elements.jsonl';
const functions = 'data/functions.jsonl';
const requirements = 'data/requirements.jsonl';
const links = 'data/links.jsonl';

const used = new Set<string>();
afterAll(() => {
  // No sample lies around without a test.
  expect([...used].sort()).toEqual(brokenProjectNames());
});

function load(name: string): ProjectFiles {
  used.add(name);
  return loadBrokenProject(name);
}

interface Opened {
  readonly files: ProjectFiles;
  readonly graph: Graph;
  readonly findings: readonly Finding[];
  readonly written: ProjectFiles;
  readonly rootReplacement: RootReplacement | undefined;
}

function open(name: string): Opened {
  const files = load(name);
  const result = readProject(files, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  const { graph, findings, rootReplacement } = result;
  return { files, graph, findings, written: writeProject(graph), rootReplacement };
}

function linesOf(files: ProjectFiles, name: string): string[] {
  return (files[name] ?? '').split('\n').slice(0, -1);
}

function without(files: ProjectFiles, name: string): ProjectFiles {
  return Object.fromEntries(Object.entries(files).filter(([file]) => file !== name));
}

function damagedLine(file: string, line: number, reason: string): Finding {
  return {
    rule: 'kernel.damaged-line',
    severity: 'problem',
    objects: [],
    source: { file, line },
    message: { key: `finding.damaged-line.${reason}`, params: { file, line } },
  };
}

/** The line stands word for word at the end of its file, all others are as before. */
function expectKeptAtEnd({ files, written }: Opened, file: string, ...lines: number[]): void {
  const before = linesOf(files, file);
  const kept = lines.map((line) => before[line - 1]);
  const others = before.filter((_, index) => !lines.includes(index + 1));
  expect(written).toEqual({ ...files, [file]: `${[...others, ...kept].join('\n')}\n` });
}

describe('a line that is no JSON object with a valid id and a type of its file', () => {
  it.each([
    ['line-not-json', 3, 'not-an-object'],
    ['line-without-valid-id', 2, 'invalid-id'],
    ['line-of-foreign-type', 2, 'foreign-type'],
  ])('%s: is set aside, the project opens', (name, line, reason) => {
    const opened = open(name);
    expect(opened.findings).toEqual([damagedLine('elements.jsonl', line, reason)]);
    expect(opened.graph.objects('element').map((element) => element.id)).toEqual([
      device,
      board,
      sensor,
      housing,
    ]);
    expect(opened.graph.links()).toHaveLength(5);
    expectKeptAtEnd(opened, elements, line);
  });
});

describe('a line that would not come back the same', () => {
  it.each(['repeated-field', 'number-out-of-reach', 'nested-too-deep'])(
    '%s: is set aside and reported',
    (name) => {
      const opened = open(name);
      expect(opened.findings).toEqual([damagedLine('elements.jsonl', 3, 'unsupported-value')]);
      expect(opened.graph.object(id(14))).toBeUndefined();
      expectKeptAtEnd(opened, elements, 3);
    },
  );
});

it('kept-to-the-letter: a line that is set aside keeps every character before its line end', () => {
  const { files, findings, graph, written } = open('kept-to-the-letter');
  expect(findings).toEqual([
    damagedLine('elements.jsonl', 2, 'foreign-type'),
    damagedLine('elements.jsonl', 3, 'not-an-object'),
    damagedLine('elements.jsonl', 5, 'duplicate-id'),
    damagedLine('elements.jsonl', 6, 'not-an-object'),
    damagedLine('elements.jsonl', 7, 'not-an-object'),
  ]);
  // Spelled out here: spaces at both ends, order of the fields, 1.50, null, a mark, a hard space.
  const kept = [
    `  { "type": "gadget",\t"id": "${id(14)}", "b": 1, "a": 1.50 }  \t`,
    `\t{"id":"${id(15)}","type":"element","title":"Cut off   `,
    `{"title":"Same id as the board","id":"${board}" , "type":"element","key":"EL-002","x":null} `,
    `\uFEFF{"id":"${id(16)}","type":"element","key":"EL-006","title":"With a mark"}`,
    '\u00A0',
  ];
  expect(files[elements]?.split('\r\n').filter((line) => kept.includes(line))).toEqual(kept);
  // The other lines become strict, CR goes with the line end, blank lines go.
  expect(written[elements]).toBe(
    [
      `{"id":"${device}","type":"element","key":"EL-001","title":"Device"}`,
      `{"id":"${board}","type":"element","key":"EL-002","title":"Board"}`,
      `{"id":"${sensor}","type":"element","key":"EL-003","title":"Sensor"}`,
      `{"id":"${housing}","type":"element","key":"EL-004","title":"Case"}`,
      ...kept,
      '',
    ].join('\n'),
  );
  expect(graph.objects('element')).toHaveLength(4);
  const again = readProject(written, referenceSchema);
  expect(again.ok && writeProject(again.graph)).toEqual(written);
});

it('a kept line that begins with a mark stays what it is at the start of a file', () => {
  const files = load('line-not-json');
  const marked = `\uFEFF${linesOf(files, functions)[0] ?? ''}`;
  const result = readProject({ ...files, [functions]: `\n${marked}\n` }, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  expect(result.graph.notes.setAside).toMatchObject([{}, { line: 2, text: marked }, {}]);
  const written = writeProject(result.graph);
  const again = readProject(written, referenceSchema);
  if (!again.ok) throw new Error(again.problem.code);
  expect(again.graph.notes.setAside).toMatchObject([{}, { line: 1, text: marked }, {}]);
  expect(writeProject(again.graph)).toEqual(written);
});

describe('a field that does not fit the schema', () => {
  const faultyField = (object: string, field: string): Finding => ({
    rule: 'kernel.faulty-field',
    severity: 'problem',
    objects: [object],
    message: { key: 'finding.faulty-field', params: { field } },
  });

  it('unknown-choice: the object is loaded, the field stays as it is and is reported', () => {
    const { graph, findings, files, written } = open('unknown-choice');
    expect(findings).toEqual([faultyField(id(30), 'props.priority')]);
    expect(graph.object(id(30))).toMatchObject({
      title: 'Accuracy',
      props: { kind: 'functional', priority: 'urgent' },
      description: 'Still readable.',
    });
    expect(written).toEqual(files);
  });

  it('wrong-data-type: the object is loaded, the field stays as it is and is reported', () => {
    const { graph, findings, files, written } = open('wrong-data-type');
    expect(findings).toEqual([faultyField(board, 'props.quantity')]);
    expect(graph.object(board)).toMatchObject({
      title: 'Board',
      props: { label: 'Assembly', quantity: 'two' },
      description: 'Still readable.',
    });
    expect(written).toEqual(files);
  });

  it.each([
    ['unknown-choice', id(30), 'priority'],
    ['wrong-data-type', board, 'quantity'],
  ])('%s: the field can be replaced or cleared, the others changed', (name, object, field) => {
    const { graph } = open(name);
    const before = graph.object(object);
    if (!before) throw new Error('missing');
    const props = before.props as Record<string, string>;
    const { [field]: faulty, ...others } = props;
    const cleared = graph.with({ putObjects: [{ ...before, props: others }] });
    expect(cleared.object(object)?.props).toEqual(others);
    const renamed = graph.with({ putObjects: [{ ...before, title: 'New' }] });
    expect(renamed.object(object)).toMatchObject({ title: 'New', props: { [field]: faulty } });
  });
});

it('unknown-field: is loaded, kept and reported', () => {
  const { graph, findings, files, written } = open('unknown-field');
  const unknownField = (field: string): Finding => ({
    rule: 'kernel.unknown-field',
    severity: 'info',
    objects: [board],
    message: { key: 'finding.unknown-field', params: { field } },
  });
  expect(findings).toEqual([unknownField('legacy'), unknownField('props.legacyNote')]);
  expect(graph.object(board)).toMatchObject({
    legacy: { '10': 1, '9': 2 },
    props: { legacyNote: 'kept' },
  });
  expect(written).toEqual(files);
});

describe('a link that does not fit the rest of the model', () => {
  it.each([
    ['dangling-link', 'missing-end', 2, 5],
    ['two-parents', 'too-many-incoming', 1, 5],
    ['cycle', 'cycle', 1, 7],
    ['duplicate-link', 'duplicate-link', 1, 5],
    ['forbidden-relation', 'forbidden-ends', 3, 5],
  ])('%s: is set aside and reported', (name, reason, line, remaining) => {
    const opened = open(name);
    expect(opened.findings).toEqual([damagedLine('links.jsonl', line, reason)]);
    expect(opened.graph.links()).toHaveLength(remaining);
    // In "cycle" the lines that stay are not in order either.
    if (name !== 'cycle') expectKeptAtEnd(opened, links, line);
    expect(linesOf(opened.written, links).at(-1)).toBe(linesOf(opened.files, links)[line - 1]);
  });

  it('two-parents: the older link stays', () => {
    const { graph } = open('two-parents');
    const parents = graph.neighbors(sensor, { type: 'contains', direction: 'in' });
    expect(parents.map((parent) => parent.id)).toEqual([board]);
  });

  it('cycle: only the youngest link is taken out', () => {
    const { graph } = open('cycle');
    expect(graph.link(id(68))).toBeUndefined();
    expect(graph.link(id(66))).toMatchObject({ source: id(14), target: id(15) });
    expect(graph.link(id(67))).toMatchObject({ source: id(16), target: id(14) });
  });

  it('duplicate-link: the one with the smaller id stays', () => {
    const { graph } = open('duplicate-link');
    expect(graph.links('satisfies').map((link) => link.id)).toEqual([id(64)]);
  });

  it('is no damage if the variants of two equal links are separate', () => {
    const result = readProject(loadEdgeCases(), referenceSchema);
    expect(result.ok && result.graph.notes.setAside).toEqual([]);
  });
});

describe('an id that is used twice', () => {
  it('duplicate-id: in one file the first line counts', () => {
    const opened = open('duplicate-id');
    expect(opened.findings).toEqual([damagedLine('elements.jsonl', 3, 'duplicate-id')]);
    expect(opened.graph.object(board)?.title).toBe('Board');
    expect(opened.graph.links()).toHaveLength(5);
    expectKeptAtEnd(opened, elements, 3);
  });

  it('id-in-two-files: both lines are set aside, the project opens', () => {
    const opened = open('id-in-two-files');
    // The links of the sensor lose their end, and so does the function that is gone.
    expect(opened.findings).toEqual([
      damagedLine('elements.jsonl', 3, 'id-in-two-files'),
      damagedLine('functions.jsonl', 1, 'id-in-two-files'),
      damagedLine('links.jsonl', 2, 'missing-end'),
      damagedLine('links.jsonl', 4, 'missing-end'),
      damagedLine('links.jsonl', 5, 'missing-end'),
    ]);
    expect(opened.graph.object(sensor)).toBeUndefined();
    expect(linesOf(opened.written, elements).at(-1)).toBe(linesOf(opened.files, elements)[2]);
    expect(opened.written[functions]).toBe(opened.files[functions]);
    // Nothing is lost: once one of the two lines is gone, everything is back.
    const again = readProject(without(opened.written, functions), referenceSchema);
    expect(again.ok && again.graph.object(sensor)?.title).toBe('Sensor');
  });
});

it('several damaged lines keep the order in which they stood in the file', () => {
  const files = load('dangling-link');
  const [first, dangling, ...others] = linesOf(files, links);
  const mixed = ['no JSON 1', dangling, first, first, 'no JSON 2', ...others];
  const result = readProject({ ...files, [links]: `${mixed.join('\n')}\n` }, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  expect(result.graph.notes.setAside.map(({ line, reason }) => [line, reason])).toEqual([
    [1, 'not-an-object'],
    [2, 'missing-end'],
    [4, 'duplicate-id'],
    [5, 'not-an-object'],
  ]);
  const kept = ['no JSON 1', dangling, first, 'no JSON 2'];
  expect(linesOf(writeProject(result.graph), links)).toEqual([first, ...others, ...kept]);
});

describe('root-line-damaged', () => {
  it('sets the line aside and puts a replacement in its place', () => {
    const { graph, findings, rootReplacement } = open('root-line-damaged');
    expect(findings).toEqual([
      {
        rule: 'kernel.root-replaced',
        severity: 'problem',
        objects: [device],
        message: { key: 'finding.root-replaced' },
      },
      damagedLine('elements.jsonl', 1, 'not-an-object'),
    ]);
    // Same id, title of the project, next key; nothing else, also no origin.
    const replacement = { id: device, type: 'element', key: 'EL-005', title: 'Broken sample' };
    expect(graph.object(device)).toEqual(replacement);
    expect(graph.project.counters).toEqual({ EL: 5, FN: 1, REQ: 2 });
    expect(rootReplacement?.object).toEqual(replacement);
    expect(rootReplacement?.projectBefore.counters).toEqual({ EL: 4, FN: 1, REQ: 2 });
  });

  it('keeps the structure', () => {
    const { graph, written, files } = open('root-line-damaged');
    expect(graph.links()).toHaveLength(5);
    const inside = graph.reachable(device, 'contains', 'out').map((element) => element.id);
    expect(inside).toEqual([board, housing, sensor]);
    expect(written[links]).toBe(files[links]);
  });

  it('writes replacement and damaged line, and is whole after that', () => {
    const { files, written } = open('root-line-damaged');
    const [damaged, ...others] = linesOf(files, elements);
    expect(linesOf(written, elements)).toEqual([
      `{"id":"${device}","type":"element","key":"EL-005","title":"Broken sample"}`,
      ...others,
      damaged,
    ]);
    const again = readProject(written, referenceSchema);
    if (!again.ok) throw new Error(again.problem.code);
    expect(again.rootReplacement).toBeUndefined();
    expect(again.findings).toEqual([damagedLine('elements.jsonl', 5, 'not-an-object')]);
    expect(writeProject(again.graph)).toEqual(written);
  });

  it('does the same if the line is missing', () => {
    const files = load('root-line-damaged');
    const withoutRoot = { ...files, [elements]: linesOf(files, elements).slice(1).join('\n') };
    const result = readProject(withoutRoot, referenceSchema);
    expect(result).toMatchObject({
      ok: true,
      findings: [{ rule: 'kernel.root-replaced', objects: [device] }],
      rootReplacement: { object: { id: device, title: 'Broken sample' } },
    });
  });

  it('does the same if the id of the root belongs to something else', () => {
    const files = load('root-line-damaged');
    const other = `{"id":"${device}","type":"function","key":"FN-002","title":"Not the device"}`;
    const mixed = { ...files, [functions]: `${files[functions] ?? ''}${other}\n` };
    const result = readProject(mixed, referenceSchema);
    if (!result.ok) throw new Error(result.problem.code);
    expect(result.graph.object(device)).toMatchObject({ type: 'element', title: 'Broken sample' });
    expect(result.findings).toContainEqual(damagedLine('functions.jsonl', 2, 'id-in-two-files'));
    expect(writeProject(result.graph)[functions]).toContain(other);
  });
});

describe('something else with the id of the root element', () => {
  /** Opens and writes twice more: no second replacement, no further key, the same bytes. */
  function expectStable(written: ProjectFiles): void {
    let files = written;
    for (let round = 0; round < 2; round++) {
      const again = readProject(files, referenceSchema);
      if (!again.ok) throw new Error(again.problem.code);
      expect(again.rootReplacement).toBeUndefined();
      expect(again.graph.notes.rootReplaced).toBe(false);
      files = writeProject(again.graph);
      expect(files).toEqual(written);
    }
  }

  it('root-id-in-two-files: the line of the element counts', () => {
    const { files, graph, findings, written, rootReplacement } = open('root-id-in-two-files');
    expect(findings).toEqual([damagedLine('functions.jsonl', 2, 'id-in-two-files')]);
    expect(rootReplacement).toBeUndefined();
    expect(graph.object(device)).toMatchObject({ key: 'EL-001', title: 'Device' });
    expect(graph.links()).toHaveLength(5);
    expect(written).toEqual(files);
    expectStable(written);
  });

  it('root-id-elsewhere: the replacement is made once and counts from then on', () => {
    const { files, graph, findings, written, rootReplacement } = open('root-id-elsewhere');
    expect(findings).toMatchObject([
      { rule: 'kernel.root-replaced', objects: [device] },
      damagedLine('functions.jsonl', 2, 'id-in-two-files'),
    ]);
    expect(rootReplacement?.object).toMatchObject({ key: 'EL-005', title: 'Broken sample' });
    expect(graph.links()).toHaveLength(5);
    expect(written[functions]).toBe(files[functions]);
    expectStable(written);
  });

  it('root-id-on-link: the line of the element counts', () => {
    const { files, graph, findings, written, rootReplacement } = open('root-id-on-link');
    expect(findings).toEqual([damagedLine('links.jsonl', 6, 'id-in-two-files')]);
    expect(rootReplacement).toBeUndefined();
    expect(graph.object(device)).toMatchObject({ key: 'EL-001', title: 'Device' });
    expect(graph.links()).toHaveLength(5);
    expect(written).toEqual(files);
    expectStable(written);
  });

  it('a second line in the same file: the first one counts', () => {
    const files = load('root-id-in-two-files');
    const second = `{"id":"${device}","type":"element","key":"EL-009","title":"Second"}`;
    const twice = { ...files, [elements]: `${files[elements] ?? ''}${second}\n` };
    const result = readProject(twice, referenceSchema);
    if (!result.ok) throw new Error(result.problem.code);
    expect(result.graph.object(device)?.title).toBe('Device');
    expect(result.findings).toEqual([
      damagedLine('elements.jsonl', 5, 'duplicate-id'),
      damagedLine('functions.jsonl', 2, 'id-in-two-files'),
    ]);
    expect(writeProject(result.graph)).toEqual(twice);
    expectStable(twice);
  });

  it('a damaged line of the root and a link with its id', () => {
    const files = load('root-id-on-link');
    const damaged = (files[elements] ?? '').replace('"title":"Device"', '"title":"Dev');
    const result = readProject({ ...files, [elements]: damaged }, referenceSchema);
    if (!result.ok) throw new Error(result.problem.code);
    expect(result.rootReplacement?.object).toMatchObject({ key: 'EL-005' });
    expectStable(writeProject(result.graph));
  });
});

it('duplicate-key: both objects are loaded, one warning names them', () => {
  const { graph, findings, files, written } = open('duplicate-key');
  expect(findings).toEqual([
    {
      rule: 'kernel.duplicate-key',
      severity: 'warning',
      objects: [board, sensor],
      message: { key: 'finding.duplicate-key', params: { key: 'EL-002' } },
    },
  ]);
  expect(graph.objects('element')).toHaveLength(4);
  expect(written).toEqual(files);
});

describe('files that are not written strictly', () => {
  // All three hold the same project as the others, without damage.
  const strict = ((): ProjectFiles => {
    const { files } = open('dangling-link');
    const kept = linesOf(files, links).filter((_, index) => index !== 1);
    return { ...files, [links]: `${kept.join('\n')}\n` };
  })();

  it.each(['wrong-order', 'crlf', 'byte-order-mark'])(
    '%s: is loaded without a finding and becomes strict when written',
    (name) => {
      const { files, findings, written } = open(name);
      expect(files).not.toEqual(strict);
      expect(findings).toEqual([]);
      expect(written).toEqual(strict);
      expect(written[requirements]).toMatch(/^{"id":".{26}","type":"requirement","key":"REQ-001"/);
    },
  );
});

describe('a project that does not open', () => {
  it.each([
    ['newer-format', 'newer-format'],
    ['project-not-json', 'unreadable-file'],
  ])('%s: gives the reason and no model', (name, code) => {
    expect(readProject(load(name), referenceSchema)).toEqual({
      ok: false,
      problem: {
        code,
        file: 'project.json',
        message: { key: `error.open-project.${code}`, params: { file: 'project.json' } },
      },
    });
  });

  it.each([
    ['formatVersion 0', { formatVersion: 0 }, 'invalid-project'],
    ['no format version', { formatVersion: null }, 'invalid-project'],
    ['no valid id', { id: 'x' }, 'invalid-project'],
    ['no root', { root: null }, 'invalid-project'],
  ])('%s', (_name, change, code) => {
    const files = load('dangling-link');
    const project = JSON.parse(files['project.json'] ?? '') as object;
    const changed = { ...files, 'project.json': JSON.stringify({ ...project, ...change }) };
    expect(readProject(changed, referenceSchema)).toMatchObject({ ok: false, problem: { code } });
  });

  it.each(['project.json', 'schema.json'])('%s holds something that would get lost', (file) => {
    const files = load('dangling-link');
    for (const field of ['"x":1,"x":2', '"x":[{"y":1,"\\u0079":2}]', '"x":9007199254740993.0']) {
      const comma = files[file] === '{}\n' ? '' : ',';
      const changed = { ...files, [file]: (files[file] ?? '').replace('{', `{${field}${comma}`) };
      expect(readProject(changed, referenceSchema)).toMatchObject({
        problem: { code: 'unreadable-file', file },
      });
    }
  });

  it.each(['project.json', 'schema.json'])('%s is missing or damaged', (file) => {
    const others = without(load('dangling-link'), file);
    expect(readProject(others, referenceSchema)).toMatchObject({
      problem: { code: 'missing-file', file },
    });
    expect(readProject({ ...others, [file]: '[]' }, referenceSchema)).toMatchObject({
      problem: { code: 'unreadable-file', file },
    });
  });
});
