// Commands for files and web links (02-befehle.md, section 7, "Resources").
// None of them touches a file: what is on the disk, the service has found out
// before, and the internal commands believe it.

import {
  createObject,
  defineCommand,
  idInput,
  issue,
  refuse,
  requireObject,
  type Transaction,
} from '@platform/core/engine';
import { propsOf, titleOf, z, type GraphReader, type Id } from '@platform/core/model';
import {
  ARTIFACT,
  folderOfPath,
  isAddress,
  isHash,
  kindOf,
  nameOfPath,
  pathFault,
  type PathFault,
} from '../model/index.ts';

const module = 'resources';

/** What this module refuses besides the rules of the core. */
export type ResourcesConstraint = 'not-a-file' | 'not-a-web-link';
export type ResourcesInput = PathFault['code'] | 'wrong-address';

const size = z.int().min(0);
const hash = z.string().refine(isHash);
const referenceKind = z.enum(['url', 'cloud']);

/** A web page or a document in the cloud. There is no file, so the user may name it freely. */
export const addReference = defineCommand({
  name: 'artifact.addReference',
  module,
  input: z.strictObject({
    title: z.string(),
    url: z.string(),
    kind: referenceKind.optional(),
    id: idInput.optional(),
  }),
  run(tx, { title, url, kind = 'url', id }) {
    checkAddress(url);
    return createObject(tx, { type: ARTIFACT, title, id, props: { kind, url } });
  },
  label: () => ({ key: 'command.artifact.add-reference' }),
});

export const updateReference = defineCommand({
  name: 'artifact.updateReference',
  module,
  input: z.strictObject({
    id: idInput,
    title: z.string().optional(),
    url: z.string().optional(),
    kind: referenceKind.optional(),
  }),
  run(tx, { id, title, url, kind }) {
    requireKind(tx, id, ['url', 'cloud'], 'not-a-web-link');
    if (url !== undefined) checkAddress(url);
    tx.patchObject(id, {
      ...(title !== undefined && { title }),
      props: { ...(url !== undefined && { url }), ...(kind !== undefined && { kind }) },
    });
  },
  label: ({ title, url, kind }) => ({
    key:
      title !== undefined && url === undefined && kind === undefined
        ? 'command.artifact.rename-reference'
        : 'command.artifact.update-reference',
  }),
});

/**
 * Takes in a file that lies under `path`. Another artifact may have the same
 * path: one whose file is missing (01-datenschema.md, section 7.9, rule 5).
 */
export const register = defineCommand({
  name: 'artifact.register',
  module,
  internal: true,
  input: z.strictObject({ path: z.string(), size, hash, id: idInput.optional() }),
  run(tx, { id, ...file }) {
    checkPath(file.path);
    const title = nameOfPath(file.path);
    return createObject(tx, { type: ARTIFACT, title, id, props: { kind: 'file', ...file } });
  },
  label: ({ path }) => ({ key: 'command.artifact.register', params: { name: nameOfPath(path) } }),
});

/** The file now lies under `path`, and if size and hash are given, its content is another one. */
export const relink = defineCommand({
  name: 'artifact.relink',
  module,
  internal: true,
  input: z
    .strictObject({ id: idInput, path: z.string(), size: size.optional(), hash: hash.optional() })
    .superRefine((input, context) => {
      // One without the other would say that only half of a content is new.
      for (const [given, other] of [
        ['size', 'hash'],
        ['hash', 'size'],
      ] as const) {
        if (input[given] !== undefined && input[other] === undefined) {
          context.addIssue({ code: 'custom', path: [other] });
        }
      }
    }),
  run(tx, { id, path, size, hash }) {
    requireKind(tx, id, ['file'], 'not-a-file');
    checkPath(path);
    const content = size === undefined || hash === undefined ? {} : { size, hash };
    tx.patchObject(id, { title: nameOfPath(path), props: { path, ...content } });
  },
  label({ id, path }, _, before) {
    const artifact = before.object(id);
    const old = artifact ? propsOf(artifact)['path'] : undefined;
    const isRenamed = typeof old === 'string' && folderOfPath(old) === folderOfPath(path);
    const key = isRenamed ? 'command.artifact.rename' : 'command.artifact.move';
    return { key, params: { name: nameOfPath(path) } };
  },
});

/** The content of the file is another one. */
export const updateFromDisk = defineCommand({
  name: 'artifact.updateFromDisk',
  module,
  internal: true,
  input: z.strictObject({ id: idInput, size, hash }),
  run(tx, { id, ...content }) {
    requireKind(tx, id, ['file'], 'not-a-file');
    tx.patchObject(id, { props: content });
  },
  label: ({ id }, _, before) => ({
    key: 'command.artifact.update-from-disk',
    params: { name: nameIn(before, id) },
  }),
});

function nameIn(graph: GraphReader, id: Id): string {
  const artifact = graph.object(id);
  return (artifact && titleOf(artifact)) ?? '';
}

function requireKind(
  tx: Transaction,
  id: Id,
  kinds: readonly string[],
  code: ResourcesConstraint,
): void {
  const object = requireObject(tx, id, 'id');
  const kind = object.type === ARTIFACT ? kindOf(object) : undefined;
  if (kind === undefined || !kinds.includes(kind)) {
    refuse('constraint', [issue('constraint', code, { path: ['id'], objectId: id })]);
  }
}

function checkPath(path: string): void {
  const fault = pathFault(path);
  if (!fault) return;
  const { code, ...params } = fault;
  refuse('invalid-input', [issue('invalid-input', code, { path: ['path'], params })]);
}

function checkAddress(url: string): void {
  if (!isAddress(url)) {
    refuse('invalid-input', [issue('invalid-input', 'wrong-address', { path: ['url'] })]);
  }
}
