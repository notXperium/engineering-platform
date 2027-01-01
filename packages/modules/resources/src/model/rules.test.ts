import { evaluateRules, normalizeObject, type JsonObject } from '@platform/core/model';
import { fixedId, loadEdgeCases, openProject } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { faultyFields, resourcesModel } from './index.ts';

const graph = openProject(loadEdgeCases());
const hash = `sha256:${'0a'.repeat(32)}`;
const file = { kind: 'file', path: 'files/a.step', size: 1, hash };

const artifact = (props: JsonObject, title = 'a.step') =>
  normalizeObject(graph.schema, {
    id: fixedId(900),
    type: 'artifact',
    key: 'FILE-2000',
    title,
    props,
  });
const findings = (props: JsonObject, title?: string) =>
  evaluateRules(graph.with({ putObjects: [artifact(props, title)] }), resourcesModel.rules ?? []);

const faulty = {
  rule: 'resources.artifact-fields',
  severity: 'problem',
  objects: [fixedId(900)],
  message: { key: 'finding.artifact-fields' },
};

describe('resources.artifact-fields', () => {
  it('finds nothing at an artifact of each kind', () => {
    expect(graph.objects('artifact').map(({ props }) => (props as JsonObject)['kind'])).toEqual([
      'file',
      'url',
      'cloud',
      'bundle',
      'repo',
    ]);
    expect(evaluateRules(graph, resourcesModel.rules ?? [])).toEqual([]);
    expect(findings(file)).toEqual([]);
    expect(findings({ ...file, size: 0, unknown: 1 })).toEqual([]);
  });

  it.each<[string, JsonObject, readonly string[]]>([
    ['no path', { ...file, path: null }, ['path']],
    ['no size', { ...file, size: null }, ['size']],
    ['no hash', { ...file, hash: null }, ['hash']],
    ['nothing but its kind', { kind: 'file' }, ['path', 'size', 'hash']],
    ['a web link without an address', { kind: 'url' }, ['url']],
    ['a cloud document without an address', { kind: 'cloud' }, ['url']],
    ['a repository without an address', { kind: 'repo' }, ['url']],
    ['a bundle without members', { kind: 'bundle', path: 'files/a' }, ['members']],
    ['a file with an address', { ...file, url: 'https://example.com' }, ['url']],
    [
      'a web link with a path',
      { kind: 'url', url: 'https://example.com', path: 'files/a' },
      ['path'],
    ],
    ['a path that leads out', { ...file, path: 'files/../a' }, ['path']],
    ['a path that is a number', { ...file, path: 7 }, ['path']],
    ['a hash of another kind', { ...file, hash: 'md5:0123' }, ['hash']],
    ['a hash in capitals', { ...file, hash: hash.toUpperCase() }, ['hash']],
    ['an address that runs something', { kind: 'url', url: 'javascript:alert(1)' }, ['url']],
  ])('finds %s', (_, props, fields) => {
    expect(faultyFields(artifact(props))).toEqual(fields);
    expect(findings(props)).toEqual([faulty]);
  });

  it('leaves an unknown kind to the rule for faulty fields, but takes it as faulty', () => {
    for (const props of [{}, { ...file, kind: 'folder' }]) {
      expect(findings(props)).toEqual([]);
      expect(faultyFields(artifact(props))).toEqual(['kind']);
    }
  });
});

describe('resources.path-too-long', () => {
  const path = (length: number) => `files/${'a/'.repeat(60)}`.padEnd(length, 'b');

  it('finds a path of more than 150 characters', () => {
    expect(findings({ ...file, path: path(150) })).toEqual([]);
    expect(findings({ ...file, path: path(151) }, 'x')).toEqual([
      {
        rule: 'resources.path-too-long',
        severity: 'warning',
        objects: [fixedId(900)],
        message: { key: 'finding.path-too-long', params: { name: 'x' } },
      },
    ]);
  });

  it('counts for a bundle as well, and for nothing without a path', () => {
    const bundle = { kind: 'bundle', path: path(200), members: [{ hash, path: 'a', size: 1 }] };
    expect(findings(bundle).map(({ rule }) => rule)).toEqual(['resources.path-too-long']);
    const url = `https://example.com/${'a'.repeat(300)}`;
    expect(findings({ kind: 'url', url })).toEqual([]);
  });
});

describe('the schema', () => {
  it('gives every property of an artifact to the module, and its title', () => {
    const [type] = resourcesModel.types ?? [];
    const props = Object.keys(type?.props ?? {}).map((name) => `props.${name}`);
    expect([...(type?.managed ?? [])].sort()).toEqual(['title', ...props].sort());
  });
});
