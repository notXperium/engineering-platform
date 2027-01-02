import type { ChangeSet } from '@platform/core/engine';
import { propsOf, writeProject } from '@platform/core/model';
import { CommandBench, fixedId, loadSampleWithoutFiles, openProject } from '@platform/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { emptyMemory, faultyFields, knownFiles, reconcile } from '../model/index.ts';
import { resourcesEngine } from './index.ts';

let bench: CommandBench;
beforeEach(() => {
  bench = new CommandBench({
    graph: openProject(loadSampleWithoutFiles()),
    commands: resourcesEngine.commands ?? [],
  });
});

const hashOf = (digit: string): string => `sha256:${digit.repeat(64)}`;
const front = { path: 'files/mechanical/case-front.step', size: 655360, hash: hashOf('9') };
const shop = { title: 'Shop', url: 'https://example.com/shop' };
/** One of each, made with the commands. */
const register = (id = fixedId(800), file: object = front) => {
  bench.run('artifact.register', { ...file, id });
  return id;
};
const addReference = (id = fixedId(801)) => {
  bench.run('artifact.addReference', { ...shop, id });
  return id;
};
/** As it stands in its file. */
const lines = (): string | undefined => writeProject(bench.graph)['data/artifacts.jsonl'];
/** No command leaves a file that has fields of another kind, or another name than its path. */
const expectFile = (id: string): void => {
  const file = bench.graph.object(id);
  if (!file) throw new Error('No file');
  expect(faultyFields(file)).toEqual([]);
  const { path } = propsOf(file);
  expect(file.title).toBe(typeof path === 'string' && path.split('/').at(-1));
};

/** Forms of an input that no command with these fields takes. */
const wrongContent = [
  ['a size below zero', { size: -1 }, 'size'],
  ['a size that is no whole number', { size: 1.5 }, 'size'],
  ['a size that is a text', { size: '1' }, 'size'],
  ['a hash without its kind', { hash: '9'.repeat(64) }, 'hash'],
  ['a hash that is too short', { hash: 'sha256:99' }, 'hash'],
  ['a hash in capitals', { hash: hashOf('A') }, 'hash'],
  ['a hash with more behind it', { hash: `${hashOf('9')}\n` }, 'hash'],
] as const;

/** One for each of the rules in 01-datenschema.md, section 7.9, rule 4. */
const wrongPaths = [
  ['case.step', 'path-outside'],
  ['files/', 'path-outside'],
  ['files/a\u0308.step', 'path-not-normal'],
  ['files//case.step', 'path-empty-name'],
  ['files/./case.step', 'path-relative'],
  ['files/../case.step', 'path-relative'],
  ['files/ case.step', 'path-space-at-edge'],
  ['files/case.step ', 'path-space-at-edge'],
  ['files/case.', 'path-dot-at-end'],
  ...[...'<>:"|?*\\', '\u0000', '\u001f', '\u007f'].map(
    (character) => [`files/a${character}b`, 'path-forbidden-character'] as const,
  ),
  ['files/CON', 'path-reserved-name'],
  ['files/lpt9.step', 'path-reserved-name'],
  [`files/${'ä'.repeat(128)}`, 'path-name-too-long'],
] as const;

describe('artifact.register', () => {
  it('takes in a file, named like the last part of its path', () => {
    const { result, changeSet } = bench.run('artifact.register', front);
    expect(result).toEqual({ id: fixedId(1), key: 'FILE-001' });
    expectFile(fixedId(1));
    expect(lines()).toBe(
      `{"id":"${fixedId(1)}","type":"artifact","key":"FILE-001","title":"case-front.step","props":{"hash":"${front.hash}","kind":"file","path":"files/mechanical/case-front.step","size":655360}}\n`,
    );
    expect(changeSet).toMatchObject({
      origin: 'user',
      label: { key: 'command.artifact.register', params: { name: 'case-front.step' } },
    });
  });

  it('takes an identifier, and a file without content', () => {
    register(fixedId(77), { ...front, size: 0 });
    expect(propsOf(bench.find('FILE-001'))).toMatchObject({ size: 0 });
    expect(bench.find('FILE-001').id).toBe(fixedId(77));
  });

  it('takes a second artifact with the same path', () => {
    const [first, second] = [register(fixedId(800)), register(fixedId(801))];
    for (const id of [first, second]) expectFile(id);
    expect(bench.find('FILE-002').props).toEqual(bench.find('FILE-001').props);
  });

  it.each(wrongPaths)('refuses the path %j', (path, code) => {
    const refused = bench.refusal('artifact.register', { ...front, path });
    expect(refused).toMatchObject({ code: 'invalid-input', issues: [{ code, path: 'path' }] });
  });

  it.each(wrongContent)('refuses %s', (_, wrong, path) => {
    const refused = bench.refusal('artifact.register', { ...front, ...wrong });
    expect(refused).toMatchObject({ code: 'invalid-input', issues: [{ path }] });
  });

  it.each(['path', 'size', 'hash'])('refuses a file without its %s', (field) => {
    const refused = bench.refusal('artifact.register', { ...front, [field]: undefined });
    expect(refused).toMatchObject({
      code: 'invalid-input',
      issues: [{ code: 'missing', path: field }],
    });
  });

  it('refuses a name: the path has it', () => {
    expect(bench.refusal('artifact.register', { ...front, title: 'Case' })).toMatchObject({
      issues: [{ code: 'unknown-field', path: 'title' }],
    });
  });
});

