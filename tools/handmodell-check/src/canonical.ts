// Deterministische Schreibweise (docs/architecture/01-datenschema.md, Abschnitt 3).
// Derselbe Modellzustand ergibt dieselben Bytes.

import {
  LINK_FIELD_ORDER,
  OBJECT_FIELD_ORDER,
  PROJECT_FIELD_ORDER,
  relationById,
  typeById,
  type PropDef,
} from './schema.ts';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

// Reihenfolge wie der Vergleich `<` in JavaScript: nach UTF-16-Codeeinheiten.
const byCodeUnit = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value as object).length === 0;
  return false;
}

function nfc(text: string): string {
  return text.normalize('NFC').replace(/\r\n?/g, '\n');
}

// Unbekannte Werte: Schluessel alphabetisch, Listen in ihrer Reihenfolge.
function canonUnknown(value: unknown): Json | undefined {
  if (typeof value === 'string') return isEmpty(value) ? undefined : nfc(value);
  if (Array.isArray(value)) {
    const items = value.map(canonUnknown).filter((v) => v !== undefined) as Json[];
    return items.length === 0 ? undefined : items;
  }
  if (value !== null && typeof value === 'object') {
    const out: { [key: string]: Json } = {};
    for (const key of Object.keys(value).sort(byCodeUnit)) {
      const v = canonUnknown((value as Record<string, unknown>)[key]);
      if (v !== undefined) out[key] = v;
    }
    return Object.keys(out).length === 0 ? undefined : out;
  }
  if (value === undefined || value === null) return undefined;
  return value as Json;
}

function canonByDef(value: unknown, def: PropDef | undefined): Json | undefined {
  if (def === undefined) return canonUnknown(value);
  switch (def.type) {
    case 'integer':
      if (def.default !== undefined && value === def.default) return undefined;
      return canonUnknown(value);
    case 'boolean':
      return value === true ? true : undefined;
    case 'list': {
      if (!Array.isArray(value)) return canonUnknown(value);
      let items = value.map((v) => canonByDef(v, def.of)).filter((v) => v !== undefined) as Json[];
      if (def.set) {
        items = [...new Set(items.map((v) => JSON.stringify(v)))].sort(byCodeUnit).map((s) => JSON.parse(s) as Json);
      }
      return items.length === 0 ? undefined : items;
    }
    case 'map': {
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return canonUnknown(value);
      const out: { [key: string]: Json } = {};
      for (const key of Object.keys(value).sort(byCodeUnit)) {
        const v = canonByDef((value as Record<string, unknown>)[key], def.of);
        if (v !== undefined) out[key] = v;
      }
      return Object.keys(out).length === 0 ? undefined : out;
    }
    case 'object':
      return canonFields(value, def.fields);
    case 'quantity': {
      const out = canonUnknown(value);
      if (out !== null && typeof out === 'object' && !Array.isArray(out) && out.basis === 'own') delete out.basis;
      return out;
    }
    default:
      return canonUnknown(value);
  }
}

function canonFields(value: unknown, defs: Record<string, PropDef>): Json | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return canonUnknown(value);
  const out: { [key: string]: Json } = {};
  for (const key of Object.keys(value).sort(byCodeUnit)) {
    const v = canonByDef((value as Record<string, unknown>)[key], defs[key]);
    if (v !== undefined) out[key] = v;
  }
  return Object.keys(out).length === 0 ? undefined : out;
}

function canonSetOfIds(value: unknown): Json | undefined {
  if (!Array.isArray(value)) return canonUnknown(value);
  const items = [...new Set(value as string[])].sort(byCodeUnit);
  return items.length === 0 ? undefined : items;
}

function ordered(
  record: Record<string, unknown>,
  order: readonly string[],
  special: Record<string, (v: unknown) => Json | undefined>,
): { [key: string]: Json } {
  const out: { [key: string]: Json } = {};
  const known = new Set(order);
  for (const key of order) {
    if (!(key in record)) continue;
    const v = (special[key] ?? canonUnknown)(record[key]);
    if (v !== undefined) out[key] = v;
  }
  for (const key of Object.keys(record).filter((k) => !known.has(k)).sort(byCodeUnit)) {
    const v = canonUnknown(record[key]);
    if (v !== undefined) out[key] = v;
  }
  return out;
}

export function canonObject(record: Record<string, unknown>): { [key: string]: Json } {
  const def = typeById.get(String(record.type));
  return ordered(record, OBJECT_FIELD_ORDER, {
    variants: canonSetOfIds,
    props: (v) => canonFields(v, def?.props ?? {}),
  });
}

export function canonLink(record: Record<string, unknown>): { [key: string]: Json } {
  const def = relationById.get(String(record.type));
  return ordered(record, LINK_FIELD_ORDER, {
    variants: canonSetOfIds,
    props: (v) => canonFields(v, def?.props ?? {}),
  });
}

export function canonProject(record: Record<string, unknown>): { [key: string]: Json } {
  return ordered(record, PROJECT_FIELD_ORDER, {
    // Die Reihenfolge der Phasen ist Inhalt, die Schluessel je Phase sind alphabetisch.
    phases: canonUnknown,
    modules: (v) =>
      canonFields(v, {
        enabled: { type: 'list', of: { type: 'string' }, set: true },
        hidden: { type: 'list', of: { type: 'string' }, set: true },
      }),
  });
}

// Eine .jsonl-Datei: Zeilen aufsteigend nach id, LF, abschliessendes LF.
export function serializeLines(records: Array<{ [key: string]: Json }>): string {
  const sorted = [...records].sort((a, b) => byCodeUnit(String(a.id), String(b.id)));
  return sorted.map((r) => JSON.stringify(r)).join('\n') + (sorted.length > 0 ? '\n' : '');
}

// project.json und schema.json: zwei Leerzeichen Einrueckung, abschliessendes LF.
export function serializePretty(record: Json): string {
  return JSON.stringify(record, null, 2) + '\n';
}
