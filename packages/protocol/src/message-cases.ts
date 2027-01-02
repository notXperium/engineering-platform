// Help for the tests of this package, used by nothing else: for every call and
// every event, contents that the protocol allows and contents that it refuses.

import type { Method, Topic } from './index.ts';

type Fields = Readonly<Record<string, unknown>>;

export interface Cases {
  readonly valid: readonly unknown[];
  readonly invalid: readonly (readonly [what: string, content: unknown])[];
}

/**
 * An object with exactly these fields. Every field is tried with a value of
 * another type, every required one is left out. `open` fields hold any JSON.
 */
function form(required: Fields, optional: Fields = {}, open: Fields = {}): Cases {
  const needed = { ...required, ...open };
  const all = { ...needed, ...optional };
  const without = (field: string) =>
    Object.fromEntries(Object.entries(all).filter(([name]) => name !== field));
  return {
    valid: [needed, all, ...Object.keys(optional).map(without)],
    invalid: [
      ...Object.keys(needed).map((field) => [`no "${field}"`, without(field)] as const),
      ...Object.keys(all).map(
        (field) => [`"${field}" set to undefined`, { ...all, [field]: undefined }] as const,
      ),
      ...Object.entries({ ...required, ...optional }).map(
        ([field, value]) =>
          [`"${field}" of a wrong type`, { ...all, [field]: ofAnotherType(value) }] as const,
      ),
      ['an unknown field', { ...all, more: 1 }],
      ['null', null],
      ['a text', 'x'],
      ['a list', []],
    ],
  };
}

function ofAnotherType(value: unknown): unknown {
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return 5;
  return 'x';
}

/** The content is null: there is nothing to say. */
const nothing: Cases = {
  valid: [null],
  invalid: [
    ['an empty object', {}],
    ['a text', 'x'],
  ],
};

/** More that is allowed: the complete content with other values in some fields. */
function allowing(cases: Cases, ...changes: readonly Fields[]): Cases {
  const complete = cases.valid[1] as Fields;
  return {
    ...cases,
    valid: [...cases.valid, ...changes.map((more) => ({ ...complete, ...more }))],
  };
}

/** More that is refused: the complete content with other values in some fields. */
function refusing(cases: Cases, ...changes: readonly (readonly [string, Fields])[]): Cases {
  const complete = cases.valid[1] as Fields;
  const more = changes.map(([what, fields]) => [what, { ...complete, ...fields }] as const);
  return { valid: cases.valid, invalid: [...cases.invalid, ...more] };
}

/** Cases for one field, tried inside the content around it. */
function inside(around: Cases, field: string, inner: Cases): Cases {
  const complete = around.valid[1] as Fields;
  return {
    valid: [...around.valid, ...inner.valid.map((value) => ({ ...complete, [field]: value }))],
    invalid: [
      ...around.invalid,
      ...inner.invalid.map(
        ([what, value]) => [`${field}: ${what}`, { ...complete, [field]: value }] as const,
      ),
    ],
  };
}

function listOf(item: Cases): Cases {
  return {
    valid: [[], item.valid],
    invalid: [
      ['no list', {}],
      ['null', null],
      ...item.invalid.map(([what, value]) => [`an entry: ${what}`, [value]] as const),
    ],
  };
}

function oneOf(...cases: readonly Cases[]): Cases {
  return {
    valid: cases.flatMap(({ valid }) => valid),
    invalid: cases.flatMap(({ invalid }) => invalid),
  };
}

const session = { sessionId: 's' };
const [a, b, c] = ['A', 'B', 'C'].map((end) => `01MA81NE40G4WXZ92EXJWH1MN${end}`) as [
  string,
  string,
  string,
];
const wrongIds = ['', 'a', a.toLowerCase(), `${a}0`];
const object = { id: a, type: 'element', title: 'Sensor', props: { '10': 1, '9': [] }, own: {} };
const link = { id: b, type: 'contains', source: a, target: c };
const project = { formatVersion: 1, id: b, root: a, title: 'Device', counters: { EL: 1 } };

