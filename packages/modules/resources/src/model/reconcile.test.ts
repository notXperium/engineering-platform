// Each rule and each case of the comparison, in the words of 06-speicher.md,
// section 8, "Abgleich". What holds for any order of events stands in
// reconcile-properties.test.ts.

import {
  createMemoryFiles,
  fixedId,
  hashOfContent,
  ImaginaryDisk,
  type ImaginaryDiskOptions,
} from '@platform/testing';
import { filesValueOf } from '@platform/testing/files-contract';
import { describe, expect, it } from 'vitest';
import {
  afterRegistering,
  chooseFile,
  emptyMemory,
  nameOfPath,
  reconcile,
  rejectFiles,
  type Doubt,
  type FilesMemory,
  type FoundFile,
  type KnownFile,
  type LastSeen,
  type Reconciled,
} from './index.ts';

// ------------------------------------------------------------------ only values

const [A, B, C] = [fixedId(1), fixedId(2), fixedId(3)];
const SCAN = 10;

const known = (id: string, path: string, content: string, title = nameOfPath(path)): KnownFile => ({
  id,
  title,
  path,
  size: content.length,
  hash: hashOfContent(content),
});

type Extra = Partial<Pick<FoundFile, 'fileId' | 'first' | 'twin' | 'from'>>;
/** Since the first run, unless said otherwise. */
const found = (path: string, content: string, extra: Extra = {}): FoundFile => ({
  path,
  size: content.length,
  hash: hashOfContent(content),
  modified: '2026-12-27T10:00:00Z',
  first: 1,
  ...extra,
});
const fresh = (path: string, content: string, extra: Extra = {}) =>
  found(path, content, { first: SCAN + 1, ...extra });
const beingWritten = (path: string, extra: Extra = {}): FoundFile => ({
  ...fresh(path, 'half', extra),
  hash: undefined,
});

const remember = (
  artifacts: Readonly<Record<string, LastSeen>>,
  /** The paths of the files that were rejected. */
  rejected: Readonly<Record<string, readonly string[]>> = {},
): FilesMemory => ({
  scan: SCAN,
  artifacts,
  rejected: Object.fromEntries(
    Object.entries(rejected).map(([id, paths]) => [id, paths.map((path) => ({ path }))]),
  ),
});
const justNow = (fileId?: string): LastSeen => ({ seen: SCAN, ...(fileId && { fileId }) });

/** What came out, in short. */
function outcome({ files, questions, unregistered, lateEntry }: Reconciled) {
  return {
    files: files.map(({ state, path }) => (path === undefined ? state : `${state} ${path}`)),
    asked: questions.map(({ kind, doubts, candidates }) => ({
      kind,
      doubts,
      candidates: candidates.map(({ file, isInPlace }) => `${isInPlace ? '= ' : ''}${file.path}`),
    })),
    free: unregistered.map(({ file, problem }) =>
      problem ? `${file.path} (${problem})` : file.path,
    ),
    entered: lateEntry.commands,
  };
}
const relink = (id: string, path: string) => ({ name: 'artifact.relink', input: { id, path } });

describe('rule 1: at its path lies a file with its hash', () => {
  it('is present, and the memory keeps the run and the identifier', () => {
    const result = reconcile(
      [known(A, 'files/a.step', 'a')],
      [found('files/a.step', 'a', { fileId: '8' })],
      remember({ [A]: { seen: 3, fileId: '7' } }, { [A]: ['files/b.step'] }),
    );
    expect(outcome(result)).toEqual({
      files: ['present files/a.step'],
      asked: [],
      free: [],
      entered: [],
    });
    expect(result.memory).toEqual({
      scan: SCAN + 1,
      artifacts: { [A]: { seen: SCAN + 1, fileId: '8' } },
      rejected: {},
    });
  });

  it('holds for an empty file, and for one that the user has rejected at this path', () => {
    const memory = remember({ [A]: { seen: 3 } }, { [A]: ['files/a.step'] });
    const files = [found('files/a.step', '')];
    expect(outcome(reconcile([known(A, 'files/a.step', '')], files, memory)).files).toEqual([
      'present files/a.step',
    ]);
  });

  it('gives a file its name as the title again', () => {
    const artifact = known(A, 'files/a.step', 'a', 'Other');
    const files = [found('files/a.step', 'a')];
    expect(outcome(reconcile([artifact], files, remember({ [A]: justNow() })))).toMatchObject({
      files: ['present files/a.step'],
      entered: [relink(A, 'files/a.step')],
    });
  });
});

