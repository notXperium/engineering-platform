import { execFileSync } from 'node:child_process';

/** Asks the REST interface of GitHub; "address" starts with "repos/". */
export type Get = (address: string) => unknown;

export const getFromGitHub: Get = (address) =>
  JSON.parse(execFileSync('gh', ['api', address], { encoding: 'utf8', maxBuffer: 2 ** 28 }));

const pageSize = 100;

/** All entries of a list that GitHub hands out in pages. */
export function readAll<T>(get: Get, address: string, entriesOf: (page: unknown) => T[]): T[] {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const separator = address.includes('?') ? '&' : '?';
    const entries = entriesOf(
      get(`${address}${separator}per_page=${String(pageSize)}&page=${String(page)}`),
    );
    all.push(...entries);
    if (entries.length < pageSize) return all;
  }
}