const text = refusing(form({ key: 'error.internal' }, { params: { field: 'title', count: 2 } }), [
  'a parameter that is neither text nor number',
  { params: { list: [] } },
]);
const label = { key: 'command.batch', params: { count: 2 } };

const issue = refusing(
  inside(
    form({ path: 'title', code: 'missing', message: label }, { objectId: a }),
    'message',
    text,
  ),
  ...wrongIds.map((id) => [`the id "${id}"`, { objectId: id }] as const),
);
const error = refusing(
  inside(
    inside(form({ code: 'constraint', message: label }, { issues: [] }), 'issues', listOf(issue)),
    'message',
    text,
  ),
  ['an unknown code', { code: 'other' }],
  ['what was thrown', { cause: 'TypeError' }],
  ['what was thrown, as an error', { cause: new Error('x') }],
);

const field = refusing(
  form({ type: 'string' }, { required: true, max: 200, hidden: true }),
  ['an unknown type', { type: 'color' }],
  ['a field of another type', { min: 1 }],
  ['a way to show a number, on a text', { format: 'bytes' }],
  ['a word instead of yes or no', { hidden: 'yes' }],
);
const schema = inside(
  inside(
    inside(
      form({ types: [], relations: [], metrics: [] }),
      'types',
      listOf(
        inside(
          form(
            { id: 'element', module: 'architecture', file: 'elements', linkable: true, props: {} },
            { keyPrefix: 'EL', statuses: ['draft'], managed: ['title', 'props.path'] },
          ),
          'props',
          {
            valid: [
              Object.fromEntries(
                [
                  ...['text', 'number', 'boolean', 'date', 'phase', 'quantity', 'datetime'].map(
                    (type) => ({ type }),
                  ),
                  { type: 'integer', min: 1, default: 1 },
                  { type: 'integer', format: 'bytes' },
                  { type: 'datetime', default: 'now' },
                  { type: 'enum', values: ['a'] },
                  { type: 'ref', to: ['variant'] },
                  { type: 'list', of: { type: 'list', of: { type: 'string' }, set: true } },
                  {
                    type: 'map',
                    keys: 'id',
                    of: { type: 'object', fields: { x: { type: 'text' } } },
                  },
                ].map((def, index) => [`field${String(index)}`, def]),
              ),
              ...field.valid.map((def) => ({ label: def })),
            ],
            invalid: [
              ...field.invalid.map(([what, def]) => [what, { label: def }] as const),
              ['an unknown way to show a number', { x: { type: 'integer', format: 'miles' } }],
              ['something wrong deep inside', { x: { type: 'list', of: { type: 'color' } } }],
            ],
          },
        ),
      ),
    ),
    'relations',
    listOf(
      refusing(
        form(
          { id: 'contains', module: 'architecture', from: ['element'], to: 'any', props: {} },
          { maxIn: 1, acyclic: true, symmetric: true },
        ),
        ['an unknown word for its ends', { from: 'some' }],
      ),
    ),
  ),
  'metrics',
  listOf(
    refusing(form({ id: 'mass', units: { g: 1 }, aggregate: 'sum' }), [
      'an unknown way to sum up',
      { aggregate: 'max' },
    ]),
  ),
);

/** Of a record, only the fields that hold it together are certain. */
function record(fields: Fields, ids: readonly string[]): Cases {
  return {
    valid: [fields],
    invalid: ids.flatMap((name) => [
      [`no "${name}"`, { ...fields, [name]: undefined }] as const,
      ...wrongIds.map((id) => [`"${id}" as "${name}"`, { ...fields, [name]: id }] as const),
    ]),
  };
}
const objects = record(object, ['id']);
const links = record(link, ['id', 'source', 'target']);
const projects = refusing({ ...record(project, ['id', 'root']), valid: [project, project] }, [
  'no format version',
  { formatVersion: 'x' },
]);