describe('rule 2: nothing free at its path, and exactly one free file has its content', () => {
  const a = known(A, 'files/a.step', 'a');

  it('has moved if that file is new', () => {
    const files = [fresh('files/sub/b.step', 'a', { fileId: '9' })];
    const result = reconcile([a], files, remember({ [A]: justNow('7') }));
    expect(outcome(result)).toEqual({
      files: ['moved files/sub/b.step'],
      asked: [],
      free: [],
      entered: [relink(A, 'files/sub/b.step')],
    });
    expect(result.memory.artifacts).toEqual({ [A]: { seen: SCAN + 1, fileId: '9' } });
  });

  it('has moved over an old file if that one carries the remembered identifier', () => {
    const files = [found('files/b.step', 'a', { fileId: '7' })];
    const result = reconcile([a], files, remember({ [A]: justNow('7') }));
    expect(outcome(result).files).toEqual(['moved files/b.step']);
  });

  it.each<[string, FoundFile[], FilesMemory]>([
    ['the file lay beside it before', [found('files/b.step', 'a')], remember({ [A]: justNow() })],
    [
      'two files have the content',
      [fresh('files/b.step', 'a'), fresh('files/c.step', 'a')],
      remember({ [A]: justNow() }),
    ],
    ['nobody knows since when', [fresh('files/b.step', 'a', { fileId: '7' })], emptyMemory],
  ])('is asked about if %s', (_, files, memory) => {
    const candidates = files.map(({ path }) => path);
    expect(outcome(reconcile([a], files, memory))).toEqual({
      files: ['unclear'],
      asked: [{ kind: 'missing', doubts: [], candidates }],
      free: candidates,
      entered: [],
    });
  });

  it('has moved if one of several equal files carries the remembered identifier', () => {
    const files = [
      found('files/a - Copy.step', 'a', { fileId: '8' }),
      fresh('files/b.step', 'a', { fileId: '9' }),
      fresh('files/c.step', 'a', { fileId: '7' }),
    ];
    const memory = remember({ [A]: justNow('7') });
    expect(outcome(reconcile([a], files, memory))).toMatchObject({
      files: ['moved files/c.step'],
      asked: [],
      free: ['files/a - Copy.step', 'files/b.step'],
    });
    // Nobody can tell whether the one with the name that is not possible was meant.
    const wrong = files.map((file) =>
      file.fileId === '7' ? { ...file, path: 'files/aux.step' } : file,
    );
    expect(outcome(reconcile([a], wrong, memory)).files).toEqual(['unclear']);
  });

  it('never goes by the hash of an empty file', () => {
    const empty = known(A, 'files/a.step', '');
    const result = reconcile([empty], [fresh('files/b.pdf', '')], remember({ [A]: justNow() }));
    expect(outcome(result)).toMatchObject({ files: ['missing'], free: ['files/b.pdf'] });
  });

  it('never gives a file that was rejected; another one is clear then', () => {
    const files = [fresh('files/b.step', 'a'), fresh('files/c.step', 'a')];
    const memory = remember({ [A]: justNow() }, { [A]: ['files/b.step'] });
    expect(outcome(reconcile([a], files, memory))).toMatchObject({
      files: ['moved files/c.step'],
      free: ['files/b.step'],
    });
    const only = reconcile([a], files.slice(0, 1), memory);
    expect(outcome(only)).toMatchObject({ files: ['missing'], asked: [], free: ['files/b.step'] });
  });

  it('asks if another artifact without its file had the same content', () => {
    const other = known(B, 'files/b.step', 'a');
    const files = [fresh('files/c.step', 'a')];
    const memory = remember({ [A]: justNow(), [B]: justNow() });
    expect(outcome(reconcile([a, other], files, memory)).files).toEqual(['unclear', 'unclear']);
    // One whose file is being written may still turn out to have lost it as well.
    const written = reconcile([a, other], [...files, beingWritten('files/b.step')], memory);
    expect(outcome(written).files).toEqual(['unclear', 'unfinished files/b.step']);
  });

  it('goes on when a place becomes free: two moves, one after the other', () => {
    // First b.step became c.step, then a.step became b.step.
    const files = [
      found('files/b.step', 'a', { fileId: '1' }),
      fresh('files/c.step', 'b', { fileId: '2' }),
    ];
    const memory = remember({ [A]: justNow('1'), [B]: justNow('2') });
    const result = reconcile([known(B, 'files/b.step', 'b'), a], files, memory);
    expect(outcome(result)).toEqual({
      files: ['moved files/b.step', 'moved files/c.step'],
      asked: [],
      free: [],
      entered: [relink(A, 'files/b.step'), relink(B, 'files/c.step')],
    });
  });

  it('may lie at the place of another artifact that is missing', () => {
    const memory = remember({ [A]: justNow(), [B]: { seen: 4 } });
    const artifacts = [a, known(B, 'files/b.step', 'b')];
    const result = reconcile(artifacts, [fresh('files/b.step', 'a')], memory);
    expect(outcome(result).files).toEqual(['moved files/b.step', 'missing']);
  });
});

describe('rule 2a: equal files in a folder that was renamed', () => {
  const one = known(A, 'files/old/one.pdf', 'same');
  const two = known(B, 'files/old/two.pdf', 'same');
  const memory = remember({ [A]: justNow(), [B]: justNow() });
  const moved = [fresh('files/new/one.pdf', 'same'), fresh('files/new/two.pdf', 'same')];

  it('are told apart by their names', () => {
    expect(outcome(reconcile([two, one], moved, memory))).toEqual({
      files: ['moved files/new/one.pdf', 'moved files/new/two.pdf'],
      asked: [],
      free: [],
      entered: [relink(A, 'files/new/one.pdf'), relink(B, 'files/new/two.pdf')],
    });
  });

  it.each<[string, FoundFile[]]>([
    ['one has another name', [fresh('files/new/one.pdf', 'same'), fresh('files/b.pdf', 'same')]],
    ['there are more files than artifacts', [...moved, fresh('files/third.pdf', 'same')]],
    [
      'two files have the same name',
      [fresh('files/x/one.pdf', 'same'), fresh('files/y/one.pdf', 'same')],
    ],
    ['one of the files lay there before', [found('files/new/one.pdf', 'same'), ...moved.slice(1)]],
  ])('are asked about if %s', (_, files) => {
    expect(outcome(reconcile([one, two], files, memory))).toMatchObject({
      files: ['unclear', 'unclear'],
      entered: [],
    });
  });

  it('are asked about if one of them was rejected for the artifact with its name', () => {
    const rejected = { ...memory, rejected: { [A]: [{ path: 'files/new/one.pdf' }] } };
    expect(outcome(reconcile([one, two], moved, rejected)).files).toEqual(['unclear', 'unclear']);
  });
});

