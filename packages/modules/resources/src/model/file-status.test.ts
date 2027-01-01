import { evaluateRules, normalizeObject, type Graph, type JsonObject } from '@platform/core/model';
import { fixedId, hashOfContent, loadEdgeCases, openProject } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  emptyMemory,
  fileFindings,
  fileStatus,
  forgetDeleted,
  knownFiles,
  reconcile,
  resourcesModel,
  scanningStatus,
  type FileStatus,
  type FilesMemory,
  type FoundFile,
} from './index.ts';

const modified = '2026-12-27T10:15:00Z';
const found = (path: string, content: string, extra: Partial<FoundFile> = {}): FoundFile => ({
  path,
  size: content.length,
  hash: hashOfContent(content),
  modified,
  first: 1,
  ...extra,
});

/** Without the artifacts of the sample, and with these files. */
function graphWith(files: Readonly<Record<string, string>>, more: JsonObject = {}): Graph {
  const graph = openProject(loadEdgeCases());
  const artifacts = Object.entries(files).map(([path, content], index) =>
    normalizeObject(graph.schema, {
      id: fixedId(900 + index),
      type: 'artifact',
      key: `FILE-${String(2000 + index)}`,
      title: path.slice(path.lastIndexOf('/') + 1),
      props: {
        kind: 'file',
        path,
        size: content.length,
        hash: hashOfContent(content),
        ...more,
      },
    }),
  );
  const old = graph.objects('artifact').map(({ id }) => id);
  const links = old.flatMap((id) => graph.linksOf(id).map((link) => link.id));
  return graph
    .with({ deleteLinks: links })
    .with({ deleteObjects: old })
    .with({ putObjects: artifacts });
}

const [A, B, C, D, E] = [900, 901, 902, 903, 904].map(fixedId) as [
  string,
  string,
  string,
  string,
  string,
];
const memory: FilesMemory = {
  scan: 5,
  artifacts: Object.fromEntries(
    [A, B, C, D, E].map((id, index) => [id, { seen: 5, fileId: String(index) }]),
  ),
  rejected: {},
};

