// Finds objects by short name, title and description (docs/design.md, section
// 15.2, "No results"). Notes keep their text in title and description.

import type { Graph } from './graph.ts';
import type { Id } from './identifiers.ts';
import { isJsonList, isJsonObject } from './json.ts';
import { descriptionOf, keyOf, titleOf, type ModelObject } from './record.ts';
import { schemaIndex } from './schema.ts';

export interface FoundObject {
  readonly id: Id;
  readonly type: string;
  readonly title: string;
  /** Where the text was found, counted in the text of the field as it is. */
  readonly matches: readonly {
    readonly field: 'key' | 'title' | 'description';
    readonly start: number;
    readonly length: number;
  }[];
}

interface SearchField {
  readonly name: 'key' | 'title' | 'description';
  readonly folded: string;
}

/**
 * The searched texts of an object, ready to be compared. An object never
 * changes; a changed one is another object and comes in here by itself.
 */
const index = new WeakMap<ModelObject, readonly SearchField[]>();

function fieldsOf(object: ModelObject): readonly SearchField[] {
  const known = index.get(object);
  if (known) return known;
  const texts = {
    key: keyOf(object),
    title: titleOf(object),
    description: descriptionOf(object),
  } as const;
  const names = ['key', 'title', 'description'] as const;
  const fields = names.flatMap((name) => {
    const text = texts[name];
    return text === undefined ? [] : [{ name, folded: fold(text) }];
  });
  index.set(object, fields);
  return fields;
}

/** Small letters, each at the place where the large one was: matches name places in the text. */
export function fold(text: string): string {
  const small = text.toLowerCase();
  if (small.length === text.length) return small;
  return [...text]
    .map((letter) => {
      const one = letter.toLowerCase();
      return one.length === letter.length ? one : letter;
    })
    .join('');
}

export interface SearchOptions {
  readonly types?: readonly string[];
  readonly limit?: number;
}

/** The best one first; objects of hidden modules are left out (03-module.md, section 5). */
export function searchObjects(
  graph: Graph,
  text: string,
  { types, limit }: SearchOptions = {},
): readonly FoundObject[] {
  const wanted = fold(text.trim().normalize('NFC'));
  if (wanted === '') return [];
  const hidden = hiddenTypes(graph);
  const found = graph.objects().flatMap((object) => {
    if (hidden.has(object.type) || (types && !types.includes(object.type))) return [];
    const matches = fieldsOf(object).flatMap(({ name, folded }) => {
      const start = folded.indexOf(wanted);
      return start < 0 ? [] : [{ field: name, start, length: wanted.length, folded }];
    });
    const [first] = matches;
    return first ? [{ object, matches, rank: Math.min(...matches.map(rankOf)) }] : [];
  });
  // Sorting keeps the order of the objects among equals.
  return found
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ object, matches }) => ({
      id: object.id,
      type: object.type,
      title: titleOf(object) ?? '',
      matches: matches.map(({ field, start, length }) => ({ field, start, length })),
    }));
}

interface Match {
  readonly field: SearchField['name'];
  readonly start: number;
  readonly length: number;
  readonly folded: string;
}

/** The smaller, the better. */
function rankOf({ field, start, length, folded }: Match): number {
  if (field === 'description') return 6;
  const isKey = field === 'key';
  if (start === 0 && length === folded.length) return isKey ? 0 : 1;
  if (start === 0) return isKey ? 2 : 3;
  return /[\p{L}\p{N}]/u.test(folded.charAt(start - 1)) || isKey ? 5 : 4;
}

function hiddenTypes(graph: Graph): ReadonlySet<string> {
  const { modules } = graph.project;
  const hidden = isJsonObject(modules) ? modules['hidden'] : undefined;
  if (!isJsonList(hidden)) return new Set();
  const { types } = schemaIndex(graph.schema);
  return new Set(
    [...types.values()].filter(({ module }) => hidden.includes(module)).map(({ id }) => id),
  );
}