describe('rule 3: at its path lies a file with another hash, and it may be another file', () => {
  const a = known(A, 'files/a.step', 'a');
  const b = known(B, 'files/b.pdf', 'b');
  const place = (extra?: Extra) => found('files/a.step', 'x', extra);

  it.each<[string, KnownFile[], FoundFile[], FilesMemory, Doubt, string[]]>([
    [
      '(a) another free file is new and has the content that it had',
      [a],
      [place({ fileId: '1' }), fresh('files/old.pdf', 'a', { fileId: '2' })],
      remember({ [A]: justNow('1') }),
      'content-elsewhere',
      ['= files/a.step', 'files/old.pdf'],
    ],
    [
      '(a) another free file has that content, is old, and there are no identifiers',
      [a],
      [place(), found('files/old.pdf', 'a')],
      remember({ [A]: justNow() }),
      'content-elsewhere',
      ['= files/a.step', 'files/old.pdf'],
    ],
    [
      '(b) another file carries the identifier that was remembered',
      [a],
      [place({ fileId: '2' }), found('files/b.pdf', 'y', { fileId: '1' })],
      remember({ [A]: justNow('1') }),
      'id-elsewhere',
      ['= files/a.step', 'files/b.pdf'],
    ],
    [
      '(b) that file took the place of an equal one, so nobody can choose it',
      [a, known(B, 'files/b.pdf', 'a')],
      [place({ fileId: '3' }), found('files/b.pdf', 'a', { fileId: '1' })],
      remember({ [A]: justNow('1'), [B]: justNow('2') }),
      'id-elsewhere',
      ['= files/a.step'],
    ],
    [
      '(c) in between nothing was there',
      [a],
      [fresh('files/a.step', 'x', { fileId: '1' })],
      remember({ [A]: justNow('1') }),
      'new-in-place',
      ['= files/a.step'],
    ],
    [
      '(c) in between the file of another artifact was there',
      [a],
      [place({ fileId: '1' })],
      remember({ [A]: { seen: 3, fileId: '1', lost: true } }),
      'new-in-place',
      ['= files/a.step'],
    ],
    [
      '(d) it carries the identifier of another artifact without its file',
      [a, b],
      [place({ fileId: '2' })],
      remember({ [A]: justNow('1'), [B]: justNow('2') }),
      'fits-another',
      ['= files/a.step'],
    ],
    [
      '(d) it has the content of another artifact without its file',
      [a, b],
      [found('files/a.step', 'b', { fileId: '3' })],
      remember({ [A]: justNow('1'), [B]: justNow('2') }),
      'fits-another',
      ['= files/a.step'],
    ],
    [
      '(f) it lay where another artifact has its file',
      [a, b],
      [place({ fileId: '2', from: 'files/b.pdf' })],
      remember({ [A]: justNow('1') }),
      'came-from-elsewhere',
      ['= files/a.step'],
    ],
    [
      '(e) it has another identifier, and a file with the same ending is new',
      [a],
      [place({ fileId: '2' }), fresh('files/sub/far away.STEP', 'y', { fileId: '3' })],
      remember({ [A]: justNow('1') }),
      'another-is-new',
      ['= files/a.step', 'files/sub/far away.STEP'],
    ],
    [
      '(e) there are no identifiers, and a file with the same ending is new',
      [a],
      [place(), fresh('files/b.step', 'y')],
      remember({ [A]: justNow() }),
      'another-is-new',
      ['= files/a.step', 'files/b.step'],
    ],
  ])('is asked about: %s', (_, artifacts, files, memory, doubt, candidates) => {
    const result = reconcile(artifacts, files, memory);
    expect(result.questions[0]?.artifact.id).toBe(A);
    expect(outcome(result).asked[0]).toEqual({ kind: 'replaced', doubts: [doubt], candidates });
    // The one in place belongs to the question; the others can be added on their own.
    expect(outcome(result)).toMatchObject({
      entered: [],
      free: candidates.filter((path) => !path.startsWith('= ')),
    });
    // Only a suspicion can pass again; a proof stays until there is an answer.
    const isProof = doubt !== 'another-is-new';
    expect(result.memory.artifacts[A]).toEqual({
      ...memory.artifacts[A],
      ...(isProof && { lost: true }),
    });
  });

  it('shows the same content first, then what is most alike, then the order of the paths', () => {
    const files = [
      place({ fileId: '2' }),
      fresh('files/z/quite different.step', 'y'),
      fresh('files/a2.step', 'y'),
      fresh('files/z/a2.step', 'y'),
      fresh('files/y/a2.step', 'y'),
      fresh('files/z/old.pdf', 'a'),
    ];
    // Five at most, with the one in place.
    const result = reconcile([a], files, remember({ [A]: justNow('1') }));
    expect(outcome(result).asked[0]?.candidates).toEqual([
      '= files/a.step',
      'files/z/old.pdf',
      'files/a2.step',
      'files/y/a2.step',
      'files/z/a2.step',
    ]);
  });

  it.each<[string, FoundFile[]]>([
    [
      'one of two twins, which has its content',
      [
        fresh('files/Lid.pdf', 'a', { twin: true, fileId: '5' }),
        found('files/lid.pdf', 'l', { twin: true, fileId: '6' }),
      ],
    ],
    [
      'one of two twins, which is new and has the same ending',
      [
        fresh('files/Lid.step', 'y', { twin: true, fileId: '5' }),
        found('files/lid.step', 'l', { twin: true, fileId: '6' }),
      ],
    ],
    ['a file that is being written', [beingWritten('files/lid.step', { fileId: '5' })]],
    ['a file whose name is not possible', [fresh('files/aux.pdf', 'a', { fileId: '5' })]],
  ])('is asked about because of %s, which nobody can choose', (_, others) => {
    const files = [place({ fileId: '2' }), ...others];
    expect(outcome(reconcile([a], files, remember({ [A]: justNow('1') })))).toMatchObject({
      files: ['unclear'],
      asked: [{ kind: 'replaced', candidates: ['= files/a.step'] }],
      entered: [],
    });
  });

  it('is not asked about because of a file that turns out to belong to somebody else', () => {
    // lid.step was added later than a.step was last seen, and both were saved.
    const lid = known(C, 'files/lid.step', 'l');
    const files = [
      place({ fileId: '2' }),
      found('files/lid.step', 'changed', { first: 5, fileId: '3' }),
    ];
    const memory = remember({ [A]: { seen: 4, fileId: '1' }, [C]: justNow('3') });
    for (const artifacts of [
      [a, lid],
      [lid, a],
    ]) {
      expect(outcome(reconcile(artifacts, files, memory))).toMatchObject({
        files: ['changed files/a.step', 'changed files/lid.step'],
        asked: [],
      });
    }
  });

  it('then lets another artifact have the file that was in doubt: rules 2 to 4 go on together', () => {
    // Two equal files: one is missing, the other one was saved into the same file.
    const memory = remember({ [A]: justNow('1'), [B]: { seen: 4, fileId: '4' } });
    const files = [place({ fileId: '1' }), found('files/c.pdf', 'a', { first: 8, fileId: '5' })];
    expect(outcome(reconcile([a, known(B, 'files/b.pdf', 'a')], files, memory))).toMatchObject({
      files: ['changed files/a.step', 'moved files/c.pdf'],
      asked: [],
    });
  });
});

describe('rule 4: at its path lies a file with another hash, and nothing speaks against it', () => {
  const a = known(A, 'files/a.step', 'a');

  it.each<[string, FoundFile[]]>([
    ['saved into the same file', [found('files/a.step', 'xyz', { fileId: '1' })]],
    ['saved as a new file', [found('files/a.step', 'xyz', { fileId: '2' })]],
    [
      'saved as a new file, and one of another kind is new',
      [found('files/a.step', 'xyz', { fileId: '2' }), fresh('files/a.pdf', 'p')],
    ],
    [
      'saved into the same file, and one of the same kind is new',
      [found('files/a.step', 'xyz', { fileId: '1' }), fresh('files/b.step', 'p')],
    ],
    [
      'saved as a new file, and one of the same kind lay beside it before',
      [found('files/a.step', 'xyz', { fileId: '2' }), found('files/b.step', 'p')],
    ],
    [
      'saved as a new file, and a copy of it lay beside it before',
      [found('files/a.step', 'xyz', { fileId: '2' }), found('files/b.step', 'a', { fileId: '3' })],
    ],
  ])('has changed: %s', (_, files) => {
    const result = reconcile([a], files, remember({ [A]: justNow('1') }));
    const content = { size: 3, hash: hashOfContent('xyz') };
    expect(outcome(result)).toMatchObject({
      files: ['changed files/a.step'],
      asked: [],
      entered: [{ name: 'artifact.updateFromDisk', input: { id: A, ...content } }],
    });
    expect(result.memory.artifacts[A]).toEqual({ seen: SCAN + 1, fileId: files[0]?.fileId });
  });

  it('is asked about without a memory: nobody knows whether the place was empty', () => {
    const result = reconcile([a], [found('files/a.step', 'x', { fileId: '1' })], emptyMemory);
    expect(outcome(result)).toMatchObject({
      files: ['unclear'],
      asked: [{ kind: 'replaced', candidates: ['= files/a.step'] }],
    });
  });
});