const step = form({ can: true }, { label });
const whole = form({
  rev: 3,
  project,
  schema: schema.valid[0],
  objects: [object],
  links: [link],
  undo: { can: true, label },
  redo: { can: false },
});
const parts = {
  project: projects,
  schema,
  objects: listOf(objects),
  links: listOf(links),
  undo: step,
  redo: step,
};
const snapshot = refusing(
  Object.entries(parts).reduce((cases, [name, part]) => inside(cases, name, part), whole),
  ['a revision below zero', { rev: -1 }],
  ['a broken revision', { rev: 1.5 }],
);

const unknownKind: Cases = {
  valid: [],
  invalid: [['an unknown kind', { kind: 'view', id: a, after: null }]],
};
const newStates = oneOf(
  form({ kind: 'object', id: a, after: object }),
  form({ kind: 'link', id: b, after: link }),
  form({ kind: 'project', after: project }),
  { valid: [{ kind: 'object', id: a, after: null }], invalid: [] },
  { valid: [{ kind: 'link', id: b, after: null }], invalid: [] },
  { valid: [], invalid: [['a project that is gone', { kind: 'project', after: null }]] },
  { valid: [], invalid: [['the old state', { kind: 'object', id: a, before: null, after: null }]] },
  unknownKind,
);
const changes = oneOf(
  form({ kind: 'object', id: a, before: object, after: object }, { missing: [c] }),
  form({ kind: 'link', id: b, before: link, after: link }, { missing: [c] }),
  form({ kind: 'project', before: project, after: project }),
  { valid: [{ kind: 'object', id: a, before: null, after: object }], invalid: [] },
  { valid: [{ kind: 'link', id: b, before: link, after: null }], invalid: [] },
  unknownKind,
);

const time = '2026-12-21T20:15:00Z';
const wrongTimes = ['2026-12-21', '2026-12-21T20:15:00.123Z', '2026-12-21T20:15:00+01:00', ''];
const backup = refusing(
  form({ id: 'x', time, reason: 'daily', objectCount: 3 }),
  ...wrongTimes.map((wrong) => [`the time "${wrong}"`, { time: wrong }] as const),
  ['an unknown reason', { reason: 'weekly' }],
  ['a count below zero', { objectCount: -1 }],
);
const problem = form({ code: 'newer-format', message: label });
const entry = refusing(
  inside(
    inside(
      form(
        // Damaged projects go by the name of their folder.
        { id: 'folder', name: 'Tangara', backups: [] },
        {
          formatVersion: 1,
          lastOpened: time,
          objectCount: 68,
          isOpen: true,
          problem: { code: 'newer-format', message: label },
        },
      ),
      'backups',
      listOf(backup),
    ),
    'problem',
    problem,
  ),
  ...wrongTimes.map((wrong) => [`the time "${wrong}"`, { lastOpened: wrong }] as const),
  ['a closed project that says so', { isOpen: false }],
);

const phase = refusing(
  form({ id: 'concept', title: 'Concept' }),
  ['no id', { id: '' }],
  ['no title', { title: '' }],
);
const command = refusing(form({ name: 'object.create' }, {}, { input: { type: 'element' } }), [
  'no name',
  { name: '' },
]);
const match = refusing(
  form({ field: 'title', start: 0, length: 3 }),
  ['a place before the start', { start: -1 }],
  ['nothing found', { length: 0 }],
);
const hit = refusing(
  inside(form({ id: a, type: 'element', title: 'Sensor', matches: [match.valid[0]] }), 'matches', {
    ...listOf(match),
    valid: [match.valid],
  }),
  ['no place', { matches: [] }],
);
const finding = refusing(
  inside(
    inside(
      form(
        { rule: 'kernel.damaged', severity: 'problem', objects: [a], message: label },
        { source: { file: 'elements', line: 3 } },
      ),
      'source',
      form({ file: 'elements' }, { line: 3 }),
    ),
    'message',
    text,
  ),
  ['an unknown severity', { severity: 'error' }],
  ['a wrong id', { objects: ['a'] }],
);
const setting = (open?: Fields) =>
  refusing(
    form({ ...session, key: 'ui' }, {}, open),
    ...['', '../project', 'a/b', 'state.json', 'x'.repeat(65)].map(
      (key) => [`the key "${key}"`, { key }] as const,
    ),
  );
