// Values as text: how they are shown, how a typed text becomes a value, and how
// two values are ordered and compared with a condition (docs/design.md, 10.4,
// 10.7, 11.4 and 17.1).

import {
  keyOf,
  parseKey,
  titleOf,
  type GraphReader,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { componentTexts, valueTexts } from '@platform/texts';
import { refText } from '../messages/message-text.ts';
import { isObject, limitsOf, valueAt, type Field } from './field.ts';

const numbers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });
const words = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** "5,000", "57.4", "−3" */
export const numberText = (value: number): string => numbers.format(value).replace('-', '−');

/** Where the titles of other objects come from. Only references need them. */
export interface ObjectSource extends Pick<GraphReader, 'object'> {
  /** Objects of hidden modules are not named, only counted (03-module.md, section 5). */
  readonly isHidden?: (id: Id) => boolean;
}

/** References as their cell shows them: the names, and the number of hidden ones. */
function textOfReferences(ids: readonly Id[], source: ObjectSource): string {
  const hidden = ids.filter((id) => source.isHidden?.(id)).length;
  const names = ids
    .map((id) => source.object(id))
    .filter((object) => object !== undefined)
    .map((object) => [keyOf(object), titleOf(object)].filter((part) => part).join(' '));
  return [...names, ...(hidden > 0 ? [componentTexts.hidden(hidden)] : [])].join(', ');
}

export interface Quantity {
  readonly value: number;
  readonly unit: string;
  readonly isTotal: boolean;
}

export function quantityOf(value: JsonValue | undefined): Quantity | undefined {
  if (!isObject(value)) return undefined;
  const { value: number, unit, basis } = value;
  if (typeof number !== 'number' || typeof unit !== 'string') return undefined;
  return { value: number, unit, isTotal: basis === 'total' };
}

const two = (part: number): string => String(part).padStart(2, '0');

/** From UTC, as it is stored, to the clock of this computer: "2026-12-19 14:05". */
export function momentText(stored: string): string {
  const moment = new Date(stored);
  if (Number.isNaN(moment.getTime())) return stored;
  const day = [moment.getFullYear(), two(moment.getMonth() + 1), two(moment.getDate())].join('-');
  return `${day} ${two(moment.getHours())}:${two(moment.getMinutes())}`;
}

/** The first line of a text in Markdown that says something, without its signs. */
export function firstLine(markdown: string): string {
  const [line = ''] = markdown
    .split('\n')
    .map(withoutSigns)
    .filter((text) => text !== '');
  return line;
}

