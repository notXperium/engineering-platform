// Every reference to a text that the core, the modules and the service can give, each with
// parameters as they occur. The tests of "texts" hold the collection against
// it, those of "host" the modules. The lists of the core are complete, or this
// file does not compile.

import type { ConflictCode, ConstraintCode, InputCode } from '@platform/core/engine';
import type { OpenProblemCode, SetAsideReason, TextRef } from '@platform/core/model';
import type { StoreProblem } from '@platform/core/ports';
import { unknownMethod } from '@platform/protocol';

type Params = NonNullable<TextRef['params']>;

const link = '01MA84K7D84N1V4Y5W2K6TT17P';
const line: Params = { file: 'links.jsonl', line: 9 };
const field: Params = { field: 'props.quantity' };

const damagedLine: Record<SetAsideReason, Params> = {
  'not-an-object': line,
  'unsupported-value': line,
  'invalid-id': line,
  'foreign-type': line,
  'duplicate-id': line,
  'id-in-two-files': line,
  'missing-end': line,
  'forbidden-ends': line,
  'same-ends': line,
  'root-with-parent': line,
  'duplicate-link': line,
  'too-many-incoming': line,
  cycle: line,
};

const openProject: Record<OpenProblemCode, Params> = {
  'missing-file': { file: 'project.json' },
  'unreadable-file': { file: 'project.json' },
  'invalid-project': { file: 'project.json' },
  'newer-format': { file: 'project.json' },
  'older-format': { file: 'project.json' },
};

const constraint: Record<ConstraintCode, Params> = {
  required: { field: 'title', expected: 'string', max: 200 },
  'wrong-type': { ...field, expected: 'integer', min: 1 },
  'wrong-form': { field: 'title', expected: 'string', max: 200 },
  'too-long': { field: 'props.label', expected: 'string', max: 40 },
  'too-small': { ...field, expected: 'integer', min: 1 },
  'unknown-choice': { field: 'props.kind', expected: 'enum' },
  'unknown-subfield': { field: 'props.columns.0.color' },
  'unknown-phase': { field: 'props.phase', expected: 'phase' },
  'unknown-metric': { field: 'props.metrics.height' },
  'wrong-unit': { field: 'props.metrics.mass.unit' },
  'not-allowed': { field: 'status' },
  'missing-object': { field: 'props.scope', expected: 'ref' },
  'missing-object-of-entry': { field: `props.nodes.${link}` },
  'missing-end': { link },
  'forbidden-ends': { link, relation: 'realizes' },
  'same-ends': { link, relation: 'relates-to' },
  'root-with-parent': { link, relation: 'contains' },
  'duplicate-link': { link, relation: 'realizes' },
  'too-many-incoming': { link, relation: 'contains' },
  cycle: { link, relation: 'runs-on' },
  'invalid-id': { field: 'id' },
  'id-taken': { field: 'id' },
  'type-changed': { field: 'type' },
  'unknown-field': { field: 'props.color' },
  'duplicate-key': { field: 'key', key: 'EL-004' },
  'missing-root': {},
  'nested-too-deep': {},
  'unknown-type': { field: 'type', type: 'gadget' },
  'root-element': {},
  'has-children': { count: 3 },
  'variant-in-use': { object: link },
  'no-graph-view': { field: 'view' },
  'unknown-module': { field: 'hidden.0', module: 'gadgets' },
  'module-not-hideable': { field: 'hidden.0', module: 'architecture' },
  'nothing-to-undo': {},
  'nothing-to-redo': {},
};

const conflict: Record<ConflictCode, Params> = {
  'field-changed': { field: 'title' },
  'record-changed': {},
  'record-missing': {},
  'record-exists': {},
};

const input: Record<InputCode, Params> = {
  'not-json': { field: 'props' },
  missing: { field: 'title' },
  'wrong-type': { field: 'title' },
  'wrong-value': { field: 'children' },
  'invalid-id': { field: 'about.0' },
  'unknown-field': { field: 'color' },
  'nested-batch': { field: 'commands.0' },
  'unknown-command': { command: 'gadget.create' },
};