describe('artifact.relink', () => {
  it.each([
    ['files/mechanical/Gehäuse.step', 'command.artifact.rename'],
    ['files/case-front.step', 'command.artifact.move'],
    ['files/other/Gehäuse.step', 'command.artifact.move'],
  ])('enters that the file is at %s now: %s', (path, key) => {
    const id = register();
    const change: ChangeSet = bench.enter('artifact.relink', { id, path });
    expectFile(id);
    expect(propsOf(bench.find('FILE-001'))).toEqual({ kind: 'file', ...front, path });
    expect(change).toMatchObject({
      origin: 'external',
      command: { name: 'artifact.relink', input: { id, path } },
      label: { key, params: { name: path.split('/').at(-1) } },
    });
  });

  it.each([
    ['only the content', front.path, 'command.artifact.update-from-disk'],
    ['the name as well', 'files/mechanical/b.step', 'command.artifact.rename'],
    ['the folder as well', 'files/case-front.step', 'command.artifact.move'],
    ['everything', 'files/b.step', 'command.artifact.move'],
  ])('says what has changed with another content: %s', (_, path, key) => {
    const change = bench.enter('artifact.relink', {
      id: register(),
      path,
      size: 7,
      hash: hashOf('7'),
    });
    expect(change.label).toEqual({ key, params: { name: path.split('/').at(-1) } });
  });

  it('enters another content with it', () => {
    const id = register();
    const content = { path: 'files/b.step', size: 7, hash: hashOf('7') };
    bench.enter('artifact.relink', { id, ...content });
    expectFile(id);
    expect(propsOf(bench.find('FILE-001'))).toEqual({ kind: 'file', ...content });
  });

  it('may use a path that another artifact has', () => {
    const [first, second] = [
      register(fixedId(800)),
      register(fixedId(801), { ...front, path: 'files/b' }),
    ];
    bench.enter('artifact.relink', { id: second, path: front.path });
    expect(bench.graph.object(first)?.title).toBe(bench.graph.object(second)?.title);
  });

  it.each(wrongPaths)('refuses the path %j', (path, code) => {
    const id = register();
    const refused = bench.refusal('artifact.relink', { id, path });
    expect(refused).toMatchObject({ code: 'invalid-input', issues: [{ code, path: 'path' }] });
  });

  it.each(wrongContent)('refuses %s', (_, wrong, path) => {
    const id = register();
    const refused = bench.refusal('artifact.relink', { id, ...front, ...wrong });
    expect(refused).toMatchObject({ code: 'invalid-input', issues: [{ path }] });
  });

  it.each([
    [{ size: 7 }, 'hash'],
    [{ hash: hashOf('7') }, 'size'],
  ])('refuses half of a content: %j', (half, missing) => {
    const refused = bench.refusal('artifact.relink', { id: register(), path: front.path, ...half });
    expect(refused).toMatchObject({
      code: 'invalid-input',
      issues: [{ code: 'missing', path: missing }],
    });
  });
});