describe('rules 5 and 6: it has no file', () => {
  const a = known(A, 'files/mechanical/holder.step', 'holder '.repeat(10));
  const long = 'x'.repeat(65);

  it.each<[string, FoundFile, LastSeen]>([
    ['a similar name and the same ending', fresh('files/holder-v2.STEP', 'x'), justNow()],
    [
      'its folder, its ending and nearly its size',
      fresh('files/mechanical/b.step', long),
      justNow(),
    ],
    ['the remembered identifier', fresh('files/z.pdf', 'x', { fileId: '1' }), justNow('1')],
    ['the same content, although old', found('files/z.pdf', 'holder '.repeat(10)), justNow()],
  ])('is asked about for a file with %s', (_, file, seen) => {
    expect(outcome(reconcile([a], [file], remember({ [A]: seen })))).toMatchObject({
      files: ['unclear'],
      asked: [{ kind: 'missing', doubts: [], candidates: [file.path] }],
      free: [file.path],
    });
  });

  it.each<[string, FoundFile[]]>([
    ['there is nothing', []],
    ['one with another ending', [fresh('files/mechanical/holder.pdf', long)]],
    ['one with another name in another folder', [fresh('files/case.step', long)]],
    ['one with another name and size in its folder', [fresh('files/mechanical/case.step', 'x')]],
    ['a similar one that lay there before', [found('files/mechanical/holder-2.step', long)]],
    ['a similar one that is being written', [beingWritten('files/holder.step')]],
  ])('is missing: %s', (_, files) => {
    const result = reconcile([a], files, remember({ [A]: justNow() }));
    expect(outcome(result)).toMatchObject({ files: ['missing'], asked: [], entered: [] });
    // So later it is still known what was there when it was seen.
    expect(result.memory.artifacts[A]).toEqual({ ...justNow(), lost: true });
  });
});

describe('rule 7: at its path lie twins', () => {
  it('is asked about without a choice, and nobody else can have one of them', () => {
    const files = [
      found('files/case.step', 'a', { twin: true }),
      fresh('files/Case.step', 'b', { twin: true, fileId: '2' }),
    ];
    const artifacts = [known(A, 'files/case.step', 'a'), known(B, 'files/b.step', 'b')];
    const memory = remember({ [A]: justNow(), [B]: justNow('2') });
    expect(outcome(reconcile(artifacts, files, memory))).toEqual({
      files: ['unclear', 'missing'],
      asked: [{ kind: 'twin', doubts: [], candidates: [] }],
      free: ['files/Case.step (twin)', 'files/case.step (twin)'],
      entered: [],
    });
  });

  it('also holds if the two have the very same path in the normal form', () => {
    const twins = ['a', 'b'].map((text) => found('files/\u00e4.step', text, { twin: true }));
    const result = reconcile([known(A, 'files/\u00e4.step', 'a')], twins, remember({}));
    expect(outcome(result)).toMatchObject({ files: ['unclear'], asked: [{ kind: 'twin' }] });
    expect(result.unregistered).toHaveLength(2);
  });
});

describe('rule 8: what is left over', () => {
  it('is not added, with the reason if it cannot be', () => {
    const files = [
      fresh('files/b.step', 'b'),
      found('files/aux.h', 'h'),
      found('files/a.', 'a'),
      beingWritten('files/c.step'),
    ];
    const result = reconcile([], files, emptyMemory);
    expect(outcome(result).free).toEqual(['files/a. (name)', 'files/aux.h (name)', 'files/b.step']);
    expect(result.unfinished).toEqual(['files/c.step']);
  });

  it('is never given to anybody if its name is not possible; with another one it is', () => {
    const a = known(A, 'files/a.step', 'a');
    const wrong = reconcile(
      [a],
      [fresh('files/aux.step', 'a', { fileId: '1' })],
      remember({ [A]: justNow('1') }),
    );
    expect(outcome(wrong)).toEqual({
      files: ['missing'],
      asked: [],
      free: ['files/aux.step (name)'],
      entered: [],
    });
    const right = found('files/aux-1.step', 'a', { fileId: '1', first: SCAN + 2 });
    expect(outcome(reconcile([a], [right], wrong.memory)).files).toEqual([
      'moved files/aux-1.step',
    ]);
  });
});

describe('several artifacts with the same path: the one to which the file belongs', () => {
  const path = 'files/a.step';

  it.each<[string, Record<string, LastSeen>, string]>([
    ['whose hash fits, before all else', { [A]: { seen: 9, fileId: '1' }, [B]: { seen: 2 } }, 'x'],
    ['which was seen last', { [A]: { seen: 2, fileId: '1' }, [B]: { seen: 9 } }, 'b'],
    ['whose identifier it carries', { [A]: { seen: 9 }, [B]: { seen: 9, fileId: '1' } }, 'b'],
  ])('is the one %s', (_, artifacts, contentOfB) => {
    const rivals = [known(A, path, 'a'), known(B, path, contentOfB)];
    const files = [found(path, 'x', { fileId: '1' })];
    for (const order of [rivals, rivals.toReversed()]) {
      const { files: compared, questions } = reconcile(order, files, remember(artifacts));
      // Only the one at the path can have its file there or be asked whether it still does.
      const here = compared.filter(({ path: at }) => at === path).map(({ id }) => id);
      const asked = questions
        .filter(({ kind }) => kind === 'replaced')
        .map((one) => one.artifact.id);
      expect([...here, ...asked]).toEqual([B]);
    }
  });

  it('is the next one as soon as the first has its file somewhere else, in the same run', () => {
    // What lies at the path is not that of B, as the user has said.
    const rivals = [known(A, path, 'a'), known(B, path, 'b')];
    const files = [found(path, 'x', { fileId: '7' }), fresh('files/b.pdf', 'b', { fileId: '8' })];
    const memory = remember({ [A]: { seen: 1 }, [B]: { seen: 3 } }, { [B]: [path] });
    const first = reconcile(rivals, files, memory);
    expect(outcome(first)).toMatchObject({
      files: ['unclear', 'moved files/b.pdf'],
      asked: [{ kind: 'replaced', doubts: ['new-in-place'], candidates: [`= ${path}`] }],
      free: [],
    });
    const after = [known(A, path, 'a'), known(B, 'files/b.pdf', 'b')];
    const second = reconcile(after, files, first.memory);
    expect(outcome(second)).toMatchObject({ asked: outcome(first).asked, free: [], entered: [] });
  });

  it('is the one with the smaller identifier if nothing else tells them apart', () => {
    const rivals = [known(B, path, 'a'), known(A, path, 'a')];
    const { files } = reconcile(rivals, [found(path, 'a')], remember({}));
    expect(files.map(({ id, state }) => [id, state])).toEqual([
      [A, 'present'],
      [B, 'missing'],
    ]);
  });

  it('leaves the other one free to have moved', () => {
    const rivals = [known(A, path, 'a'), known(B, path, 'b')];
    const files = [found(path, 'b'), fresh('files/b.step', 'a')];
    const memory = remember({ [A]: justNow(), [B]: justNow() });
    expect(outcome(reconcile(rivals, files, memory)).files).toEqual([
      'moved files/b.step',
      'present files/a.step',
    ]);
  });
});