const store: Record<Exclude<StoreProblem['code'], OpenProblemCode>, Params> = {
  'disk-failed': {},
  'migration-failed': { version: 2, backup: '2026-12-22T08-00-00Z-migration' },
  'duplicate-project': {},
  'unknown-project': {},
  'unknown-backup': {},
  'project-in-use': {},
  'project-not-open': {},
  'changed-outside': {},
  'invalid-name': {},
  'project-exists': {},
  unexpected: {},
};

/**
 * What the service says itself, in packages/host/src/problems.ts. This package
 * cannot look there; a test in "host" compares the two.
 */
export const serviceTextRefs: readonly TextRef[] = [
  { key: 'error.internal' },
  { key: 'error.not-found.session' },
  { key: 'error.not-found.file' },
  { key: 'error.conflict.outdated' },
  { key: 'error.conflict.unsaved-changes' },
  { key: 'error.internal.trash-failed' },
  { key: 'error.internal.reveal-failed' },
  { key: 'error.internal.diagnostics-failed' },
];

const group = (prefix: string, texts: Readonly<Record<string, Params>>): readonly TextRef[] =>
  Object.entries(texts).map(([name, params]) => ({ key: `${prefix}.${name}`, params }));

export const textRefs: readonly TextRef[] = [
  ...group('finding.damaged-line', damagedLine),
  ...group('finding', {
    'unknown-file': { file: 'tasks.jsonl' },
    'root-replaced': {},
    'faulty-field': field,
    'unknown-field': { field: 'legacyNote' },
    'duplicate-key': { key: 'EL-004' },
    // The module "architecture"
    'interface-ends': { count: 1 },
    'unplaced-element': {},
    // The module "resources"
    'path-too-long': { name: 'mainboard-schematic.pdf' },
    'artifact-fields': {},
    'file-missing': { name: 'case.step', path: 'files/mechanical/case.step' },
    'file-unclear': { name: 'case.step' },
  }),
  ...group('error.open-project', openProject),
  ...group('error.invalid-input', input),
  ...group('error.invalid-input', {
    // The module "resources"
    'path-outside': { field: 'path' },
    'path-not-normal': { field: 'path' },
    'path-empty-name': { field: 'path' },
    'path-relative': { field: 'path', name: '..' },
    'path-forbidden-character': { field: 'path', name: 'a:b.step', character: ':' },
    'path-space-at-edge': { field: 'path', name: 'a.step ' },
    'path-dot-at-end': { field: 'path', name: 'a.' },
    'path-reserved-name': { field: 'path', name: 'aux.h' },
    'path-name-too-long': { field: 'path', name: 'a.step' },
    'wrong-address': { field: 'url' },
  }),
  ...group('error.read-only', { 'managed-field': { field: 'props.path' } }),
  ...group('error.not-found', {
    object: { field: 'id', id: link },
    link: { field: 'id', id: link },
  }),
  ...group('error.constraint', constraint),
  ...group('error.constraint', {
    // The module "architecture"
    'not-an-element': { field: 'parent' },
    'into-itself': { field: 'parent' },
    'into-own-child': { field: 'parent' },
    // The module "resources"
    'not-a-file': { field: 'id' },
    'not-a-web-link': { field: 'id' },
  }),
  ...group('error.conflict', conflict),
  ...serviceTextRefs,
  unknownMethod('gadgets.list').message,
  // Said by the user interface itself, when there is no service any more.
  { key: 'error.internal.connection-closed' },
  ...group('error.store', store),
  ...group('command.project', { rename: {}, update: {}, 'set-modules': {} }),
  ...group('command.object', {
    create: { type: 'requirement' },
    rename: { type: 'element' },
    'change-status': { type: 'requirement' },
    update: { type: 'view' },
    delete: { type: 'requirement', count: 3 },
  }),
  ...group('command.link', { create: {}, update: {}, delete: { count: 3 } }),
  { key: 'command.view.set-nodes', params: { count: 1 } },
  { key: 'command.note.create' },
  ...group('command.element', { create: {}, move: {}, delete: {} }),
  { key: 'command.interface.connect' },
  { key: 'command.requirement.derive' },
  ...group('command.artifact', {
    register: { name: 'case.step' },
    'add-reference': {},
    'update-reference': {},
    'rename-reference': {},
    move: { name: 'case.step' },
    rename: { name: 'case.step' },
    'update-from-disk': { name: 'case.step' },
  }),
  { key: 'command.batch', params: { count: 2 } },
];
