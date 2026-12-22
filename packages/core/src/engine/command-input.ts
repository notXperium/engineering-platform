// The first check of a command: the form of its input (02-befehle.md, section 4).

import * as z from 'zod';
import { isId, type FieldPath, type JsonObject, type JsonValue } from '../model/index.ts';
import { isJsonList, isJsonObject, ownValue } from '../model/json.ts';
import { hasIssues, issue, refuse, type CommandIssue } from './command-error.ts';
import type { IdPlace, Placeholders } from './placeholders.ts';

/** An identifier. In a batch, a placeholder may stand in its place. */
export const idInput = z.string().refine(isId, { params: { expected: 'id' } });

/** Properties of an object or a link. What may stand in them is checked against the schema. */
export const propsInput = z.custom<JsonObject>((value) => isJsonObject(value as JsonValue));

/** Far more than a record may have (100), so that a batch can hold every valid record. */
const MAX_INPUT_DEPTH = 200;

export type InputCode =
  | 'not-json'
  | 'missing'
  | 'wrong-type'
  | 'wrong-value'
  | 'invalid-id'
  | 'unknown-field'
  | 'nested-batch'
  | 'unknown-command';

export function inputIssue(code: InputCode, path: FieldPath): CommandIssue {
  return issue('invalid-input', code, { path });
}

/**
 * A copy that nobody can change from outside. Refuses what cannot be sent as
 * text. Fields that are undefined are left out, as in JSON.stringify.
 */
export function copyJson(value: unknown, path: FieldPath = []): JsonValue {
  const refuseHere = (): never => refuse('invalid-input', [inputIssue('not-json', path)]);
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : refuseHere();
  if (typeof value !== 'object' || path.length > MAX_INPUT_DEPTH) return refuseHere();
  if (Array.isArray(value)) {
    const items: readonly unknown[] = value;
    return Object.freeze(Array.from(items, (item, index) => copyJson(item, [...path, index])));
  }
  if (!isPlain(value)) return refuseHere();
  const entries = Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .map(([key, item]) => [key, copyJson(item, [...path, key])] as const);
  return Object.freeze(Object.fromEntries(entries));
}

/** Made with {...} or read from JSON, not a date, a map or the like. */
function isPlain(value: object): boolean {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
}

/**
 * The input in the form the command asks for, or a refusal. `path` is where it
 * stands in the input of a batch. Placeholders are replaced where the form asks
 * for an identifier and finds one of them.
 */
export function parseInput<Input>(
  form: z.ZodType<Input>,
  input: JsonValue,
  path: FieldPath = [],
  placeholders?: Placeholders,
): Input {
  // Every round replaces at least one placeholder, so this comes to an end.
  for (let current = input; ;) {
    const parsed = form.safeParse(current);
    if (parsed.success) return parsed.data;
    const { issues } = parsed.error;
    const next = placeholders?.resolveAt(current, placesOfIds(issues));
    if (next === undefined || next === current) {
      const found = issues.flatMap((problem) => commandIssues(problem, current, path));
      return refuse('invalid-input', hasIssues(found) ? found : [inputIssue('wrong-value', path)]);
    }
    current = next;
  }
}

type ZodIssue = z.core.$ZodIssue;

/** Where the form asks for an identifier and something else stands there. */
function placesOfIds(issues: readonly ZodIssue[], path: FieldPath = []): readonly IdPlace[] {
  return issues.flatMap((issue) => {
    const at = [...path, ...stepsOf(issue)];
    if (isAboutId(issue)) return [{ at, isKey: false }];
    if (issue.code === 'invalid_key' && issue.issues.some(isAboutId)) return [{ at, isKey: true }];
    if (issue.code === 'invalid_union') {
      return issue.errors.flatMap((branch) => placesOfIds(branch, at));
    }
    return [];
  });
}

function isAboutId(problem: ZodIssue): boolean {
  return problem.code === 'custom' && problem.params?.['expected'] === 'id';
}

function stepsOf(problem: ZodIssue): FieldPath {
  return problem.path.map((step) => (typeof step === 'number' ? step : String(step)));
}

/** Few codes, so that each has a text; the exact form is a matter of the caller's code. */
function commandIssues(problem: ZodIssue, input: JsonValue, path: FieldPath): CommandIssue[] {
  const steps = stepsOf(problem);
  const at = [...path, ...steps];
  if (problem.code === 'unrecognized_keys') {
    return problem.keys.map((key) => inputIssue('unknown-field', [...at, key]));
  }
  if (isAboutId(problem) || problem.code === 'invalid_key') return [inputIssue('invalid-id', at)];
  if (valueAt(input, steps) === undefined) return [inputIssue('missing', at)];
  const isWrongType = problem.code === 'invalid_type' || problem.code === 'custom';
  return [inputIssue(isWrongType ? 'wrong-type' : 'wrong-value', at)];
}

function valueAt(value: JsonValue | undefined, path: FieldPath): JsonValue | undefined {
  const [step, ...rest] = path;
  if (step === undefined) return value;
  if (isJsonList(value)) return typeof step === 'number' ? valueAt(value[step], rest) : undefined;
  return isJsonObject(value) ? valueAt(ownValue(value, String(step)), rest) : undefined;
}
