/** Deep enough for a line with a list of links. */
const DEPTH = 3;

/**
 * Gives back `before` if `now` says the same: every field is the same value, or
 * a list or a plain object with the same values. React then has nothing to do.
 */
export function reuse<Value extends object>(before: Value | undefined, now: Value): Value {
  return before !== undefined && isAlike(before, now, DEPTH) ? before : now;
}

function isAlike(a: unknown, b: unknown, depth: number): boolean {
  if (Object.is(a, b)) return true;
  if (depth === 0 || !isPlain(a) || !isPlain(b)) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && isAlike(a[key], b[key], depth - 1))
  );
}

function isPlain(value: unknown): value is Readonly<Record<string, unknown>> {
  if (typeof value !== 'object' || value === null) return false;
  const kind: unknown = Object.getPrototypeOf(value);
  return kind === Object.prototype || kind === Array.prototype;
}
