// Fields that only the module of a type sets (01-datenschema.md, section 12),
// at the artifact, which has nothing else among its properties.

import {
  createFixedClock,
  createFixedIds,
  fixedId,
  loadEdgeCases,
  openProject,
  referenceSchema,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createGraph } from '../../model/index.ts';
import { at, Bench, benchId, benchProject } from '../test-bench.ts';

const createBench = (graph = openProject(loadEdgeCases())): Bench =>
  new Bench(graph, { clock: createFixedClock(), ids: createFixedIds() });
const idOf = (bench: Bench, key: string): string => bench.graph.objectsWithKey(key)[0]?.id ?? '';

const readOnly = (...fields: readonly string[]) => ({
  code: 'read-only',
  message: { key: 'error.read-only.managed-field', params: { field: fields[0] } },
  issues: fields.map((path) => ({ path, code: 'managed-field' })),
});

describe('object.create', () => {
  it('makes no artifact', () => {
    const bench = createBench();
    const artifact = { type: 'artifact', title: 'case.step' };
    expect(bench.refusal('object.create', artifact)).toMatchObject(readOnly('title'));
    const props = { kind: 'url', url: 'https://example.com', other: 1 };
    expect(bench.refusal('object.create', { ...artifact, props })).toMatchObject(
      readOnly('title', 'props.kind', 'props.url'),
    );
  });
});

describe('object.update', () => {
  it.each([
    [{ title: 'Other' }, ['title']],
    [{ title: null }, ['title']],
    [{ props: { path: 'files/other.step' } }, ['props.path']],
    [{ props: { url: 'https://example.com' } }, ['props.url']],
    [{ props: { hash: null }, description: 'Other' }, ['props.hash']],
    [
      { props: null },
      ['kind', 'path', 'size', 'hash', 'url', 'members'].map((name) => `props.${name}`),
    ],
  ])('does not set %j at an artifact', (patch, fields) => {
    const bench = createBench();
    const id = idOf(bench, 'FILE-001');
    const commands = [{ name: 'object.update', input: { id, patch } }];
    for (const refused of [
      bench.refusal('object.update', { id, patch }),
      bench.refusal('batch', { commands }),
    ]) {
      expect(refused).toMatchObject(readOnly(...fields));
      expect(refused.issues).toHaveLength(fields.length);
    }
  });

  it('sets its description and its variants', () => {
    const bench = createBench();
    const id = idOf(bench, 'FILE-001');
    const [variant] = bench.graph.objects('variant');
    const patch = { description: 'For the back.', variants: [variant?.id ?? ''] };
    bench.run('object.update', { id, patch });
    expect(bench.graph.object(id)).toMatchObject(patch);
    bench.undo();
    expect(bench.files()).toEqual(createBench().files());
  });

  it('sets a title and properties where no module has claimed them', () => {
    const bench = createBench(benchProject(referenceSchema));
    bench.run('object.update', { id: at.board, patch: { title: 'X', props: { label: 'Y' } } });
    expect(bench.graph.object(at.board)).toMatchObject({ title: 'X', props: { label: 'Y' } });
  });
});

describe('object.delete', () => {
  it('deletes an artifact with its links', () => {
    const bench = createBench();
    const before = bench.files();
    const id = idOf(bench, 'FILE-001');
    const links = bench.graph.linksOf(id);
    expect(links.length).toBeGreaterThan(2);
    expect(bench.run('object.delete', { ids: [id] }).result).toEqual({ links: links.length });
    expect(bench.graph.object(id)).toBeUndefined();
    expect(links.filter((link) => bench.graph.link(link.id))).toEqual([]);
    bench.undo();
    expect(bench.files()).toEqual(before);
  });

  it('deletes one that is faulty, too', () => {
    const { schema, project } = benchProject(referenceSchema);
    const faulty = { id: benchId(900), type: 'artifact', props: { path: 7, url: '' } };
    const root = { id: project.root, type: 'element', key: 'EL-001', title: 'Device' };
    const bench = createBench(createGraph({ schema, project, objects: [root, faulty] }));
    bench.run('object.delete', { ids: [benchId(900)] });
    expect(bench.graph.objects('artifact')).toEqual([]);
    bench.undo();
    expect(bench.graph.object(benchId(900))).toMatchObject({ props: { path: 7 } });
  });
});

describe('a link to a file', () => {
  const link = (bench: Bench, more: object) => ({
    type: 'has-file',
    source: idOf(bench, 'EL-003'),
    target: idOf(bench, 'FILE-002'),
    ...more,
  });

  it('needs a role', () => {
    const bench = createBench();
    const required = { code: 'constraint', issues: [{ code: 'required', path: 'props.role' }] };
    expect(bench.refusal('link.create', link(bench, {}))).toMatchObject(required);
    const wrong = bench.refusal('link.create', link(bench, { props: { role: 'copy' } }));
    expect(wrong).toMatchObject({ issues: [{ code: 'unknown-choice', path: 'props.role' }] });
    bench.run('link.create', link(bench, { id: fixedId(77), props: { role: 'document' } }));
    bench.run('link.update', { id: fixedId(77), patch: { props: { role: 'export' } } });
    expect(bench.graph.link(fixedId(77))?.props).toEqual({ role: 'export' });
    expect(
      bench.refusal('link.update', { id: fixedId(77), patch: { props: { role: null } } }),
    ).toMatchObject(required);
  });

  it('comes from anything but a view or a variant, and ends at a file', () => {
    const bench = createBench();
    const [view] = bench.graph.objects('view');
    const props = { role: 'original' };
    for (const ends of [{ source: view?.id }, { target: idOf(bench, 'EL-002') }]) {
      expect(bench.refusal('link.create', link(bench, { props, ...ends }))).toMatchObject({
        issues: [{ code: 'forbidden-ends' }],
      });
    }
  });
});
