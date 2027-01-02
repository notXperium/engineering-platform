// Self-test of the checker. Each case changes a copy of the sample project and
// states what the checker must report. Run: node src/selftest.ts (or pnpm test).
// Exit code 1 if any case fails.

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonLink, canonObject, canonProject, serializeLines, serializePretty, stringifyCompact } from './canonical.ts';
import { checkFiles, checkJunctionLayout, checkProject, checkSchema, type NodeLayout } from './check.ts';
import { TYPES, type TypeDef } from './schema.ts';

type Rec = Record<string, unknown>;

const here = dirname(fileURLToPath(import.meta.url));
const sample = join(here, '../../../docs/handmodell/projekt');
const failures: string[] = [];
let passed = 0;

function expect(name: string, ok: boolean, detail: string): void {
  if (ok) passed++;
  else failures.push(`${name}: ${detail}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
}

// Runs the checker on a copy of the sample project after `change` has edited it.
function withCopy(change: (dir: string) => void): { errors: string[]; hints: string[] } {
  const dir = mkdtempSync(join(tmpdir(), 'handmodell-selftest-'));
  try {
    cpSync(sample, dir, { recursive: true });
    change(dir);
    return checkProject(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const dataFile = (dir: string, name: string): string => join(dir, '.platform/data', `${name}.jsonl`);
const editText = (path: string, edit: (text: string) => string): void => writeFileSync(path, edit(readFileSync(path, 'utf8')));
const readRecords = (path: string): Rec[] =>
  readFileSync(path, 'utf8')
    .split('\n')
    .filter((l) => l !== '')
    .map((l) => JSON.parse(l) as Rec);

// Ids of the sample objects by key or title.
const sampleObjects = ['elements', 'interfaces', 'functions', 'variants'].flatMap((f) => readRecords(dataFile(sample, f)));
const idOf = (keyOrTitle: string): string => {
  const found = sampleObjects.find((o) => o.key === keyOrTitle || o.title === keyOrTitle);
  if (!found) throw new Error(`not in sample: ${keyOrTitle}`);
  return String(found.id);
};

const notCanonical = (errors: string[], file: string): boolean => errors.some((e) => e.startsWith(`data/${file}`) && e.includes('deterministischer Schreibweise'));
const duplicates = (errors: string[]): string[] => errors.filter((e) => e.includes('doppelt'));

// --- 0. The sample itself is valid -----------------------------------------------------------
{
  const report = checkProject(sample);
  expect('sample project is valid', report.errors.length === 0, report.errors.join(' | '));
}

// --- 1. Key order (L16.4): keys that look like integers are ordered by UTF-16 code units ------
{
  const written = stringifyCompact(canonObject({ id: '01MA83GT24F6G2MSX4D0MRZ9M4', type: 'function', title: 'T', x: { '9': 2, '10': 1 } }));
  expect('writer puts "10" before "9"', written.endsWith('"x":{"10":1,"9":2}}'), written);
  const pretty = serializePretty(canonObject({ id: '01MA83GT24F6G2MSX4D0MRZ9M4', type: 'function', title: 'T', x: { b: 3, '9': 2, '10': 1 } }));
  expect(
    'pretty writer keeps the same order',
    pretty.includes('"x": {\n    "10": 1,\n    "9": 2,\n    "b": 3\n  }'),
    JSON.stringify(pretty),
  );

  // Unknown top-level field with free keys.
  const appendX = (value: string) => (dir: string) =>
    editText(dataFile(dir, 'functions'), (text) => text.replace(/}\n/, `,"x":${value}}\n`));
  const good = withCopy(appendX('{"10":1,"9":2}'));
  expect('{"10":1,"9":2} in an unknown field is canonical', good.errors.length === 0, good.errors.join(' | '));
  const bad = withCopy(appendX('{"9":2,"10":1}'));
  expect('{"9":2,"10":1} in an unknown field is reported', notCanonical(bad.errors, 'functions.jsonl'), bad.errors.join(' | '));

  // Free keys inside props (unknown property of a note; "data" sorts before "date").
  const addProp = (value: string) => (dir: string) =>
    editText(dataFile(dir, 'notes'), (text) => text.replace('"props":{"date"', `"props":{"data":${value},"date"`));
  const goodProp = withCopy(addProp('{"10":1,"9":2}'));
  expect('{"10":1,"9":2} in props is canonical', goodProp.errors.length === 0, goodProp.errors.join(' | '));
  const badProp = withCopy(addProp('{"9":2,"10":1}'));
  expect('{"9":2,"10":1} in props is reported', notCanonical(badProp.errors, 'notes.jsonl'), badProp.errors.join(' | '));

  // A key "__proto__" read from a file stays an ordinary key.
  const proto = withCopy(addProp('{"__proto__":1}'));
  expect('key "__proto__" is kept as a key', proto.errors.length === 0, proto.errors.join(' | '));
}

// --- 2. Duplicate links only with overlapping variants (L8a) --------------------------------
{
  const v3 = idOf('3-pin battery');
  const v2 = idOf('2-pin battery');
  let next = 0;
  const newId = (): string => `7${'Z'.repeat(22)}${String(next++).padStart(3, '0')}`;
  const addLinks = (extra: Array<{ type: string; source: string; target: string; variants?: string[] }>) => (dir: string) => {
    const path = dataFile(dir, 'links');
    const records = [...readRecords(path), ...extra.map((l) => ({ id: newId(), ...l }))];
    writeFileSync(path, serializeLines(records.map(canonLink)));
  };
  const uart = idOf('UART');
  const dac = idOf('Audio DAC');
  const i2s = idOf('I2S audio');
  const esp32 = idOf('ESP32 module');
  const mass = idOf('Expose the SD card as USB mass storage');
  const update = idOf('Update firmware over USB');
  const cases: Array<[string, Array<{ type: string; source: string; target: string; variants?: string[] }>, number]> = [
    ['same ends, no variants: duplicate', [{ type: 'connects', source: i2s, target: esp32 }], 1],
    ['separate variant sets: allowed', [{ type: 'connects', source: uart, target: dac, variants: [v3] }, { type: 'connects', source: uart, target: dac, variants: [v2] }], 0],
    ['overlapping variant sets: duplicate', [{ type: 'connects', source: uart, target: dac, variants: [v3] }, { type: 'connects', source: uart, target: dac, variants: [v2, v3] }], 1],
    ['one without, one with variants: duplicate', [{ type: 'connects', source: uart, target: dac }, { type: 'connects', source: uart, target: dac, variants: [v2] }], 1],
    ['symmetric type, reversed direction: duplicate', [{ type: 'relates-to', source: update, target: mass }], 1],
    ['symmetric type, reversed, with variants against one without: duplicate', [{ type: 'relates-to', source: update, target: mass, variants: [v3] }], 1],
    [
      'symmetric type, reversed, separate variant sets: allowed',
      [{ type: 'relates-to', source: esp32, target: dac, variants: [v3] }, { type: 'relates-to', source: dac, target: esp32, variants: [v2] }],
      0,
    ],
  ];
  for (const [name, extra, expected] of cases) {
    const report = withCopy(addLinks(extra));
    const found = duplicates(report.errors);
    const others = report.errors.filter((e) => !e.includes('doppelt'));
    expect(`L8a ${name}`, found.length === expected && others.length === 0, `expected ${expected} duplicate(s), got: ${report.errors.join(' | ') || 'none'}`);
  }
}

// --- 3. Currency in project.json (L16.9) -------------------------------------------------------
{
  const project = (dir: string): string => join(dir, '.platform/project.json');
  const insert = (before: string, value: string) => (dir: string) =>
    editText(project(dir), (text) => text.replace(`  "${before}"`, `  "currency": ${value},\n  "${before}"`));
  const usd = withCopy(insert('counters', '"USD"'));
  expect('currency "USD" after phases is valid and canonical', usd.errors.length === 0, usd.errors.join(' | '));
  const eur = withCopy(insert('counters', '"EUR"'));
  expect('currency "EUR" (the default) is left out when written', eur.errors.some((e) => e.startsWith('project.json: nicht in deterministischer')), eur.errors.join(' | '));
  const lower = withCopy(insert('counters', '"usd"'));
  expect('currency "usd" is rejected', lower.errors.some((e) => e.startsWith('project.json:') && e.includes('currency')), lower.errors.join(' | '));
  const early = withCopy(insert('root', '"USD"'));
  expect('currency before root is not in the fixed field order', early.errors.some((e) => e.startsWith('project.json: nicht in deterministischer')), early.errors.join(' | '));
}

// --- 4. Knotenpunkt position (L9) -----------------------------------------------------------
{
  // root contains A (placed, 100 x 100) and B (placed, size assumed); bus has ends a1, a2 (in A) and b1 (in B).
  const parentOf = new Map([
    ['A', 'root'],
    ['B', 'root'],
    ['a1', 'A'],
    ['a2', 'A'],
    ['b1', 'B'],
  ]);
  const ends = new Map([['bus', ['a1', 'a2', 'b1']]]);
  const base: Record<string, NodeLayout> = { A: { x: 0, y: 0, w: 100, h: 100 }, B: { x: 300, y: 0 } };
  const at = (x: number, y: number) => checkJunctionLayout({ ...base, bus: { x, y } }, ends, parentOf).length;
  expect('point on a sub-box is reported', at(50, 50) === 1, String(at(50, 50)));
  expect('point on a sub-box with assumed size is reported', at(350, 30) === 1, String(at(350, 30)));
  expect('point in free area is accepted', at(200, 50) === 0, String(at(200, 50)));
  const twoEnds = checkJunctionLayout({ ...base, bus: { x: 50, y: 50 } }, new Map([['bus', ['a1', 'b1']]]), parentOf);
  expect('an interface with two ends has no point', twoEnds.length === 0, String(twoEnds.length));
  // Put the I2C bus of the sample back where it was before L9: on the mainboard.
  const i2c = idOf('I2C bus');
  const old = withCopy((dir) => {
    const path = join(dir, '.platform/data/views.jsonl');
    const views = readRecords(path).map((v) => {
      const nodes = (v.props as Rec).nodes as Record<string, NodeLayout> | undefined;
      if (nodes?.[i2c]) nodes[i2c] = { x: 300, y: 90 };
      return v;
    });
    writeFileSync(path, serializeLines(views.map(canonObject)));
  });
  expect('old I2C position on the mainboard is reported', old.errors.some((e) => e.includes('Knotenpunkt') && e.includes('EL-002')), old.errors.join(' | '));
}

// --- 5. Files: format version 2 (01-datenschema.md, sections 7.9, 8, 9.2 and 12) ----------------
{
  const project = (dir: string): string => join(dir, '.platform/project.json');
  const version = (number: number) =>
    withCopy((dir) => editText(project(dir), (text) => text.replace(/"formatVersion": \d+/, `"formatVersion": ${number}`)));
  expect('format version 2 is the one that is valid', version(2).errors.length === 0, version(2).errors.join(' | '));
  for (const other of [1, 3]) expect(`format version ${other} is reported`, version(other).errors.some((e) => e.includes('formatVersion')), 'not reported');

  const fileId = `7${'Z'.repeat(21)}F001`;
  const linkId = `7${'Z'.repeat(21)}F002`;
  const hash = `sha256:${'0a'.repeat(32)}`;
  const file = { kind: 'file', path: 'files/mechanical/case.step', size: 0, hash };
  // The sample with one artifact more, and a link to it from the element EL-002.
  const withFile = (props: Rec, more: Rec = {}, link: Rec = { props: { role: 'original' } }) =>
    withCopy((dir) => {
      const title = typeof props.path === 'string' ? props.path.split('/').at(-1) : 'Shop';
      const path = dataFile(dir, 'artifacts');
      const artifact = { id: fileId, type: 'artifact', key: 'FILE-900', title, props, ...more };
      const old = existsSync(path) ? readRecords(path) : [];
      writeFileSync(path, serializeLines([...old, artifact].map(canonObject)));
      const record = { id: linkId, type: 'has-file', source: idOf('EL-002'), target: fileId, ...link };
      writeFileSync(dataFile(dir, 'links'), serializeLines([...readRecords(dataFile(dir, 'links')), record].map(canonLink)));
      editText(project(dir), (text) => serializePretty(canonProject({ ...JSON.parse(text), counters: { ...JSON.parse(text).counters, FILE: 900 } })));
    }).errors;
  const none = (name: string, errors: string[]): void => expect(name, errors.length === 0, errors.join(' | '));
  const one = (name: string, errors: string[], part: string): void =>
    expect(name, errors.length === 1 && errors[0]!.includes(part), `expected "${part}", got: ${errors.join(' | ') || 'none'}`);

  const members = [{ hash, path: 'files/a', size: 0 }];
  none('a file with a link and its role is valid', withFile(file));
  for (const kind of ['url', 'cloud', 'repo']) none(`an artifact of the kind ${kind} is valid`, withFile({ kind, url: 'https://example.com' }));
  none('an artifact of the kind bundle is valid', withFile({ kind: 'bundle', path: 'files/a', members }));
  one('an unknown kind is reported', withFile({ ...file, kind: 'folder' }), 'kind');
  one('a size below zero is reported', withFile({ ...file, size: -1 }), 'size');
  one('a file without its hash is reported', withFile({ ...file, hash: undefined }), 'props.hash fehlt');
  one('a file with an address is reported', withFile({ ...file, url: 'https://example.com' }), 'props.url gehoert nicht');
  one('a hash of another form is reported', withFile({ ...file, hash: 'md5:0' }), 'sha256');
  one('a path outside of files/ is reported', withFile({ ...file, path: 'case.step' }), 'files/');
  one('another scheme of an address is reported', withFile({ kind: 'url', url: 'ftp://example.com' }), 'https://');
  one('a title that is not the file name is reported', withFile(file, { title: 'Case' }), 'Dateiname');

  one('an address with nothing behind it is reported', withFile({ kind: 'url', url: 'https://' }), 'keine Adresse');

  // What lies below files/ is what the artifacts say.
  const filesAfter = (change: (dir: string) => void): string[] => {
    let errors: string[] = [];
    withCopy((dir) => {
      change(dir);
      errors = checkFiles(dir);
    });
    return errors;
  };
  const front = (dir: string): string => join(dir, 'files/mechanical/case-front.step');
  none('the files of the sample are those of its artifacts', filesAfter(() => {}));
  one('a file of the same size with another content is reported', filesAfter((dir) => editText(front(dir), (text) => text.replace('BREP', 'brep'))), 'Hash');
  expect('a file of another size is reported', filesAfter((dir) => editText(front(dir), (text) => `${text} `)).some((e) => e.includes('Bytes')), 'not reported');
  one('a missing file is reported', filesAfter((dir) => rmSync(front(dir))), 'fehlt');
  one('a file without an artifact is reported', filesAfter((dir) => writeFileSync(join(dir, 'files/other.txt'), 'x')), 'kein Artefakt');

  one('has-file without a role is reported', withFile(file, {}, {}), 'props');
  one('has-file with an unknown role is reported', withFile(file, {}, { props: { role: 'copy' } }), 'role');
  one('has-file to an element is reported', withFile(file, {}, { target: idOf('EL-003'), props: { role: 'original' } }), 'nicht erlaubt');

  const layers = (value: string[]) =>
    withCopy((dir) => {
      const views = readRecords(dataFile(dir, 'views')).map((v) => ((v.props as Rec).kind === 'graph' ? { ...v, props: { ...(v.props as Rec), layers: value } } : v));
      writeFileSync(dataFile(dir, 'views'), serializeLines(views.map(canonObject)));
    }).errors;
  none('the layer "files" is valid', layers(['files', 'functions']));
  one('an unknown layer is reported', layers(['folders']), 'layers');

  const artifact = TYPES.find((type) => type.id === 'artifact')!;
  none('the schema is sound', checkSchema(TYPES));
  const changed = (change: Partial<TypeDef>): string[] => checkSchema([{ ...artifact, ...change }]);
  const prop = (def: TypeDef['props'][string]): string[] => changed({ props: { ...artifact.props, size: def } });
  one('managed: a field that does not exist is reported', changed({ managed: ['title', 'props.color'] }), 'props.color');
  one('format: one that nobody knows is reported', prop({ type: 'integer', format: 'miles' } as never), 'Darstellung');
  one('format: one on a text is reported', prop({ type: 'string', format: 'bytes' } as never), 'Darstellung');
  one('hidden: a field that must be there but is never seen is reported', prop({ type: 'integer', hidden: true, required: true }), 'nirgends');
  expect(
    'hidden are exactly the hash and the members',
    Object.entries(artifact.props).filter(([, def]) => def.hidden).map(([name]) => name).join() === 'hash,members',
    JSON.stringify(artifact.props),
  );
}

console.log(`\n${passed} bestanden, ${failures.length} fehlgeschlagen.`);
if (failures.length > 0) {
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
