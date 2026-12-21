// Deterministische Schreibweise (docs/architecture/01-datenschema.md, Abschnitt 3).
// Derselbe Modellzustand ergibt dieselben Bytes.

import {
  DEFAULT_CURRENCY,
  LINK_FIELD_ORDER,
  OBJECT_FIELD_ORDER,
  PROJECT_FIELD_ORDER,
  relationById,
  typeById,
  type PropDef,
} from './schema.ts';

// Canonical values keep the order of object keys explicitly. A plain
// JavaScript object cannot do this: it always puts keys that look like array
// indices ("9", "10") first, in numeric order, whatever order they were added in.
export class CanonObject {
  readonly entries: ReadonlyArray<readonly [string, Canon]>;
  constructor(entries: ReadonlyArray<readonly [string, Canon]>) {
    this.entries = entries;
  }
  get(key: string): Canon | undefined {
    return this.entries.find(([k]) => k === key)?.[1];
  }
}
export type Canon = boolean | number | string | Canon[] | CanonObject;

// Reihenfolge wie der Vergleich `<` in JavaScript: nach UTF-16-Codeeinheiten.
export const byCodeUnit = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const own = (value: object, key: string): unknown => (Object.hasOwn(value, key) ? (value as Record<string, unknown>)[key] : undefined);

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value as object).length === 0;
  return false;
}

function nfc(text: string): string {
  return text.normalize('NFC').replace(/\r\n?/g, '\n');
}

// Builds an object from entries in the given key order, dropping empty values.
function objectOf(entries: Array<readonly [string, Canon | undefined]>): CanonObject | undefined {
  const kept = entries.filter((e): e is readonly [string, Canon] => e[1] !== undefined);
  return kept.length === 0 ? undefined : new CanonObject(kept);
}

// Keys of a parsed object, sorted by UTF-16 code units (never by insertion order).
const sortedKeys = (value: object): string[] => Object.keys(value).sort(byCodeUnit);

// Unbekannte Werte: Schluessel alphabetisch, Listen in ihrer Reihenfolge.
function canonUnknown(value: unknown): Canon | undefined {
  if (typeof value === 'string') return isEmpty(value) ? undefined : nfc(value);
  if (Array.isArray(value)) {
    const items = value.map(canonUnknown).filter((v) => v !== undefined);
    return items.length === 0 ? undefined : items;
  }
  if (value !== null && typeof value === 'object') {
    return objectOf(sortedKeys(value).map((key) => [key, canonUnknown(own(value, key))] as const));
  }
  if (value === undefined || value === null) return undefined;
  return value as Canon;
}

function canonByDef(value: unknown, def: PropDef | undefined): Canon | undefined {
  if (def === undefined) return canonUnknown(value);
  switch (def.type) {
    case 'integer':
      if (def.default !== undefined && value === def.default) return undefined;
      return canonUnknown(value);
    case 'boolean':
      return value === true ? true : undefined;
    case 'list': {
      if (!Array.isArray(value)) return canonUnknown(value);
      let items = value.map((v) => canonByDef(v, def.of)).filter((v) => v !== undefined);
      if (def.set) {
        // Sets: no duplicates, ascending. Strings by their value, anything else by its written form.
        const byText = new Map(items.map((v) => [stringifyCompact(v), v] as const));
        const sortKey = (text: string): string => {
          const v = byText.get(text);
          return typeof v === 'string' ? v : text;
        };
        items = [...byText.keys()].sort((a, b) => byCodeUnit(sortKey(a), sortKey(b))).map((text) => byText.get(text)!);
      }
      return items.length === 0 ? undefined : items;
    }
    case 'map': {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return canonUnknown(value);
      return objectOf(sortedKeys(value).map((key) => [key, canonByDef(own(value, key), def.of)] as const));
    }
    case 'object':
      return canonFields(value, def.fields);
    case 'quantity': {
      const out = canonUnknown(value);
      if (out instanceof CanonObject && out.get('basis') === 'own') return objectOf(out.entries.filter(([k]) => k !== 'basis'));
      return out;
    }
    default:
      return canonUnknown(value);
  }
}