it('a file that is being written takes no part, and what was last seen still counts', () => {
  const rejected = { [A]: [{ hash: hashOfContent('z') }] };
  const memory = { ...remember({ [A]: justNow('1') }), rejected };
  const files = [beingWritten('files/a.step', { first: 1 }), fresh('files/b.step', 'a')];
  const result = reconcile([known(A, 'files/a.step', 'a')], files, memory);
  expect(outcome(result)).toEqual({
    files: ['unfinished files/a.step'],
    asked: [],
    free: ['files/b.step'],
    entered: [],
  });
  expect(result.unfinished).toEqual([]);
  expect(result.memory).toEqual({ ...memory, scan: SCAN + 1 });
});

describe('an artifact that is out of the model for a while', () => {
  const memory = remember({ [B]: { seen: 4, fileId: '4' } }, { [B]: ['files/x'] });
  const without = reconcile([], [], memory).memory;
  const b = known(B, 'files/b.step', 'b');

  it('is still known, but not what was rejected for it', () => {
    expect(without).toEqual({
      scan: SCAN + 1,
      artifacts: { [B]: { seen: 4, fileId: '4', lost: true } },
      rejected: {},
    });
  });

  it('has its file again when it comes back, or is missing', () => {
    expect(outcome(reconcile([b], [found('files/b.step', 'b')], without)).files).toEqual([
      'present files/b.step',
    ]);
    const beside = [found('files/b2.step', 'x', { first: 3 })];
    expect(outcome(reconcile([b], beside, without)).files).toEqual(['missing']);
  });

  it('is asked about if its file has changed in the meantime', () => {
    const files = [found('files/b.step', 'changed', { fileId: '4' })];
    expect(outcome(reconcile([b], files, without))).toMatchObject({
      files: ['unclear'],
      asked: [{ kind: 'replaced', doubts: ['new-in-place'] }],
    });
  });
});

// ------------------------------------------------------- the answers of the user

describe('the answer to a question', () => {
  const a = known(A, 'files/a.step', 'a');
  const replaced = reconcile(
    [a],
    [found('files/a.step', 'x', { fileId: '2' }), fresh('files/b.step', 'yy', { fileId: '3' })],
    {
      ...remember({ [A]: justNow('1') }),
      rejected: { [A]: [{ hash: 'old' }], [B]: [{ hash: 'x' }] },
    },
  );

  it('"this file", somewhere else: path, size and hash are entered', () => {
    const input = { id: A, path: 'files/b.step', size: 2, hash: hashOfContent('yy') };
    expect(chooseFile(replaced, A, 'files/b.step')).toEqual({
      lateEntry: { origin: 'external', commands: [{ name: 'artifact.relink', input }] },
      memory: {
        scan: SCAN + 1,
        artifacts: { [A]: { seen: SCAN + 1, fileId: '3' } },
        rejected: {},
      },
    });
  });

  it('"this file", in place: size and hash are entered', () => {
    expect(chooseFile(replaced, A, 'files/a.step')?.lateEntry.commands).toEqual([
      { name: 'artifact.updateFromDisk', input: { id: A, size: 1, hash: hashOfContent('x') } },
    ]);
  });

  it('"none of these": all are rejected, and the artifact is missing', () => {
    const memory = rejectFiles(replaced, A);
    expect(memory?.rejected).toEqual({
      [A]: [
        { hash: 'old' },
        { path: 'files/a.step', fileId: '2', hash: hashOfContent('x') },
        { path: 'files/b.step', fileId: '3', hash: hashOfContent('yy') },
      ],
    });
    const files = [
      found('files/a.step', 'x', { fileId: '2' }),
      found('files/b.step', 'yy', { first: SCAN + 1, fileId: '3' }),
    ];
    expect(outcome(reconcile([a], files, memory ?? emptyMemory))).toEqual({
      files: ['missing'],
      asked: [],
      free: ['files/a.step', 'files/b.step'],
      entered: [],
    });
  });

  it('"none of these" also means the ones that the window does not show', () => {
    const names = Array.from({ length: 8 }, (_, index) => `files/a${String(index)}.step`);
    const files = names.map((path) => fresh(path, 'x'));
    const asked = reconcile([a], files, remember({ [A]: justNow() }));
    const memory = rejectFiles(asked, A) ?? emptyMemory;
    expect(outcome(reconcile([a], files, memory)).files).toEqual(['missing']);
  });

  it('adding a candidate on its own rejects it for everybody who is asked about it', () => {
    const b = known(B, 'files/b2.step', 'b');
    const files = [fresh('files/a2.step', 'x'), fresh('files/b3.step', 'x')];
    const asked = reconcile([a, b], files, remember({ [A]: justNow(), [B]: justNow() }));
    expect(asked.questions).toHaveLength(2);
    expect(afterRegistering(asked, ['files/a2.step', 'files/c.step']).rejected).toEqual({
      [A]: [{ path: 'files/a2.step', hash: hashOfContent('x') }],
      [B]: [{ path: 'files/a2.step', hash: hashOfContent('x') }],
    });
  });

  it('is no answer if nobody asked, or the file is no candidate', () => {
    expect(chooseFile(replaced, A, 'files/c.step')).toBeUndefined();
    expect(chooseFile(replaced, B, 'files/b.step')).toBeUndefined();
    expect(rejectFiles(replaced, B)).toBeUndefined();
    const twins = reconcile([a], [found('files/a.step', 'a', { twin: true })], remember({}));
    expect(rejectFiles(twins, A)).toBeUndefined();
  });
});