const anyJson: Cases = {
  valid: [null, false, 0, '', [], {}, { a: [1, { b: null }] }],
  invalid: [
    ['undefined', undefined],
    ['not a number', Number.NaN],
    ['something infinite', [Infinity]],
    ['a date', { at: new Date(0) }],
    ['a map', new Map()],
    ['undefined deep inside', { a: [{ b: undefined }] }],
    ['a list with a gap', Array.from({ length: 2 }).fill(1, 1)],
    ['a circle', circle()],
  ],
};
function circle(): unknown {
  const inner: unknown[] = [];
  inner.push(inner);
  return inner;
}
const revision = refusing(form({ rev: 1 }), ['a revision below zero', { rev: -1 }]);

// The files of the user

const file = 'files/mechanical/case.step';
/** None of them may pass in either direction: they lead out of "files", or are of a computer. */
const wrongPaths = ['', 'files/', 'case.step', '/home/ann/files/a', 'C:\\files\\a', '../files/a'];
const wrongFolders = ['', 'files/', 'filesystem', '/files', 'C:\\files'];
const withPath = (cases: Cases, field: string, wrong = wrongPaths): Cases =>
  refusing(cases, ...wrong.map((path) => [`the path "${path}"`, { [field]: path }] as const));
/** A list of paths that may not be empty, in the field "paths". */
const withPaths = (required: Fields, optional: Fields = {}): Cases =>
  refusing(
    allowing(form({ ...session, paths: [file], ...required }, optional), {
      paths: [file, 'files/Grüße.txt'],
    }),
    ['no paths', { paths: [] }],
    ...wrongPaths.map((path) => [`the path "${path}"`, { paths: [path] }] as const),
  );
/** Each field with the cases of what is in it. */
const insideAll = (around: Cases, fields: Readonly<Record<string, Cases>>): Cases =>
  Object.entries(fields).reduce((cases, [field, inner]) => inside(cases, field, inner), around);

const shownFile = { path: file, size: 3, modified: time };
const candidate = withPath(form(shownFile, { inPlace: true }), 'path');
const unregistered = refusing(
  withPath(form(shownFile, { problem: 'name' }), 'path'),
  ['an unknown problem', { problem: 'color' }],
  ['a size below zero', { size: -1 }],
  ...wrongTimes.map((wrong) => [`the time "${wrong}"`, { modified: wrong }] as const),
);
const unclear = refusing(
  inside(form({ artifact: a, kind: 'replaced', candidates: [] }), 'candidates', listOf(candidate)),
  ['a wrong id', { artifact: 'a' }],
  ['an unknown kind', { kind: 'new' }],
  ['more candidates than are shown', { candidates: Array.from({ length: 6 }).fill(shownFile) }],
);
const status = insideAll(
  refusing(
    form(
      {
        scanning: false,
        watching: true,
        folders: ['files/mechanical'],
        missing: [a],
        unclear: [],
        unregistered: [],
      },
      { problem: problem.valid[0] },
    ),
    ['a wrong id', { missing: ['a'] }],
    ...wrongPaths.map((path) => [`the folder "${path}"`, { folders: [path] }] as const),
  ),
  { unclear: listOf(unclear), unregistered: listOf(unregistered), problem },
);
const leftOut = refusing(form({ name: 'Bracket/a:b.step', reason: 'name' }), [
  'an unknown reason',
  { reason: 'color' },
]);
const selection = insideAll(
  refusing(
    form(
      { token: 't', files: 2, bytes: 9, skipped: 0, rejected: [], byType: [] },
      { folder: 'Bracket' },
    ),
    ['no token', { token: '' }],
    ['fewer files than none', { files: -1 }],
  ),
  { rejected: listOf(leftOut), byType: listOf(form({ folder: 'mechanical', files: 2 })) },
);
const linking = { linkTo: a, role: 'original' };
const wrongLinking = [
  ['an object that cannot be one', { linkTo: 'a' }],
  ['an unknown role', { role: 'copy' }],
] as const;
/** Either an artifact or something at a path, never both. */
const fileOrArtifact = oneOf(
  form({ ...session, id: a }),
  form({ ...session, path: file }),
  { valid: [{ ...session, path: 'files' }], invalid: [] },
  {
    valid: [],
    invalid: [
      ['both', { ...session, id: a, path: file }],
      ['a wrong id', { ...session, id: 'a' }],
      ...wrongFolders.map((path) => [`the path "${path}"`, { ...session, path }] as const),
    ],
  },
);
const progress = (fields: Fields, others: Fields = {}) =>
  refusing(
    form({ ...others, ...fields }),
    ...Object.keys(fields).map((field) => [`"${field}" below zero`, { [field]: -1 }] as const),
  );

