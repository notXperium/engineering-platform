/** ULID: 26 characters, ascending in the order of creation (01-datenschema.md, section 4). */
export type Id = string;

const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const idPattern = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/;

export function isId(value: unknown): value is Id {
  return typeof value === 'string' && idPattern.test(value);
}

/** The moment of creation, in milliseconds since 1970 (UTC). It is part of the identifier. */
export function creationTime(id: Id): number {
  let time = 0;
  for (const char of id.slice(0, 10)) time = time * 32 + alphabet.indexOf(char);
  return time;
}

/** The short name shown to the user: "REQ-012". */
export function formatKey(prefix: string, number: number): string {
  return `${prefix}-${String(number).padStart(3, '0')}`;
}

export function parseKey(key: string): { prefix: string; number: number } | undefined {
  const [, prefix, digits] = /^([A-Z]+)-(\d{3,})$/.exec(key) ?? [];
  if (prefix === undefined || digits === undefined) return undefined;
  return { prefix, number: Number(digits) };
}