describe('artifact.updateFromDisk', () => {
  it('enters another content, and nothing else', () => {
    const id = register();
    const content = { size: 0, hash: hashOf('0') };
    const change = bench.enter('artifact.updateFromDisk', { id, ...content });
    expectFile(id);
    expect(propsOf(bench.find('FILE-001'))).toEqual({ kind: 'file', path: front.path, ...content });
    expect(change).toMatchObject({
      origin: 'external',
      command: { name: 'artifact.updateFromDisk' },
      label: {
        key: 'command.artifact.update-from-disk',
        params: { name: 'case-front.step' },
      },
    });
  });

  // Another name can only come from outside (01-datenschema.md, section 7.9, rule 2).
  it('gives the file its name again, if the title was another one', () => {
    const id = register();
    bench.runWithoutEffect('artifact.relink', { id, path: front.path });
    const graph = bench.graph.with({
      putObjects: [{ ...bench.find('FILE-001'), title: 'Other.step' }],
    });
    bench = new CommandBench({ graph, commands: resourcesEngine.commands ?? [] });
    const change = bench.enter('artifact.updateFromDisk', { id, size: 7, hash: hashOf('7') });
    expectFile(id);
    expect(change.label).toMatchObject({ params: { name: 'case-front.step' } });
  });

  it('changes nothing if the content is the same', () => {
    const { size, hash } = front;
    bench.runWithoutEffect('artifact.updateFromDisk', { id: register(), size, hash });
  });

  it.each(wrongContent)('refuses %s', (_, wrong, path) => {
    const { size, hash } = front;
    const call = { id: register(), size, hash, ...wrong };
    expect(bench.refusal('artifact.updateFromDisk', call)).toMatchObject({
      code: 'invalid-input',
      issues: [{ path }],
    });
  });
});

