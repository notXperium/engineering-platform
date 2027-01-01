/** The members of a list by what they have in common, in the order of the list. */
export function groupBy<Key, T>(
  all: readonly T[],
  keyOf: (one: T) => Key,
): ReadonlyMap<Key, readonly T[]> {
  const groups = new Map<Key, T[]>();
  for (const one of all) {
    const key = keyOf(one);
    const group = groups.get(key);
    if (group) group.push(one);
    else groups.set(key, [one]);
  }
  return groups;
}

/** All empty files have the same hash, so it says nothing about them. */
export const hasContent = ({ size }: { readonly size: number }): boolean => size > 0;
