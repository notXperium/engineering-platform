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
 * changing it is refused, because writing it again would lose data: certain
 * numbers, a key that stands twice in one object, a very deep nesting.
 */
export function parseJsonObject(text: string): ParsedObject {
  let value: JsonValue;
  try {
    value = JSON.parse(text) as JsonValue;
  } catch {
    return { ok: false, reason: 'not-an-object' };
  }
  if (!isJsonObject(value)) return { ok: false, reason: 'not-an-object' };
  if (changesNumbers(text) || isNestedTooDeep(text, value) || repeatsKeys(text, value)) {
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
  // A fraction may be rounded to the shortest text that means the same number. Beyond the
  // whole numbers that JavaScript counts exactly, and next to zero, that would be another number.
  const size = Math.abs(value);
  const isRounded = size <= Number.MAX_SAFE_INTEGER && size >= SMALLEST_EXACT;
  return isRounded || decimal(literal) === decimal(String(value));
}

/** Below it, numbers have fewer digits the smaller they are. */
const SMALLEST_EXACT = 2.2250738585072014e-308;

/** The same text for every way to write a decimal number: "-1.50e3" and "-1500" give "-15e2". */
function decimal(literal: string): string {
  const [, sign = '', whole = '', fraction = '', exponent = '0'] =
    /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(literal) ?? [];
  const digits = (whole + fraction).replace(/^0+/, '');
  const significant = digits.replace(/0+$/, '');
  if (significant === '') return '0';
  const shift = Number(exponent) - fraction.length + digits.length - significant.length;
  return `${sign}${significant}e${shift}`;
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

/** JSON.parse keeps only the last value of a key that stands twice in an object. */
function repeatsKeys(text: string, value: JsonValue): boolean {
  const kept = countKeys(value);
  // Quick look first: every key ends like this. A text can hold the same characters.
  if ((text.match(/"\s*:/g)?.length ?? 0) === kept) return false;
  let keys = 0;
  for (const token of jsonTokens(text)) {
    if (token.text.startsWith('"') && isKey(text, token)) keys++;
  }
  return keys !== kept;
}

/** Is this text the key of a field, not a value? */
export function isKey(text: string, token: JsonToken): boolean {
  let next = token.index + token.text.length;
  while (/\s/.test(text.charAt(next))) next++;
  return text.charAt(next) === ':';
}

function countKeys(value: JsonValue | undefined): number {
  if (typeof value !== 'object' || value === null) return 0;
  if (isJsonList(value)) return value.reduce<number>((sum, item) => sum + countKeys(item), 0);
  const items = Object.values(value);
  return items.reduce<number>((sum, item) => sum + countKeys(item), items.length);
}
