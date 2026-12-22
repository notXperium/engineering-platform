// The search of the service for tests. It finds the same as the real one, in
// the same order (packages/host/src/search.ts); the shared tests in
// service-contract.ts hold both against each other.

import {
  descriptionOf,
  keyOf,
  schemaIndex,
  titleOf,
  type Graph,
  type ModelObject,
} from '@platform/core/model';
import type { MethodMap, SearchHit } from '@platform/protocol';

type Search = Omit<MethodMap['session.search']['params'], 'sessionId'>;

/** The best one first, without the objects of hidden modules. */
export function search(graph: Graph, { text, types, limit }: Search): readonly SearchHit[] {
  const wanted = text.trim().normalize('NFC').toLowerCase();
  if (wanted === '') return [];
  const { modules } = graph.project;
  const { hidden = [] } = (modules ?? {}) as { readonly hidden?: readonly string[] };
  const moduleOf = ({ type }: ModelObject) => schemaIndex(graph.schema).types.get(type)?.module;
  return graph
    .objects()
    .filter(({ type }) => !types || types.includes(type))
    .filter((object) => !hidden.includes(moduleOf(object) ?? ''))
    .flatMap((object) => {
      const texts = [
        ['key', keyOf(object)],
        ['title', titleOf(object)],
        ['description', descriptionOf(object)],
      ] as const;
      const found = texts.flatMap(([field, value = '']) => {
        const start = value.toLowerCase().indexOf(wanted);
        const rank = rankOf(field, value.toLowerCase(), start, wanted.length);
        return start < 0 ? [] : [{ match: { field, start, length: wanted.length }, rank }];
      });
      const { id, type } = object;
      const matches = found.map(({ match }) => match);
      const hit = { id, type, title: titleOf(object) ?? '', matches };
      return found.length > 0 ? [{ hit, rank: Math.min(...found.map(({ rank }) => rank)) }] : [];
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ hit }) => hit);
}

/** All of the short name or title, its start, the start of a word, anywhere; then the description. */
function rankOf(field: string, text: string, start: number, length: number): number {
  if (field === 'description') return 6;
  if (start === 0) return (length === text.length ? 0 : 2) + (field === 'key' ? 0 : 1);
  const isStartOfWord = !/[\p{L}\p{N}]/u.test(text.charAt(start - 1));
  return field === 'title' && isStartOfWord ? 4 : 5;
}
