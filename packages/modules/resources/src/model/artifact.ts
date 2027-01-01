// Which fields an artifact has, by its kind, and what they look like
// (01-datenschema.md, section 7.9, rule 1). The schema cannot say that.

import { propsOf, type JsonValue, type ModelObject } from '@platform/core/model';
import { pathFault } from './paths.ts';

const fieldsByKind = {
  file: ['path', 'size', 'hash'],
  bundle: ['path', 'members'],
  url: ['url'],
  cloud: ['url'],
  repo: ['url'],
} as const;

export type ArtifactKind = keyof typeof fieldsByKind;

const kinds = Object.keys(fieldsByKind) as ArtifactKind[];

/** undefined if the line says something else than the kinds this version knows. */
export function kindOf(artifact: ModelObject): ArtifactKind | undefined {
  const { kind } = propsOf(artifact);
  return kinds.find((known) => known === kind);
}

/** "sha256:" and 64 small hexadecimal digits, as Git LFS names a content. */
export const isHash = (value: JsonValue | undefined): value is string =>
  typeof value === 'string' && /^sha256:[0-9a-f]{64}$/.test(value);

/** The application opens nothing else. */
export const isAddress = (value: JsonValue | undefined): value is string =>
  typeof value === 'string' && /^https?:\/\/./.test(value);

const hasForm: Readonly<Record<string, (value: JsonValue) => boolean>> = {
  path: (value) => typeof value === 'string' && !pathFault(value),
  hash: isHash,
  url: isAddress,
};

/**
 * The fields that keep an artifact from being what its kind says: one is
 * missing, belongs to another kind, or does not have its form. Commands never
 * leave any; they come from outside. Such an artifact takes no part when the
 * files are compared with the model.
 */
export function faultyFields(artifact: ModelObject): readonly string[] {
  const kind = kindOf(artifact);
  if (!kind) return ['kind'];
  const props = propsOf(artifact);
  const own: readonly string[] = fieldsByKind[kind];
  const all = [...new Set<string>(Object.values(fieldsByKind).flat())];
  return all.filter((field) => {
    const value = props[field];
    if (value === undefined || !own.includes(field))
      return own.includes(field) !== (value !== undefined);
    return hasForm[field]?.(value) === false;
  });
}