describe('artifact.addReference', () => {
  it('adds a web link', () => {
    const { result, changeSet } = bench.run('artifact.addReference', shop);
    expect(result).toEqual({ id: fixedId(1), key: 'FILE-001' });
    expect(lines()).toBe(
      `{"id":"${fixedId(1)}","type":"artifact","key":"FILE-001","title":"Shop","props":{"kind":"url","url":"https://example.com/shop"}}\n`,
    );
    expect(changeSet.label).toEqual({ key: 'command.artifact.add-reference' });
  });

  it('adds a document in the cloud, under an identifier that is given', () => {
    const url = 'http://example.com/a';
    bench.run('artifact.addReference', { title: 'Case', url, kind: 'cloud', id: fixedId(77) });
    expect(bench.graph.object(fixedId(77))?.props).toEqual({ kind: 'cloud', url });
  });

  it('takes an address of 2,000 characters, and no longer one', () => {
    const url = 'https://example.com/'.padEnd(2000, 'a');
    bench.run('artifact.addReference', { ...shop, url });
    expect(bench.refusal('artifact.addReference', { ...shop, url: `${url}a` })).toMatchObject({
      code: 'constraint',
      issues: [{ code: 'too-long', path: 'props.url', message: { params: { max: 2000 } } }],
    });
  });

  it.each(wrongAddresses())('refuses the address %j', (url) => {
    expect(bench.refusal('artifact.addReference', { ...shop, url })).toMatchObject({
      code: 'invalid-input',
      issues: [{ code: 'wrong-address', path: 'url' }],
    });
  });

  it.each([
    ['no address', { title: 'Shop' }, 'invalid-input', 'missing', 'url'],
    ['no title', { url: shop.url }, 'invalid-input', 'missing', 'title'],
    ['an empty title', { ...shop, title: '' }, 'constraint', 'required', 'title'],
    ['the kind of a file', { ...shop, kind: 'file' }, 'invalid-input', 'wrong-value', 'kind'],
    ['a repository', { ...shop, kind: 'repo' }, 'invalid-input', 'wrong-value', 'kind'],
    ['a path', { ...shop, path: front.path }, 'invalid-input', 'unknown-field', 'path'],
  ])('refuses %s', (_, input, code, issue, path) => {
    const refused = bench.refusal('artifact.addReference', input);
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});

function wrongAddresses(): readonly string[] {
  return [
    '',
    'example.com',
    'ftp://example.com',
    'file:///etc/passwd',
    'javascript:alert(1)',
    'HTTPS://example.com',
    ' https://example.com',
    'https:/example.com',
    'https://',
  ];
}

describe('artifact.updateReference', () => {
  it.each([
    [{ title: 'Store' }, 'rename-reference'],
    [{ url: 'http://example.org' }, 'update-reference'],
    [{ kind: 'cloud' }, 'update-reference'],
    [{ title: 'Store', url: 'http://example.org', kind: 'cloud' }, 'update-reference'],
  ])('changes %j: %s', (change, label) => {
    const id = addReference();
    const { changeSet } = bench.run('artifact.updateReference', { id, ...change });
    const { title, ...props } = { kind: 'url', ...shop, ...change };
    expect(bench.graph.object(id)).toMatchObject({ title, props });
    expect(Object.keys(propsOf(bench.find('FILE-001')))).toEqual(['kind', 'url']);
    expect(changeSet.label).toEqual({ key: `command.artifact.${label}` });
  });

  it('changes nothing if nothing is given', () => {
    bench.runWithoutEffect('artifact.updateReference', { id: addReference() });
  });

  it.each(wrongAddresses())('refuses the address %j', (url) => {
    const refused = bench.refusal('artifact.updateReference', { id: addReference(), url });
    expect(refused).toMatchObject({ code: 'invalid-input', issues: [{ code: 'wrong-address' }] });
  });

  it('refuses an address that is too long, an empty title and the kind of a file', () => {
    const id = addReference();
    const refused = (change: object) =>
      bench.refusal('artifact.updateReference', { id, ...change });
    const url = 'https://example.com/'.padEnd(2001, 'a');
    expect(refused({ url })).toMatchObject({ issues: [{ code: 'too-long' }] });
    expect(refused({ title: '' })).toMatchObject({ issues: [{ code: 'required' }] });
    expect(refused({ kind: 'file' })).toMatchObject({ issues: [{ code: 'wrong-value' }] });
  });
});

it('what the comparison of the files has found is one late entry of internal commands', () => {
  register(fixedId(800));
  register(fixedId(801), { path: 'files/b.pdf', size: 1, hash: hashOf('1') });
  const artifacts = { [fixedId(800)]: { seen: 1 }, [fixedId(801)]: { seen: 1 } };
  const modified = '2026-12-27T10:00:00Z';
  const { lateEntry } = reconcile(
    knownFiles(bench.graph),
    [
      { ...front, path: 'files/Gehäuse.step', modified, first: 2 },
      { path: 'files/b.pdf', size: 2, hash: hashOf('2'), modified, first: 1 },
    ],
    { ...emptyMemory, scan: 1, artifacts },
  );
  const names = lateEntry.commands.map(({ name }) => name);
  expect(names).toEqual(['artifact.relink', 'artifact.updateFromDisk']);
  const internal = (resourcesEngine.commands ?? []).filter((command) => command.internal);
  expect(internal.map(({ name }) => name)).toEqual(expect.arrayContaining(names));
  const change = bench.enter('batch', { commands: lateEntry.commands });
  expect(change).toMatchObject({ origin: lateEntry.origin, command: { name: 'batch' } });
  for (const id of [fixedId(800), fixedId(801)]) expectFile(id);
  expect(knownFiles(bench.graph)).toMatchObject([
    { id: fixedId(800), path: 'files/Gehäuse.step', size: front.size },
    { id: fixedId(801), path: 'files/b.pdf', size: 2, hash: hashOf('2') },
  ]);
});

describe('each command', () => {
  const calls = {
    'artifact.relink': { path: 'files/b.step' },
    'artifact.updateFromDisk': { size: 1, hash: hashOf('1') },
    'artifact.updateReference': { title: 'X' },
  };

  it.each(['artifact.relink', 'artifact.updateFromDisk'] as const)(
    '%s is for files only',
    (name) => {
      for (const id of [addReference(), bench.find('EL-002').id]) {
        expect(bench.refusal(name, { id, ...calls[name] })).toMatchObject({
          code: 'constraint',
          issues: [{ code: 'not-a-file', path: 'id', objectId: id }],
        });
      }
    },
  );

  it('artifact.updateReference is for web links only', () => {
    for (const id of [register(), bench.find('EL-002').id]) {
      const refused = bench.refusal('artifact.updateReference', { id, title: 'X' });
      expect(refused).toMatchObject({ code: 'constraint', issues: [{ code: 'not-a-web-link' }] });
    }
  });

  it.each(Object.entries(calls))('%s needs something that is there', (name, input) => {
    expect(bench.refusal(name, { id: fixedId(99), ...input })).toMatchObject({
      code: 'not-found',
      issues: [{ code: 'object', path: 'id' }],
    });
  });

  it('is internal exactly if it believes what it is told about a file', () => {
    const internal = (resourcesEngine.commands ?? []).filter((command) => command.internal);
    expect(internal.map(({ name }) => name)).toEqual([
      'artifact.register',
      'artifact.relink',
      'artifact.updateFromDisk',
    ]);
  });
});
