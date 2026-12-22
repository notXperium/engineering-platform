// Inside the store a failure travels as an exception. At its border it becomes
// a value (04-code-aufbau.md, section 7).

import type { DiskProblem, StoreProblem, StoreResult } from '@platform/core/ports';
import { systemCode } from './disk.ts';

class Refusal extends Error {
  readonly problem: StoreProblem;

  constructor(problem: StoreProblem) {
    super(problem.code);
    this.problem = problem;
  }
}

/** The problems that need no more words than their code. */
type PlainCode = Exclude<
  StoreProblem,
  { readonly file: string } | { readonly system: string } | { readonly cause: unknown }
>['code'];

export function plainProblem<Code extends PlainCode>(code: Code) {
  return { code, message: { key: `error.store.${code}` } } as const;
}

export function refuse(problem: StoreProblem | PlainCode): never {
  throw new Refusal(typeof problem === 'string' ? plainProblem(problem) : problem);
}

/** undefined if the error is not one of the disk but a mistake in the program. */
export function diskProblem(error: unknown): DiskProblem | undefined {
  const system = systemCode(error);
  if (system === undefined) return undefined;
  const message = { key: 'error.store.disk-failed', params: { system } };
  return { code: 'disk-failed', system, message };
}

export async function asResult<T>(action: () => Promise<T>): Promise<StoreResult<T>> {
  try {
    return { ok: true, value: await action() };
  } catch (error) {
    const problem = error instanceof Refusal ? error.problem : diskProblem(error);
    if (!problem) throw error;
    return { ok: false, problem };
  }
}

/** For what is good to have but must not keep anybody from working: undefined if the disk fails. */
export async function ifPossible<T>(action: () => Promise<T>): Promise<T | undefined> {
  try {
    return await action();
  } catch (error) {
    if (!diskProblem(error)) throw error;
    return undefined;
  }
}