// ----------------------------------------------------------- step by step on a disk

/** A project in which every file is known. After that a test does what it wants. */
async function start(
  files: Readonly<Record<string, string>>,
  options: Partial<ImaginaryDiskOptions> = {},
) {
  const disk = new ImaginaryDisk({ pace: 1000, ...options });
  const folder = filesValueOf(await createMemoryFiles(disk).open('/project'));
  const at = (path: string) => `/project/files/${path}`;
  for (const [path, text] of Object.entries(files)) disk.write(at(path), text);
  const artifacts = new Map<string, KnownFile>();
  /** One run, as the service makes it. */
  const enter = async ({ lateEntry, memory }: Pick<Reconciled, 'lateEntry' | 'memory'>) => {
    for (const { input } of lateEntry.commands) {
      const before = artifacts.get(input.id);
      if (before) artifacts.set(input.id, { ...before, ...input });
    }
    filesValueOf(await folder.remember(memory));
  };
  let last: Reconciled | undefined;
  const look = async (): Promise<ReturnType<typeof outcome>> => {
    const memory = filesValueOf(await folder.remembered());
    const { files: all } = filesValueOf(await folder.read());
    last = reconcile([...artifacts.values()], all, memory);
    await enter(last);
    return outcome(last);
  };
  const idOf = (path: string) => fixedId(Object.keys(files).indexOf(path) + 1);
  await look();
  for (const [index, [path, text]] of Object.entries(files).entries()) {
    const id = fixedId(index + 1);
    artifacts.set(id, known(id, `files/${path}`, text));
  }
  expect((await look()).files).toEqual(Object.keys(files).map((path) => `present files/${path}`));
  return {
    look,
    /** As if the index of this computer was deleted. */
    loseMemory: async () => {
      filesValueOf(await folder.remember(emptyMemory));
    },
    /** Takes the artifact out of the model that was made for this file. */
    forget: (path: string) => {
      artifacts.delete(idOf(path));
    },
    /** "None of these", for the artifact that was made for this file. */
    reject: async (path: string) => {
      const memory = last && rejectFiles(last, idOf(path));
      if (!memory) throw new Error('Nobody is asked about this file');
      filesValueOf(await folder.remember(memory));
    },
    /** "This file is it", for the artifact that was made for the first file. */
    choose: async (path: string, file: string) => {
      const answered = last && chooseFile(last, idOf(path), `files/${file}`);
      if (!answered) throw new Error('Nobody is asked about this file');
      await enter(answered);
    },
    rename: (from: string, to: string) => {
      disk.rename(at(from), at(to));
    },
    write: (path: string, text: string) => {
      disk.write(at(path), text);
    },
    save: (path: string, text: string) => {
      disk.saveSafely(at(path), text);
    },
    begin: (path: string, text: string) => {
      disk.write(at(path), text, true);
    },
    finish: (path: string) => {
      disk.finish(at(path));
    },
    copy: (from: string, to: string) => {
      disk.copy(at(from), at(to));
    },
    remove: (path: string) => {
      disk.remove(at(path));
    },
  };
}
type Started = Awaited<ReturnType<typeof start>>;

