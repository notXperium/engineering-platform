/** Runs actions, but at most so many at the same time. The others wait for their turn. */
export function limitTo(count: number): <T>(action: () => Promise<T>) => Promise<T> {
  let free = count;
  const waiting: (() => void)[] = [];
  return async (action) => {
    if (free > 0) free--;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await action();
    } finally {
      const next = waiting.shift();
      // The place goes to the next one directly, so nobody can slip in between.
      if (next) next();
      else free++;
    }
  };
}
