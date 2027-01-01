/**
 * Runs the action for every item, at most so many at the same time, beginning
 * them in their order. After a failure no other one is begun. It ends, with the
 * first failure, only when nothing is under way any more.
 */
export async function forEachTogether<T>(
  items: Iterable<T>,
  count: number,
  action: (item: T) => Promise<void>,
): Promise<void> {
  const waiting = [...items].values();
  const failures: unknown[] = [];
  const work = async (): Promise<void> => {
    // All of them take from the same list.
    for (const item of waiting) {
      try {
        await action(item);
      } catch (error) {
        failures.push(error);
      }
      if (failures.length > 0) return;
    }
  };
  await Promise.all(Array.from({ length: count }, work));
  if (failures.length > 0) throw failures[0];
}