describe('step by step', () => {
  // docs/spikes/03-umbenannte-dateien.md, "Fallen", 1
  it('renamed, a new file at the old name, the renamed one saved: a question', async () => {
    const { rename, write, save, look } = await start({ 'case.step': 'one' });
    rename('case.step', 'case-v2.step');
    write('case.step', 'another part');
    save('case-v2.step', 'one, but changed');
    const candidates = ['= files/case.step', 'files/case-v2.step'];
    for (let run = 0; run < 3; run++) {
      expect(await look()).toMatchObject({
        files: ['unclear'],
        asked: [{ kind: 'replaced', doubts: ['another-is-new'], candidates }],
        entered: [],
      });
    }
  });

  it('the same with a look after each step: it has moved, and the new one is not added', async () => {
    const { rename, write, save, look } = await start({ 'case.step': 'one' });
    rename('case.step', 'case-v2.step');
    expect((await look()).files).toEqual(['moved files/case-v2.step']);
    write('case.step', 'another part');
    expect(await look()).toMatchObject({ files: ['present files/case-v2.step'], asked: [] });
    save('case-v2.step', 'one, but changed');
    expect(await look()).toMatchObject({
      files: ['changed files/case-v2.step'],
      asked: [],
      free: ['files/case.step'],
    });
  });

  it('the same while the new file is still being written: a question once it is done', async () => {
    const { rename, begin, save, finish, look } = await start({ 'case.step': 'one' });
    rename('case.step', 'case-v2.step');
    save('case-v2.step', 'one, but changed');
    begin('case.step', 'another');
    expect((await look()).files).toEqual(['unfinished files/case.step']);
    finish('case.step');
    // What came up in the meantime is still new.
    expect((await look()).files).toEqual(['unclear']);
  });

  it('renamed with another ending and a new one made: the question stays when it is saved', async () => {
    const { rename, write, save, loseMemory, look } = await start({ 'case.step': 'one' });
    rename('case.step', 'case.stp');
    write('case.step', 'another part');
    expect((await look()).files).toEqual(['unclear']);
    // Now nothing on the disk tells any more where the file went.
    save('case.stp', 'one, but changed');
    const asked = { files: ['unclear'], asked: [{ kind: 'replaced' }], entered: [] };
    for (let run = 0; run < 2; run++) expect(await look()).toMatchObject(asked);
    await loseMemory();
    expect(await look()).toMatchObject(asked);
  });

  it('a question that came only from a new file is gone when that file is', async () => {
    const { write, save, remove, look } = await start({ 'case.step': 'one' });
    save('case.step', 'two');
    write('export.step', 'new');
    expect((await look()).files).toEqual(['unclear']);
    remove('export.step');
    expect(await look()).toMatchObject({ files: ['changed files/case.step'], asked: [] });
  });

  it('a copy beside it, and saved later: changed, without a question', async () => {
    const { copy, write, save, look } = await start({ 'case.step': 'one' });
    copy('case.step', 'case-old.step');
    expect(await look()).toMatchObject({ files: ['present files/case.step'], asked: [] });
    write('case.step', 'two');
    expect(await look()).toMatchObject({ files: ['changed files/case.step'], asked: [] });
    copy('case.step', 'case-old-2.step');
    await look();
    save('case.step', 'three');
    expect(await look()).toMatchObject({
      files: ['changed files/case.step'],
      asked: [],
      free: ['files/case-old-2.step', 'files/case-old.step'],
    });
  });

  it('a copy beside it, and saved before anybody looked: a question, the copy is new', async () => {
    const { copy, write, look } = await start({ 'case.step': 'one' });
    copy('case.step', 'case-old.step');
    write('case.step', 'two');
    expect(await look()).toMatchObject({
      files: ['unclear'],
      asked: [{ kind: 'replaced', doubts: ['content-elsewhere'] }],
    });
  });

  it.each([
    ['with identifiers', true, 'id-elsewhere'],
    ['without identifiers', false, 'content-elsewhere'],
  ])(
    'moved over another file, and a new file at the old name: a question (%s)',
    async (_, namesFiles, doubt) => {
      const { rename, write, look } = await start({ 'case.step': 'one' }, { namesFiles });
      write('old.pdf', 'something');
      await look();
      rename('case.step', 'old.pdf');
      write('case.step', 'another part');
      expect(await look()).toMatchObject({
        files: ['unclear'],
        asked: [{ doubts: [doubt], candidates: ['= files/case.step', 'files/old.pdf'] }],
      });
    },
  );

  it.each<[string, (project: Started) => Promise<void> | void]>([
    [
      'its artifact is gone, as when adding it is undone',
      ({ forget, save }) => {
        forget('b.step');
        save('lid.step', 'changed');
      },
    ],
    [
      'it moves away, and a new one is made',
      async ({ rename, write, look, choose }) => {
        rename('lid.step', 'c.step');
        write('lid.step', 'another part');
        // The artifact that had it last is asked, and the user knows where it is.
        expect((await look()).files).toEqual(['unclear', 'unclear']);
        await choose('b.step', 'c.step');
      },
    ],
  ])('another known file in its place, and then %s: it asks', async (_, happens) => {
    const project = await start({ 'lid.step': '1', 'b.step': '2' });
    project.rename('b.step', 'lid.step');
    expect((await project.look()).files).toEqual(['missing', 'moved files/lid.step']);
    expect((await project.look()).files).toEqual(['missing', 'present files/lid.step']);
    await happens(project);
    const { files, asked } = await project.look();
    expect(files[0]).toBe('unclear');
    expect(asked[0]).toEqual({
      kind: 'replaced',
      doubts: ['new-in-place'],
      candidates: ['= files/lid.step'],
    });
  });

  it.each([
    ['with identifiers', true],
    ['without identifiers', false],
  ])('a file that was rejected stays so under another name (%s)', async (_, namesFiles) => {
    const project = await start({ 'holder.step': 'one' }, { namesFiles });
    const { remove, write, rename, reject, look } = project;
    remove('holder.step');
    write('old/holder.step', 'one');
    write('holder-v2.step', 'two');
    write('copy.step', 'one');
    expect((await look()).files).toEqual(['unclear']);
    await reject('holder.step');
    expect(await look()).toMatchObject({ files: ['missing'], asked: [] });
    remove('copy.step');
    rename('old/holder.step', 'holder-old.step');
    rename('holder-v2.step', 'holder-v3.step');
    for (let run = 0; run < 2; run++) {
      expect(await look()).toMatchObject({ files: ['missing'], asked: [], entered: [] });
    }
    // Also after it was changed, and then got another name once more.
    write('holder-v3.step', 'three');
    await look();
    rename('holder-v3.step', 'holder-v4.step');
    expect(await look()).toMatchObject({ files: ['missing'], asked: [] });
    // Another file at a name that a rejected one had is another file.
    write('holder-v2.step', 'four');
    expect((await look()).asked).toMatchObject([{ candidates: ['files/holder-v2.step'] }]);
    // And what the artifact had, back at its place, is its file (rule 1).
    write('holder.step', 'one');
    expect((await look()).files).toEqual(['present files/holder.step']);
  });

  it('a rejected file that is gone for a while is still known when it comes back', async () => {
    const { remove, write, rename, reject, look } = await start({ 'holder.step': 'one' });
    remove('holder.step');
    write('holder-v2.step', 'two');
    await look();
    await reject('holder.step');
    rename('holder-v2.step', '../outside.step');
    expect((await look()).files).toEqual(['missing']);
    rename('../outside.step', 'holder-v3.step');
    expect(await look()).toMatchObject({ files: ['missing'], asked: [] });
  });

  it.each([
    ['with identifiers', true],
    ['without identifiers', false],
  ])(
    'a file that moved over a rejected one is not the rejected one (%s)',
    async (_, namesFiles) => {
      const { remove, write, rename, reject, look } = await start(
        { 'holder.step': 'one' },
        { namesFiles },
      );
      write('other.step', 'two');
      await look();
      remove('holder.step');
      write('holder-v2.step', 'three');
      await look();
      await reject('holder.step');
      remove('holder-v2.step');
      rename('other.step', 'holder-v2.step');
      for (let run = 0; run < 2; run++) {
        expect((await look()).asked).toMatchObject([{ candidates: ['files/holder-v2.step'] }]);
      }
    },
  );

  describe('hundreds of new files at once', () => {
    const begin = async () => {
      const project = await start({ 'sub/motor.step': 'one' });
      const { remove, write, look } = project;
      remove('sub/motor.step');
      for (let number = 100; number < 400; number++) write(`new/motor-${String(number)}.step`, 'x');
      for (let number = 100; number < 200; number++) write(`new/plate-${String(number)}.step`, 'x');
      return { remove, write, look, reject: project.reject };
    };

    it.each([
      ['the same name', 'other/motor.step'],
      // By its size, because it is in the same folder.
      ['another name in the same folder', 'sub/zinc.step'],
    ])('the likely one is still among the five: %s', async (_, path) => {
      const { write, look } = await begin();
      write(path, 'two');
      const { asked } = await look();
      expect(asked).toHaveLength(1);
      expect(asked[0]?.candidates).toHaveLength(5);
      expect(asked[0]?.candidates).toContain(`files/${path}`);
    });

    it('"none of these" means all of them, and one that comes later is shown', async () => {
      const { write, look, reject } = await begin();
      await look();
      await reject('sub/motor.step');
      expect(await look()).toMatchObject({ files: ['missing'], asked: [] });
      write('later/motor-399b.step', 'two');
      const { asked } = await look();
      expect(asked).toMatchObject([{ candidates: ['files/later/motor-399b.step'] }]);
    });
  });

  it('a copy beside it, then renamed or moved: it has moved, without a question', async () => {
    const { copy, rename, look } = await start({ 'case.step': 'one' });
    copy('case.step', 'case - Copy.step');
    await look();
    rename('case.step', 'sub/housing.step');
    expect(await look()).toMatchObject({
      files: ['moved files/sub/housing.step'],
      asked: [],
      free: ['files/case - Copy.step'],
    });
  });

  describe('the file of another artifact, moved over the file of this one', () => {
    const files = { 'a.step': 'one', 'b.step': 'two' };
    const asked = [{ kind: 'replaced', candidates: ['= files/a.step'] }];

    /** At the path of the other artifact lies a file, and it is asked whether it is its own. */
    const withQuestion = async (namesFiles: boolean) => {
      const project = await start(files, { namesFiles });
      project.remove('b.step');
      await project.look();
      project.write('b.step', 'another part');
      expect((await project.look()).files).toEqual(['present files/a.step', 'unclear']);
      return project;
    };

    it('goes along with its artifact if that one still has it', async () => {
      const { rename, look } = await start(files);
      rename('b.step', 'a.step');
      expect(await look()).toMatchObject({ files: ['missing', 'moved files/a.step'], asked: [] });
    });

    it.each([
      ['with identifiers', true],
      ['without identifiers', false],
    ])(
      'is a question that stays if that one was asked about itself (%s)',
      async (_, namesFiles) => {
        const { rename, save, look } = await withQuestion(namesFiles);
        rename('b.step', 'a.step');
        expect(await look()).toMatchObject({
          files: ['unclear', 'missing'],
          asked: [{ ...asked[0], doubts: ['came-from-elsewhere'] }],
          entered: [],
        });
        save('a.step', 'three');
        expect(await look()).toMatchObject({ files: ['unclear', 'missing'], asked, entered: [] });
      },
    );

    it('is a question once it is done, if it is still being written there', async () => {
      const { rename, begin, finish, look } = await withQuestion(true);
      rename('b.step', 'a.step');
      begin('a.step', 'three');
      expect((await look()).files).toEqual(['unfinished files/a.step', 'missing']);
      finish('a.step');
      expect(await look()).toMatchObject({ files: ['unclear', 'missing'], asked });
    });

    it("is nobody's if the user has said that it is not the one of the other", async () => {
      const { rename, reject, look } = await withQuestion(true);
      await reject('b.step');
      await look();
      rename('b.step', 'a.step');
      expect((await look()).files).toEqual(['changed files/a.step', 'missing']);
    });
  });

  it.each<[string, (project: Started) => Promise<void> | void]>([
    [
      'a file from outside of the project',
      ({ write, rename }) => {
        write('../outside.step', 'two');
        rename('../outside.step', 'a.step');
      },
    ],
    [
      'a file that was not there in the last run',
      ({ write, rename }) => {
        write('new.step', 'two');
        rename('new.step', 'a.step');
      },
    ],
    [
      'a file that a program was still writing in the last run, to save it',
      async ({ begin, finish, rename, look }) => {
        begin('a.step.saving', 'two');
        await look();
        finish('a.step.saving');
        rename('a.step.saving', 'a.step');
      },
    ],
    [
      'a copy of another file of the project',
      async ({ write, copy, look }) => {
        write('b.step', 'two');
        await look();
        copy('b.step', 'a.step');
      },
    ],
    [
      'a file of the project that no artifact has',
      async ({ write, rename, look }) => {
        write('a (1).step', 'two');
        await look();
        rename('a (1).step', 'a.step');
      },
    ],
    [
      'a file that no artifact has, and that is still being written there',
      async ({ write, rename, begin, finish, look }) => {
        write('a (1).step', 'two');
        await look();
        rename('a (1).step', 'a.step');
        begin('a.step', 'three');
        expect(await look()).toMatchObject({ files: ['unfinished files/a.step'], asked: [] });
        finish('a.step');
      },
    ],
    [
      'the finished file through which a program saves',
      async ({ write, rename, look }) => {
        write('a.step.Xk3f9a', 'two');
        await look();
        rename('a.step.Xk3f9a', 'a.step');
      },
    ],
  ])('%s put in its place: changed, as before', async (_, happens) => {
    for (const namesFiles of [true, false]) {
      const project = await start({ 'a.step': 'one' }, { namesFiles });
      await happens(project);
      expect(await project.look()).toMatchObject({ files: ['changed files/a.step'], asked: [] });
    }
  });

  // The check of the architecture, finding 1
  it('two equal files, one deleted, one moved, a new file at its name: both are asked', async () => {
    const { rename, write, remove, look } = await start({ 'a.step': 'same', 'b.step': 'same' });
    remove('a.step');
    rename('b.step', 'sub/c.step');
    write('b.step', 'another part');
    expect((await look()).files).toEqual(['unclear', 'unclear']);
  });

  it('the names of two files were swapped: both are asked about', async () => {
    const { rename, look } = await start({ 'a.step': 'one', 'b.step': 'two' });
    rename('a.step', 'c.step');
    rename('b.step', 'a.step');
    rename('c.step', 'b.step');
    const { files, asked, free } = await look();
    expect(files).toEqual(['unclear', 'unclear']);
    expect(asked.map(({ candidates }) => candidates)).toEqual([
      ['= files/a.step', 'files/b.step'],
      ['= files/b.step', 'files/a.step'],
    ]);
    // Both are known, so neither is shown as not added.
    expect(free).toEqual([]);
  });
});