function withoutSigns(line: string): string {
  return line
    .replace(/^\s*(?:(?:#{1,6}|>|[-*+]|\d+[.)])\s+)+/, '')
    .replace(/^\s*(?:[-*_]\s*){3,}$|^\s*(?:```|~~~).*$/, '')
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replaceAll(/`([^`]+)`/g, '$1')
    .replaceAll(/(\*\*|__|~~)(?=\S)(.+?)(?<=\S)\1/g, '$2')
    .replaceAll(/(?<![\w*])\*(?=\S)([^*]+?)(?<=\S)\*(?![\w*])/g, '$1')
    .replaceAll(/(?<!\w)_(?=\S)([^_]+?)(?<=\S)_(?!\w)/g, '$1')
    .trim();
}

export function labelOf(field: Field, value: string): string {
  return field.options.find((option) => option.value === value)?.label ?? value;
}

const listOf = (value: JsonValue | undefined): readonly string[] =>
  Array.isArray(value)
    ? (value as readonly JsonValue[]).filter((item) => typeof item === 'string')
    : [];

/** The chosen values, in the order of the schema. */
export function chosenOf(field: Field, value: JsonValue | undefined): readonly string[] {
  const place = (one: string) => {
    const found = field.options.findIndex((option) => option.value === one);
    return found < 0 ? field.options.length : found;
  };
  return listOf(value).toSorted((a, b) => place(a) - place(b));
}

/** All of a value in one line: for the search in a table, groups and tooltips. */
export function textOfValue(
  field: Field,
  value: JsonValue | undefined,
  graph: ObjectSource,
): string {
  if (value === undefined) return '';
  switch (field.kind) {
    case 'choice':
    case 'state':
    case 'phase':
      return typeof value === 'string' ? labelOf(field, value) : JSON.stringify(value);
    case 'choices':
      return chosenOf(field, value)
        .map((one) => labelOf(field, one))
        .join(', ');
    case 'integer':
    case 'number':
      return typeof value === 'number' ? numberText(value) : JSON.stringify(value);
    case 'quantity': {
      const quantity = quantityOf(value);
      return quantity ? `${numberText(quantity.value)} ${quantity.unit}` : JSON.stringify(value);
    }
    case 'datetime':
      return typeof value === 'string' ? momentText(value) : JSON.stringify(value);
    case 'boolean':
      return value === true ? valueTexts.yes : valueTexts.no;
    case 'object':
      return typeof value === 'string' ? textOfReferences([value], graph) : '';
    case 'objects':
      return textOfReferences(listOf(value), graph);
    case 'key':
    case 'string':
    case 'text':
    case 'date':
    case 'other':
      return typeof value === 'string' ? value : JSON.stringify(value);
  }
}

// ------------------------------------------------------------------ typed text

export type Reading =
  /** null: the field was emptied. */
  | { readonly ok: true; readonly value: JsonValue | null }
  | { readonly ok: false; readonly sentence: string };

const read = (value: JsonValue | null): Reading => ({ ok: true, value });
const refused = (sentence: string): Reading => ({ ok: false, sentence });

/** What stands in the field while it is edited. */
export function editText(field: Field, value: JsonValue | undefined): string {
  if (value === undefined) return '';
  if (field.kind === 'quantity') {
    const quantity = quantityOf(value);
    return quantity ? String(quantity.value) : '';
  }
  if (field.kind === 'datetime' && typeof value === 'string') return momentText(value);
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** Comma and point are both the sign before the fraction (17.1, rule 10). */
function readNumber(text: string): number | undefined {
  const plain = text.replace('−', '-').replace(',', '.');
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : undefined;
}

/**
 * "5,000" as thousands are shown, "5.000" as they are written in German. Read as
 * a fraction, both would silently become 5. Thousands never begin with a zero,
 * so "0,500" is a fraction.
 */
function thousandsIn(text: string, canBeFraction: boolean): string | undefined {
  const [, sign = '', digits, mark] =
    /^([+−-]?)([1-9]\d{0,2}(?:([,.])\d{3})(?:\3\d{3})*)$/.exec(text) ?? [];
  if (digits === undefined || (mark !== ',' && mark !== '.')) return undefined;
  return valueTexts.thousands(sign.replace('-', '−'), digits.split(mark), mark, canBeFraction);
}

/**
 * What the user has typed, as the value to store. Never guesses: what does not
 * fit is refused. `isStored`: nobody has typed it, it is `editText` of the value.
 */
export function readText(field: Field, typed: string, unit?: string, isStored = false): Reading {
  const text = field.kind === 'text' ? typed : typed.trim();
  if (text.trim() === '') return read(null);
  switch (field.kind) {
    case 'integer':
    case 'number': {
      const isWhole = field.kind === 'integer';
      const thousands = isStored ? undefined : thousandsIn(text, !isWhole);
      if (thousands !== undefined) return refused(thousands);
      const number = isWhole && /[.,]/.test(text) ? undefined : readNumber(text);
      if (number !== undefined && (!isWhole || Number.isSafeInteger(number))) return read(number);
      return refused(refText({ key: 'error.constraint.wrong-type', params: limitsOf(field) }));
    }
    case 'quantity': {
      const thousands = isStored ? undefined : thousandsIn(partsOf(text).digits, true);
      return thousands === undefined ? readQuantity(field, text, unit) : refused(thousands);
    }
    case 'date':
    case 'datetime':
      return readMoment(text, field.kind === 'datetime');
    case 'key':
    case 'string':
    case 'text':
    case 'boolean':
    case 'choice':
    case 'state':
    case 'choices':
    case 'phase':
    case 'object':
    case 'objects':
    case 'other':
      return read(text);
  }
}

/** The number of a quantity, and what stands behind it. */
function partsOf(text: string): { readonly digits: string; readonly letters: string } {
  const [, digits = '', letters = ''] = /^([^\p{L}%°]*)(.*)$/u.exec(text) ?? [];
  return { digits: digits.trim(), letters: letters.trim() };
}

/** A unit behind the number counts: "1.5 kg" in a field that stood at "g". */
function readQuantity(field: Field, text: string, chosen: string | undefined): Reading {
  const { digits, letters: typedUnit } = partsOf(text);
  const number = readNumber(digits);
  if (number === undefined) return refused(valueTexts.notANumber);
  const unit = typedUnit === '' ? (chosen ?? field.units[0] ?? '') : unitOf(field, typedUnit);
  if (unit === undefined) {
    return refused(
      refText(
        { key: 'error.constraint.wrong-unit', params: limitsOf(field) },
        { type: field.type },
      ),
    );
  }
  return read({ unit, value: number });
}

/**
 * The unit as it is written: "MW" is not "mW". All in small letters it counts
 * only if no other unit of the field looks the same then.
 */
function unitOf({ units }: Field, typed: string): string | undefined {
  if (units.includes(typed)) return typed;
  const alike = units.filter((unit) => unit.toLowerCase() === typed);
  return alike.length === 1 ? alike[0] : undefined;
}

function readMoment(text: string, hasTime: boolean): Reading {
  const [, year, month, day, hour = '0', minute = '0'] =
    /^(\d{4})-(\d\d?)-(\d\d?)(?:[ T]+(\d\d?):(\d\d))?$/.exec(text) ?? [];
  const parts = [year, month, day, hour, minute].map(Number);
  const [y = NaN, m = NaN, d = NaN, h = NaN, min = NaN] = parts;
  const moment = new Date(y, m - 1, d, h, min);
  // The calendar would turn February 30 into March 2.
  const isReal =
    moment.getFullYear() === y &&
    moment.getMonth() === m - 1 &&
    moment.getDate() === d &&
    h < 24 &&
    min < 60;
  if (!isReal || (!hasTime && text.includes(':'))) {
    const expected = hasTime ? 'datetime' : 'date';
    return refused(refText({ key: 'error.constraint.wrong-type', params: { expected } }));
  }
  if (!hasTime) return read(`${String(y)}-${two(m)}-${two(d)}`);
  return read(`${moment.toISOString().slice(0, 19)}Z`);
}

// ------------------------------------------------------------------- order

type SortValue = number | string;

/** What the order of a column goes by; undefined for an empty field. */
export function sortValueOf(
  field: Field,
  object: ModelObject,
  graph: ObjectSource,
): SortValue | undefined {
  const value = valueAt(object, field.path) ?? field.default;
  if (value === undefined) return undefined;
  const placeOf = (one: string) => {
    const place = field.options.findIndex((option) => option.value === one);
    return place < 0 ? field.options.length : place;
  };
  switch (field.kind) {
    case 'key':
      return typeof value === 'string' ? (parseKey(value)?.number ?? value) : undefined;
    case 'choice':
    case 'state':
    case 'phase':
      return typeof value === 'string' ? placeOf(value) : field.options.length;
    case 'choices':
      return chosenOf(field, value).map(placeOf).map(two).join(' ');
    case 'integer':
    case 'number':
      return typeof value === 'number' ? value : undefined;
    case 'boolean':
      return value === true ? 1 : 0;
    case 'quantity':
      return baseValue(field, value);
    case 'string':
    case 'text':
    case 'date':
    case 'datetime':
    case 'object':
    case 'objects':
    case 'other':
      return textOfValue(field, value, graph);
  }
}

function baseValue(field: Field, value: JsonValue | undefined): number | undefined {
  const quantity = quantityOf(value);
  return quantity && quantity.value * (field.factors[quantity.unit] ?? 1);
}

/** Numbers before texts; texts as a reader orders them, with "2" before "10". */
export function compareSortValues(a: SortValue, b: SortValue): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'number' || typeof b === 'number') return typeof a === 'number' ? -1 : 1;
  return words.compare(a, b);
}

// -------------------------------------------------------------- conditions

export const conditionKinds = ['eq', 'ne', 'contains', 'empty', 'not-empty'] as const;
export type ConditionKind = (typeof conditionKinds)[number];

export interface Condition {
  readonly field: string;
  readonly op: ConditionKind;
  readonly value?: string;
}

export const needsValue = (op: ConditionKind): boolean => op !== 'empty' && op !== 'not-empty';

/** Capital letters and the form of accents make no difference. */
const loose = (text: string): string => text.normalize('NFC').toLocaleLowerCase('en');

export function meets(
  field: Field,
  condition: Condition,
  object: ModelObject,
  graph: ObjectSource,
): boolean {
  const stored = valueAt(object, field.path);
  const { op, value: wanted = '' } = condition;
  switch (op) {
    case 'empty':
      return stored === undefined;
    case 'not-empty':
      return stored !== undefined;
    case 'contains':
      return loose(textOfValue(field, stored, graph)).includes(loose(wanted));
    case 'eq':
      return isValue(field, stored ?? field.default, wanted, graph);
    case 'ne':
      return !isValue(field, stored ?? field.default, wanted, graph);
  }
}

/** Of several chosen values, one is enough. */
function isValue(
  field: Field,
  stored: JsonValue | undefined,
  wanted: string,
  graph: ObjectSource,
): boolean {
  // "false" never stands in a file (01-datenschema.md, section 12).
  if (field.kind === 'boolean') return (stored === true) === (wanted === 'true');
  if (stored === undefined) return wanted.trim() === '';
  switch (field.kind) {
    case 'choice':
    case 'state':
    case 'phase':
    case 'object':
      return stored === wanted;
    case 'choices':
    case 'objects':
      return listOf(stored).includes(wanted);
    case 'integer':
    case 'number':
      return readNumber(wanted.trim()) === stored;
    case 'quantity': {
      const read = readQuantity(field, wanted.trim(), quantityOf(stored)?.unit);
      return read.ok && baseValue(field, read.value ?? undefined) === baseValue(field, stored);
    }
    case 'date':
    case 'datetime':
      return isMoment(textOfValue(field, stored, graph), wanted.trim());
    case 'key':
    case 'string':
    case 'text':
    case 'other':
      return loose(textOfValue(field, stored, graph)) === loose(wanted.trim());
  }
}

/** A day alone means all of it, but no other day. */
function isMoment(shown: string, wanted: string): boolean {
  const read = readMoment(wanted, true);
  if (!read.ok || typeof read.value !== 'string') return false;
  const moment = momentText(read.value);
  return wanted.includes(':') ? shown === moment : shown.slice(0, 10) === moment.slice(0, 10);
}

/** The text of a condition's value, as its mark shows it. */
export function conditionValueText(field: Field, value: string): string {
  switch (field.kind) {
    case 'choice':
    case 'state':
    case 'phase':
    case 'choices':
      return labelOf(field, value);
    case 'boolean':
      return value === 'true' ? valueTexts.yes : valueTexts.no;
    case 'key':
    case 'string':
    case 'text':
    case 'integer':
    case 'number':
    case 'date':
    case 'datetime':
    case 'quantity':
    case 'object':
    case 'objects':
    case 'other':
      return value;
  }
}
