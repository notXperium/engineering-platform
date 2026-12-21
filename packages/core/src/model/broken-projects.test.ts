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