/**
 * Some things between two looks leave the disk exactly as if the file had been
 * saved and something else had happened beside it. Nobody can tell, and the
 * wrong file is taken. With a look after each step it is not.
 */
describe('what cannot be told from outside', () => {
  const rename = (from: string, to: string) => (disk: Started) => {
    disk.rename(from, to);
  };
  const write = (path: string) => (disk: Started) => {
    disk.write(path, 'another part');
  };
  const save = (path: string) => (disk: Started) => {
    disk.save(path, 'changed after that');
  };

  it.each([
    [
      '(i) renamed with another ending, a new file at the old name, the renamed one saved',
      [rename('case.step', 'case.stp'), write('case.step'), save('case.stp')],
    ],
    [
      '(ii) moved over another file, a new file at the old name, the moved one saved',
      [rename('case.step', 'lid.step'), write('case.step'), save('lid.step')],
    ],
    [
      '(iii) another known file put in its place, and saved there',
      [rename('lid.step', 'case.step'), save('case.step')],
    ],
  ])('%s', async (_, steps) => {
    const files = { 'case.step': 'one', 'lid.step': 'lid' };
    const closed = await start(files);
    for (const step of steps) step(closed);
    expect((await closed.look()).files[0]).toBe('changed files/case.step');

    const open = await start(files);
    for (const step of steps) {
      step(open);
      expect((await open.look()).files[0]).not.toBe('changed files/case.step');
    }
  });
});
