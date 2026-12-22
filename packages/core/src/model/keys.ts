import type { GraphReader } from './graph.ts';
import { formatKey } from './identifiers.ts';
import { counterOf } from './record.ts';

/**
 * The next short name for a prefix: one more than the counter says. Names in
 * use are skipped, which only matters if the counter was damaged from outside.
 * Whoever gives the name away raises the counter in the same change.
 */
export function nextKey(
  graph: Pick<GraphReader, 'project' | 'objectsWithKey'>,
  prefix: string,
): { readonly key: string; readonly number: number } {
  let number = counterOf(graph.project, prefix) + 1;
  while (graph.objectsWithKey(formatKey(prefix, number)).length > 0) number++;
  return { key: formatKey(prefix, number), number };
}
