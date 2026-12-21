export type JsonValue = null | boolean | number | string | readonly JsonValue[] | JsonObject;
export interface JsonObject {
  readonly [key: string]: JsonValue | undefined;
}

export type ParsedObject =
  | { readonly ok: true; readonly value: JsonObject }
  | { readonly ok: false; readonly reason: 'not-an-object' | 'unsupported-value' };

/** Ascending by UTF-16 code units: the order of everything that is sorted in a data file. */
export function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isJsonObject(value: JsonValue | undefined): value is JsonObject {
  return typeof value === 'object' && value !== null && !isJsonList(value);
}

/** Array.isArray does not narrow readonly arrays. */
export function isJsonList(value: JsonValue | undefined): value is readonly JsonValue[] {
  return Array.isArray(value);
}

/** The value of an own field, never something inherited such as "constructor". */
export function ownValue<T>(record: Readonly<Record<string, T>>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

/**
 * Reads the text of one JSON object. What JavaScript cannot hold without
 * changing it is refused, because writing it again would lose data.
 */
export function parseJsonObject(text: string): ParsedObject {
  let value: JsonValue;
  try {
    value = JSON.parse(text) as JsonValue;
  } catch {
    return { ok: false, reason: 'not-an-object' };
  }
  if (!isJsonObject(value)) return { ok: false, reason: 'not-an-object' };
  if (changesNumbers(text) || isNestedTooDeep(text, value)) {
    return { ok: false, reason: 'unsupported-value' };
  }
  return { ok: true, value };
}

export type JsonToken = { readonly text: string; readonly index: number };

/** Strings, numbers and brackets of a valid JSON text, in order. */
export function* jsonTokens(text: string): Generator<JsonToken> {
  for (const match of text.matchAll(/"[^"\\]*(?:\\.[^"\\]*)*"|-?\d[\d.eE+-]*|[{}[\]]/g)) {
    yield { text: match[0], index: match.index };
  }
}

/** Only numbers this long, or with an exponent, can be out of reach. */
const longNumber = /[:,[]\s*-?(?:[\d.]{16}|[\d.]+[eE])/;

function changesNumbers(text: string): boolean {
  if (!longNumber.test(text)) return false;
  for (const token of jsonTokens(text)) {
    if (/^[-\d]/.test(token.text) && !isKept(token.text)) return true;
  }
  return false;
}

function isKept(literal: string): boolean {
  const value = Number(literal);
  if (!Number.isFinite(value)) return false;
  if (/^-?\d+$/.test(literal)) return literal === '-0' || String(value) === literal;
  // A fraction may be rounded to the shortest text that means the same number, but not to nothing.
  return value !== 0 || !/^[-0.]*[1-9]/.test(literal);
}

const MAX_DEPTH = 100;

function isNestedTooDeep(text: string, value: JsonValue): boolean {
  // With so few brackets it cannot be, and almost every line has few.
  if (text.split(/[{[]/, MAX_DEPTH + 2).length <= MAX_DEPTH + 1) return false;
  return isDeeperThan(value, MAX_DEPTH);
}

function isDeeperThan(value: JsonValue | undefined, depth: number): boolean {
  if (typeof value !== 'object' || value === null) return false;
  if (depth === 0) return true;
  const inner = isJsonList(value) ? value : Object.values(value);
  return inner.some((item) => isDeeperThan(item, depth - 1));
}