export const methodCases: Readonly<Record<Method, { params: Cases; result: Cases }>> = {
  'app.info': {
    params: nothing,
    result: inside(
      form({
        appVersion: '0.1.0',
        formatVersion: 1,
        protocolVersion: 1,
        os: { platform: 'darwin', version: '15.0', arch: 'arm64' },
      }),
      'os',
      form({ platform: 'darwin', version: '15.0', arch: 'arm64' }),
    ),
  },
  'app.saveDiagnostics': {
    params: refusing(form({}, { ...session, includeProject: true }), [
      'a path',
      { path: '/tmp/x.zip' },
    ]),
    result: form({ saved: true }),
  },
  'projects.list': { params: nothing, result: listOf(entry) },
  'projects.create': {
    params: refusing(
      inside(
        inside(
          form(
            { title: 'Tangara', viewTitle: 'System graph', phases: [phase.valid[0]] },
            { description: '', modules: { hidden: ['requirements'] } },
          ),
          'modules',
          // Both lists can be missing, so an empty object is fine.
          form({}, { hidden: ['a'], enabled: [] }),
        ),
        'phases',
        { ...listOf(phase), valid: [[phase.valid[0], { id: 'phase-2', title: 'Ä & B' }]] },
      ),
      ['no phases', { phases: [] }],
      ...['Concept', 'not valid', 'a--b', '-a', 'ä'].map(
        (id) => [`the phase "${id}"`, { phases: [{ id, title: 'Concept' }] }] as const,
      ),
      ['a phase with a title of two lines', { phases: [{ id: 'a', title: 'A\nB' }] }],
      [
        'the same phase twice',
        {
          phases: [
            { id: 'a', title: 'A' },
            { id: 'a', title: 'B' },
          ],
        },
      ],
      ['no title', { title: '' }],
      ['no title for the view', { viewTitle: '' }],
    ),
    result: form({ projectId: a }),
  },
  'projects.restoreBackup': { params: form({ projectId: a, backupId: 'x' }), result: nothing },
  'projects.remove': { params: form({ projectId: a }, { deleteFiles: true }), result: nothing },
  'projects.open': {
    params: refusing(form({ projectId: a }), ['no project', { projectId: '' }]),
    result: inside(
      inside(
        form({ ...session, snapshot: snapshot.valid[0] }, { backupProblem: problem.valid[0] }),
        'snapshot',
        snapshot,
      ),
      'backupProblem',
      problem,
    ),
  },
  'projects.reveal': {
    params: allowing(
      refusing(
        form({ projectId: a }, { file: 'elements.jsonl' }),
        ...[
          '',
          '.',
          '..',
          '../x.jsonl',
          'data/elements.jsonl',
          'C:\\x.jsonl',
          'C:x.jsonl',
          'a\u0000.jsonl',
          'a\nb.jsonl',
          'a\u001f.jsonl',
          'a\u007f.jsonl',
          'a\u0085.jsonl',
          'a\u009f.jsonl',
        ].map((file) => [`the file ${JSON.stringify(file)}`, { file }] as const),
      ),
      ...['project.json', 'schema.json', 'Grüße 1.txt', '..x'].map((file) => ({ file })),
    ),
    result: nothing,
  },
  'projects.close': { params: form(session, { discardUnsaved: true }), result: nothing },
  'session.snapshot': {
    params: refusing(form(session), ['no session', { sessionId: '' }]),
    result: snapshot,
  },
  'session.execute': {
    params: refusing(
      inside(
        inside(
          form({ ...session, command: command.valid[0] }, { baseRev: 3 }),
          'command',
          inside(command, 'input', anyJson),
        ),
        'command',
        command,
      ),
      ['a revision below zero', { baseRev: -1 }],
    ),
    result: inside(form({ rev: 1 }, {}, { result: null }), 'result', anyJson),
  },
  'session.preview': {
    params: inside(form({ ...session, commands: [] }), 'commands', listOf(command)),
    result: inside(
      inside(form({ changes: [], issues: [] }), 'changes', listOf(changes)),
      'issues',
      listOf(issue),
    ),
  },
  'session.undo': { params: form(session), result: revision },
  'session.redo': { params: form(session), result: revision },
  'session.save': { params: form(session), result: nothing },
  'session.search': {
    params: refusing(form({ ...session, text: '' }, { types: ['note'], limit: 20 }), [
      'no hits wanted',
      { limit: 0 },
    ]),
    result: listOf(hit),
  },
  'session.findings': { params: form(session), result: listOf(finding) },
  'local.get': { params: setting(), result: anyJson },
  'local.set': { params: inside(setting({ value: {} }), 'value', anyJson), result: nothing },

  'files.status': { params: form(session), result: status },
  'files.dropped': {
    params: refusing(form({ ...session, token: 't' }), ['no token', { token: '' }]),
    result: inside(form({ selection: selection.valid[0] }), 'selection', selection),
  },
  'files.pick': {
    params: refusing(form({ ...session, what: 'files' }), ['an unknown thing', { what: 'disk' }]),
    result: inside(form({ selection: selection.valid[0] }), 'selection', {
      valid: [null],
      invalid: selection.invalid.filter(([what]) => what !== 'null'),
    }),
  },
  'files.add': {
    params: allowing(
      refusing(
        form(
          { ...session, selection: 't', placement: 'by-type' },
          { ...linking, sameName: 'replace' },
        ),
        ...wrongLinking,
        ['an unknown placement', { placement: 'anywhere' }],
        ...wrongFolders.map(
          (folder) => [`the folder "${folder}"`, { placement: { folder } }] as const,
        ),
        ['a folder with more', { placement: { folder: 'files', name: 'x' } }],
        ['an unknown answer', { sameName: 'ask' }],
      ),
      { placement: 'keep-folder', sameName: 'keep-both' },
      { placement: { folder: 'files' } },
      { placement: { folder: 'files/mechanical' } },
    ),
    result: inside(
      refusing(
        form({ added: [a], replaced: [b], skipped: [], conflicts: [file] }),
        ...wrongPaths.map((path) => [`the path "${path}"`, { conflicts: [path] }] as const),
      ),
      'skipped',
      listOf(leftOut),
    ),
  },
  'files.cancel': {
    params: refusing(form({ ...session, selection: 't' }), ['no token', { selection: '' }]),
    result: nothing,
  },
  'files.register': {
    params: refusing(withPaths({}, linking), ...wrongLinking),
    result: form({ added: [a] }),
  },
  'files.create': {
    params: refusing(
      withPath(form({ ...session, folder: 'files', name: 'a.md' }), 'folder', wrongFolders),
      ['no name', { name: '' }],
    ),
    result: refusing(form({ id: a }), ['a wrong id', { id: 'a' }]),
  },
  'files.createFolder': {
    params: withPath(form({ ...session, path: file }), 'path'),
    result: nothing,
  },
  'files.rename': {
    params: refusing(withPath(form({ ...session, path: file, name: 'a.step' }), 'path'), [
      'no name',
      { name: '' },
    ]),
    result: nothing,
  },
  'files.move': {
    params: withPath(withPaths({ folder: 'files' }), 'folder', wrongFolders),
    result: nothing,
  },
  'files.previewDelete': {
    params: withPaths({}),
    result: refusing(form({ files: 2, artifacts: [a], links: 3 }), [
      'a wrong id',
      { artifacts: ['a'] },
    ]),
  },
  'files.delete': { params: withPaths({}), result: progress({ links: 3 }) },
  'files.resolve': {
    params: inside(
      refusing(form({ ...session, artifact: a, choice: 'none' }), [
        'a wrong id',
        { artifact: 'a' },
      ]),
      'choice',
      {
        valid: [{ path: file }],
        invalid: withPath(form({ path: file }), 'path').invalid,
      },
    ),
    result: nothing,
  },
  'files.open': {
    params: fileOrArtifact,
    result: refusing(form({ how: 'program' }), ['an unknown way', { how: 'magic' }]),
  },
  'files.reveal': { params: fileOrArtifact, result: nothing },
  'files.copyPath': { params: fileOrArtifact, result: nothing },
  'files.read': {
    params: refusing(
      form({ ...session, id: a }, { offset: 0, length: 9 }),
      ['a wrong id', { id: 'a' }],
      ['a place before the start', { offset: -1 }],
      ['nothing wanted', { length: 0 }],
    ),
    result: refusing(
      form({ data: 'AAEC', size: 3, stamp: '3-1', end: true }),
      ['something that is no Base64', { data: 'a b' }],
      ['no stamp', { stamp: '' }],
    ),
  },

  'app.projectsFolder': {
    params: nothing,
    result: inside(
      form({ folder: '/home/ann/projects' }, { problem: problem.valid[0] }),
      'problem',
      problem,
    ),
  },
  'app.moveProjects': {
    params: nothing,
    result: inside(
      form({ moved: true }, { oldFoldersKept: problem.valid[0] }),
      'oldFoldersKept',
      problem,
    ),
  },
  'app.cancelMove': { params: nothing, result: nothing },
  'app.useUsualFolder': { params: nothing, result: nothing },
};