describe('the state of the files', () => {
  const graph = graphWith({
    'files/present.step': 'present',
    'files/holder.step': 'holder',
    'files/replaced.pdf': 'replaced',
    'files/twin.md': 'twin',
    'files/gone.zip': 'gone',
  });
  const files = [
    found('files/present.step', 'present'),
    found('files/holder-2.step', 'another', { first: 6 }),
    found('files/replaced.pdf', 'new', { first: 6, fileId: '77' }),
    found('files/twin.md', 'twin', { twin: true }),
    found('files/Twin.md', 'other', { twin: true }),
    found('files/aux.c', 'x'),
  ];
  const result = reconcile(knownFiles(graph), files, memory);
  const status = fileStatus(result, { folders: ['files/b', 'files/a'], watching: true });

  it('has each state once, with everything that the window shows of a file', () => {
    expect(status).toEqual({
      scanning: false,
      watching: true,
      folders: ['files/a', 'files/b'],
      missing: [E],
      unclear: [
        {
          artifact: B,
          kind: 'missing',
          candidates: [{ path: 'files/holder-2.step', size: 7, modified }],
        },
        {
          artifact: C,
          kind: 'replaced',
          candidates: [{ path: 'files/replaced.pdf', size: 3, modified, inPlace: true }],
        },
        { artifact: D, kind: 'twin', candidates: [] },
      ],
      unregistered: [
        { path: 'files/Twin.md', size: 5, modified, problem: 'twin' },
        { path: 'files/aux.c', size: 1, modified, problem: 'name' },
        // A candidate that is not in place can also be added on its own.
        { path: 'files/holder-2.step', size: 7, modified },
        { path: 'files/twin.md', size: 4, modified, problem: 'twin' },
      ],
    });
  });

  it('holds nothing but paths below "files", and nothing that a message cannot carry', () => {
    expect(JSON.parse(JSON.stringify(status))).toEqual(status);
    const paths: string[] = [];
    JSON.stringify(status, (_, value: unknown) => {
      if (typeof value === 'string' && value.includes('/')) paths.push(value);
      return value;
    });
    expect(paths.length).toBeGreaterThan(6);
    for (const path of paths) expect(path).toMatch(/^files\/[^\\:]+$/);
  });

  it('shows five candidates at most', () => {
    const many = Array.from({ length: 9 }, (_, index) =>
      found(`files/holder-${String(index)}.step`, 'x', { first: 6 }),
    );
    const { unclear, unregistered } = fileStatus(reconcile(knownFiles(graph), many, memory), {
      folders: [],
      watching: false,
    });
    const shown = unclear.find(({ artifact }) => artifact === B)?.candidates ?? [];
    expect(shown.map(({ path }) => path)).toEqual(
      [0, 1, 2, 3, 4].map((index) => `files/holder-${String(index)}.step`),
    );
    expect(unregistered).toHaveLength(9);
  });

  it('keeps what was said before about a file that is being written', () => {
    const written = files.map((file): FoundFile => ({ ...file, hash: undefined, twin: undefined }));
    const back = [
      ...written,
      { ...found('files/holder.step', ''), hash: undefined },
      { ...found('files/gone.zip', ''), hash: undefined },
      { ...found('files/new.step', ''), hash: undefined },
    ];
    const later = reconcile(knownFiles(graph), back, result.memory);
    const around = { folders: status.folders, watching: true };
    const next = fileStatus(later, { ...around, previous: status });
    expect(next).toEqual({
      ...status,
      // The two are no twins any more and nobody knows more about them yet.
      unregistered: status.unregistered.filter(({ path }) => path !== 'files/twin.md'),
    });
    expect(fileStatus(later, around)).toMatchObject({ missing: [], unclear: [], unregistered: [] });
  });

  it('says before the first comparison only that it is under way', () => {
    const nothing = { folders: [], missing: [], unclear: [], unregistered: [] };
    expect(scanningStatus(true)).toEqual({ scanning: true, watching: true, ...nothing });
    expect(fileFindings(scanningStatus(true), graph)).toEqual([]);
  });

  it('gives a finding for each file that is missing or unclear', () => {
    const warning = (rule: string, id: string, name: string) => ({
      rule: `resources.${rule}`,
      severity: 'warning',
      objects: [id],
      message: { key: `finding.${rule}`, params: { name, path: `files/${name}` } },
    });
    expect(fileFindings(status, graph)).toEqual([
      warning('file-missing', E, 'gone.zip'),
      warning('file-unclear', B, 'holder.step'),
      warning('file-unclear', C, 'replaced.pdf'),
      warning('file-unclear', D, 'twin.md'),
    ]);
  });

  it('gives no finding for an artifact that is gone by now', () => {
    const empty: FileStatus = { ...scanningStatus(false), missing: [fixedId(77)] };
    expect(fileFindings(empty, graph)).toEqual([]);
  });
});

describe('the files that take part', () => {
  it('are the artifacts that are files, as the model has them', () => {
    const content = { size: 1, hash: hashOfContent('a') };
    expect(knownFiles(graphWith({ 'files/sub/a.step': 'a' }))).toEqual([
      { id: A, title: 'a.step', path: 'files/sub/a.step', ...content },
    ]);
    // Of the five kinds in this project only one is a file.
    expect(knownFiles(openProject(loadEdgeCases()))).toHaveLength(1);
  });

  it.each<[string, JsonObject]>([
    ['a path that is not possible', { path: 'files/../a' }],
    ['a hash in another form', { hash: 'md5:1' }],
    ['an address', { url: 'https://example.com' }],
  ])('are not those with %s: there is a finding for them already', (_, fault) => {
    const graph = graphWith({ 'files/a.step': 'a' }, fault);
    expect(knownFiles(graph)).toEqual([]);
    expect(evaluateRules(graph, resourcesModel.rules ?? [])).toHaveLength(1);
  });
});

it('what is remembered about artifacts that are gone is forgotten when the project is closed', () => {
  const graph = graphWith({ 'files/a.step': 'a' });
  const rejected = { [A]: [{ path: 'files/x' }], [B]: [{ path: 'files/y' }] };
  expect(forgetDeleted({ ...memory, rejected }, graph)).toEqual({
    scan: 5,
    artifacts: { [A]: { seen: 5, fileId: '0' } },
    rejected: { [A]: [{ path: 'files/x' }] },
  });
  expect(forgetDeleted(emptyMemory, graph)).toEqual(emptyMemory);
});
