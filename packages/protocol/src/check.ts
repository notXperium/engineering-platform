// Checks values that come from the other side. A refusal is a value and has the
// form of the core (02-befehle.md, section 4).

import type { CommandIssue, InputCode } from '@platform/core/engine';
import type { FieldPath, z } from '@platform/core/model';

/** Does this value follow the rule, and is it plain JSON? Names everything that is wrong. */
export function problemsOf(rule: z.ZodType, value: unknown): readonly CommandIssue[] {
  const problems = formProblems(rule, value);
  if (problems.length > 0) return problems;
  const place = placeOfNoJson(value);
  return place ? [inputIssue('not-json', place)] : [];
}

/** The same for the envelope of a message. What it carries is checked with a rule of its own. */
export function envelopeProblems(rule: z.ZodType, message: unknown): readonly CommandIssue[] {
  const problems = formProblems(rule, message);
  if (problems.length > 0 || isPlain(message as object)) return problems;
  return [inputIssue('not-json', [])];
}

function formProblems(rule: z.ZodType, value: unknown): readonly CommandIssue[] {
  const parsed = rule.safeParse(value);
  return parsed.success ? [] : parsed.error.issues.flatMap((issue) => issuesOf(issue, value));
}

/** The texts are those for the inputs of commands. */
function inputIssue(code: InputCode, path: FieldPath): CommandIssue {
  const field = path.join('.');
  const key = `error.invalid-input.${code}`;
  return { path: field, code, message: { key, params: field === '' ? {} : { field } } };
}

/** Marks the rule for an identifier, so that a wrong one can be named as such. */
export const EXPECTS_ID = { expected: 'id' } as const;

/** Marks a rule about what a value says. Its type is right already. */
export const ABOUT_VALUE = { expected: 'value' } as const;

function issuesOf(issue: z.core.$ZodIssue, value: unknown): CommandIssue[] {
  const path = issue.path.map((step) => (typeof step === 'number' ? step : String(step)));
  if (issue.code === 'unrecognized_keys') {
    return issue.keys.map((key) => inputIssue('unknown-field', [...path, key]));
  }
  if (valueAt(value, path) === undefined) return [inputIssue('missing', path)];
  if (issue.code === 'custom' && issue.params?.['expected'] === EXPECTS_ID.expected) {
    return [inputIssue('invalid-id', path)];
  }
  const isAboutValue =
    issue.code === 'custom' && issue.params?.['expected'] === ABOUT_VALUE.expected;
  const isWrongType = issue.code === 'invalid_type' || (issue.code === 'custom' && !isAboutValue);
  return [inputIssue(isWrongType ? 'wrong-type' : 'wrong-value', path)];
}

function valueAt(value: unknown, path: FieldPath): unknown {
  return path.reduce<unknown>(
    (inner, step) =>
      typeof inner === 'object' && inner !== null && Object.hasOwn(inner, step)
        ? (inner as Record<string | number, unknown>)[step]
        : undefined,
    value,
  );
}

/** More than any record or input of a command may have. Also ends the search in a circle. */
const MAX_DEPTH = 256;

/**
 * Where something stands that JSON cannot hold: undefined, a number without a
 * value, a date, a list with gaps. A MessagePort would hand it over, but no
 * other kind of channel has to.
 */
function placeOfNoJson(value: unknown, depth = 0): (string | number)[] | undefined {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return undefined;
  if (typeof value === 'number') return Number.isFinite(value) ? undefined : [];
  if (typeof value !== 'object' || depth === MAX_DEPTH) return [];
  if (Array.isArray(value)) {
    const items: readonly unknown[] = value;
    for (let index = 0; index < items.length; index++) {
      const place = placeOfNoJson(items[index], depth + 1);
      if (place) return [index, ...place];
    }
    return undefined;
  }
  if (!isPlain(value)) return [];
  for (const [key, item] of Object.entries(value)) {
    const place = placeOfNoJson(item, depth + 1);
    if (place) return [key, ...place];
  }
  return undefined;
}

/** Made with {...} or read from JSON, not a date, a map or the like. */
function isPlain(value: object): boolean {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
}