export const topicCases: Readonly<Record<Topic, Cases>> = {
  'session.changed': refusing(
    inside(
      inside(
        inside(
          form({
            ...session,
            rev: 4,
            origin: 'user',
            label,
            changes: [],
            undo: { can: true, label },
            redo: { can: false },
          }),
          'changes',
          listOf(newStates),
        ),
        'undo',
        step,
      ),
      'redo',
      step,
    ),
    ['an unknown origin', { origin: 'somebody' }],
  ),
  'session.saved': form({ ...session, rev: 4 }),
  'session.saveFailed': inside(form({ ...session, error: error.valid[0] }), 'error', error),
  'session.findingsChanged': form(session),
  'session.reloaded': inside(
    inside(
      refusing(
        form({ ...session, reason: 'outside', snapshot: snapshot.valid[0] }, { skipped: [] }),
        ['an unknown reason', { reason: 'weather' }],
      ),
      'snapshot',
      snapshot,
    ),
    'skipped',
    listOf(inside(form({ label }), 'label', text)),
  ),
  'files.changed': inside(form({ ...session, status: status.valid[0] }), 'status', status),
  'files.progress': progress({ files: 1, bytes: 9 }, { ...session, selection: 't' }),
  'app.moveProgress': progress({ files: 1, bytes: 9, totalFiles: 2, totalBytes: 20 }),
};

export const errorCases = error;
