// Writes JSON with the keys in a defined order. A JavaScript object cannot be
// relied on for that: it moves keys that look like numbers to the front.

import { compareText, isJsonList, type JsonValue } from './json.ts';

/** One line without spaces. Keys at the top in the given order, all others ascending. */
export function compactJson(value: JsonValue, order: readonly string[] = []): string {
  return write(value, order, '', '');
}

/** The form of project.json and schema.json: indented by two spaces, with a final line feed. */
export function prettyJson(value: JsonValue, order: readonly string[] = []): string {
  return `${write(value, order, '\n', '  ')}\n`;
}

/** `newline` is the line feed with the present indentation, or empty for one line. */
function write(
  value: JsonValue,
  order: readonly string[],
  newline: string,
  indent: string,
): string {
  if (typeof value !== 'object' || value === null) return JSON.stringify(value);
  const inner = newline + indent;
  if (isJsonList(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => write(item, [], inner, indent));
    return `[${inner}${items.join(`,${inner}`)}${newline}]`;
  }
  const colon = indent === '' ? ':' : ': ';
  const fields: string[] = [];
  for (const key of orderedKeys(value, order)) {
    const item = value[key];
    if (item === undefined) continue;
    fields.push(JSON.stringify(key) + colon + write(item, [], inner, indent));
  }
  if (fields.length === 0) return '{}';
  return `{${inner}${fields.join(`,${inner}`)}${newline}}`;
}

function orderedKeys(object: object, order: readonly string[]): string[] {
  const keys = Object.keys(object);
  if (order.length === 0) return keys.sort(compareText);
  const others = keys.filter((key) => !order.includes(key)).sort(compareText);
  return [...order.filter((key) => Object.hasOwn(object, key)), ...others];
}
