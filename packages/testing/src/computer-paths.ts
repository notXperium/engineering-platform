// No result, no problem and no hint of the files may name a path of the
// computer (packages/core/src/ports/work-files.ts). This looks at everything
// that comes out, whoever asked for it, so no test can forget to.

import type { WorkFiles } from '@platform/core/ports';

type Call = (...all: readonly unknown[]) => unknown;
const isCall = (value: unknown): value is Call => typeof value === 'function';
const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

/** Names of functions and values, also those that come from a class. */
const membersOf = (value: object): readonly string[] => {
  const names = new Set(Object.getOwnPropertyNames(value));
  const above = Object.getPrototypeOf(value) as object | null;
  if (above && above !== Object.prototype) {
    for (const name of Object.getOwnPropertyNames(above)) names.add(name);
  }
  return [...names].filter((name) => name !== 'constructor');
};
const memberOf = (value: object, name: string | symbol): unknown =>
  Reflect.get(value, name, value) as unknown;

/**
 * The same files. Calls `onLeak` with where it was for every text that has one
 * of the folders in it.
 */
export function watchForComputerPaths(
  files: WorkFiles,
  folders: readonly string[],
  onLeak: (where: string) => void,
): WorkFiles {
  const forbidden = folders.flatMap((folder) => [folder, folder.replaceAll('\\', '/')]);

  const look = (where: string, value: unknown, seen = new Set<unknown>()): void => {
    if (typeof value === 'string') {
      if (forbidden.some((folder) => value.includes(folder))) onLeak(where);
    } else if (isObject(value) && !seen.has(value) && !ArrayBuffer.isView(value)) {
      seen.add(value);
      for (const name of membersOf(value)) {
        look(`${where}.${name}`, name, seen);
        look(`${where}.${name}`, memberOf(value, name), seen);
      }
    }
  };

  const hasCalls = (value: unknown): value is object =>
    isObject(value) && membersOf(value).some((name) => isCall(memberOf(value, name)));

  /** What comes out: looked at now, and if it has functions, whatever they give later. */
  const out = (where: string, value: unknown): unknown => {
    look(where, value);
    if (hasCalls(value)) return guard(where, value);
    const inside = isObject(value) ? memberOf(value, 'value') : undefined;
    return hasCalls(inside)
      ? { ...(value as object), value: guard(`${where}.value`, inside) }
      : value;
  };

  /** What goes in: functions in it are told something, and that comes out as well. */
  const into = (where: string, value: unknown): unknown => {
    if (isCall(value)) {
      return (...told: readonly unknown[]) => {
        look(where, told);
        return value(...told);
      };
    }
    if (!isObject(value) || Array.isArray(value)) return value;
    if (!hasCalls(value)) return value;
    return Object.fromEntries(
      membersOf(value).map((name) => [name, into(`${where}.${name}`, memberOf(value, name))]),
    );
  };

  const guard = <T extends object>(where: string, target: T): T =>
    new Proxy(target, {
      get: (object, name) => {
        const value = memberOf(object, name);
        const place = `${where}.${String(name)}`;
        if (!isCall(value)) return value;
        return (...all: readonly unknown[]) => {
          const given: unknown = value.apply(
            object,
            all.map((one) => into(place, one)),
          );
          if (!(given instanceof Promise)) return out(place, given);
          return given.then(
            (result: unknown) => out(place, result),
            (cause: unknown) => {
              look(place, cause);
              throw cause;
            },
          );
        };
      },
    });

  return guard('files', files);
}