function canonFields(value: unknown, defs: Record<string, PropDef>): Canon | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return canonUnknown(value);
  return objectOf(sortedKeys(value).map((key) => [key, canonByDef(own(value, key), Object.hasOwn(defs, key) ? defs[key] : undefined)] as const));
}

function canonSetOfIds(value: unknown): Canon | undefined {
  if (!Array.isArray(value)) return canonUnknown(value);
  const items = [...new Set(value as string[])].sort(byCodeUnit);
  return items.length === 0 ? undefined : items;
}

function ordered(
  record: Record<string, unknown>,
  order: readonly string[],
  special: Record<string, (v: unknown) => Canon | undefined>,
): CanonObject {
  const known = new Set(order);
  const entries: Array<readonly [string, Canon | undefined]> = [];
  for (const key of order) {
    if (!Object.hasOwn(record, key)) continue;
    entries.push([key, (special[key] ?? canonUnknown)(record[key])]);
  }
  for (const key of sortedKeys(record).filter((k) => !known.has(k))) entries.push([key, canonUnknown(own(record, key))]);
  return objectOf(entries) ?? new CanonObject([]);
}

export function canonObject(record: Record<string, unknown>): CanonObject {
  const def = typeById.get(String(record.type));
  return ordered(record, OBJECT_FIELD_ORDER, {
    variants: canonSetOfIds,
    props: (v) => canonFields(v, def?.props ?? {}),
  });
}

export function canonLink(record: Record<string, unknown>): CanonObject {
  const def = relationById.get(String(record.type));
  return ordered(record, LINK_FIELD_ORDER, {
    variants: canonSetOfIds,
    props: (v) => canonFields(v, def?.props ?? {}),
  });
}

export function canonProject(record: Record<string, unknown>): CanonObject {
  return ordered(record, PROJECT_FIELD_ORDER, {
    // Die Reihenfolge der Phasen ist Inhalt, die Schluessel je Phase sind alphabetisch.
    phases: canonUnknown,
    // The default currency is left out, like every default value.
    currency: (v) => (v === DEFAULT_CURRENCY ? undefined : canonUnknown(v)),
    modules: (v) =>
      canonFields(v, {
        enabled: { type: 'list', of: { type: 'string' }, set: true },
        hidden: { type: 'list', of: { type: 'string' }, set: true },
      }),
  });
}

// Writes a canonical value as text, key by key in the stored order.
// Same output as JSON.stringify(value) or JSON.stringify(value, null, indent)
// would give for an object whose keys keep their order.
function stringify(value: Canon, indent: number, depth: number): string {
  if (typeof value !== 'object') return JSON.stringify(value);
  const inner = indent > 0 ? '\n' + ' '.repeat(indent * (depth + 1)) : '';
  const outer = indent > 0 ? '\n' + ' '.repeat(indent * depth) : '';
  const colon = indent > 0 ? ': ' : ':';
  const parts = Array.isArray(value)
    ? value.map((v) => stringify(v, indent, depth + 1))
    : value.entries.map(([k, v]) => JSON.stringify(k) + colon + stringify(v, indent, depth + 1));
  const [open, close] = Array.isArray(value) ? ['[', ']'] : ['{', '}'];
  if (parts.length === 0) return open + close;
  return open + inner + parts.join(',' + inner) + outer + close;
}

export const stringifyCompact = (value: Canon): string => stringify(value, 0, 0);

// Eine .jsonl-Datei: Zeilen aufsteigend nach id, LF, abschliessendes LF.
export function serializeLines(records: readonly CanonObject[]): string {
  const sorted = [...records].sort((a, b) => byCodeUnit(String(a.get('id')), String(b.get('id'))));
  return sorted.map(stringifyCompact).join('\n') + (sorted.length > 0 ? '\n' : '');
}

// project.json und schema.json: zwei Leerzeichen Einrueckung, abschliessendes LF.
export function serializePretty(record: Canon): string {
  return stringify(record, 2, 0) + '\n';
}
