// Inside the store a failure travels as an exception. At its border it becomes
// a value (04-code-aufbau.md, section 7).

import type {
  DiskProblem,
  ListProblem,
  StoreProblem,
  StoreResult,
  UnexpectedProblem,
} from '@platform/core/ports';
import { systemCode } from './disk.ts';

class Refusal extends Error {
  readonly problem: StoreProblem;

  constructor(problem: StoreProblem) {
    super(problem.code);
    this.problem = problem;
  }
}

/** The project is refused because a folder or a file of it is a link. */
export function isLinkProblem({ code }: StoreProblem): boolean {
  return code === 'linked-folder' || code === 'linked-file';
}

/** The same, if that is why something failed. */
export function linkProblem(error: unknown): ListProblem | undefined {
  const problem = error instanceof Refusal ? error.problem : undefined;
  if (problem?.code !== 'linked-folder' && problem?.code !== 'linked-file') return undefined;
  return problem;
}

/** The problems that need no more words than their code. */
type PlainCode = Exclude<
  StoreProblem,
  { readonly file: string } | { readonly system: string } | { readonly cause: unknown }
>['code'];

function plainText<Code extends string>(code: Code) {
  return { code, message: { key: `error.store.${code}` } } as const;
}

export function plainProblem<Code extends PlainCode>(code: Code) {
  return plainText(code);
}

export function refuse(problem: StoreProblem | PlainCode): never {
  throw new Refusal(typeof problem === 'string' ? plainProblem(problem) : problem);
}

/** As the disk itself would say it when it is asked for a folder that is not there. */
export function refuseMissing(): never {
  return refuse({ ...plainText('disk-failed'), system: 'ENOENT' });
}

/** undefined if the error is not one of the disk but a mistake in the program. */
export function diskProblem(error: unknown): DiskProblem | undefined {
  const system = systemCode(error);
  if (system === undefined) return undefined;
  return { ...plainText('disk-failed'), system };
}

export function failureProblem(error: unknown): DiskProblem | UnexpectedProblem {
  return diskProblem(error) ?? { ...plainText('unexpected'), cause: error };
}

export async function asResult<T>(action: () => Promise<T>): Promise<StoreResult<T>> {
  try {
    return { ok: true, value: await action() };
  } catch (error) {
    const problem = error instanceof Refusal ? error.problem : failureProblem(error);
    return { ok: false, problem };
  }
}

/** For what is good to have but must not keep anybody from working: undefined if it fails. */
export async function ifPossible<T>(action: () => Promise<T>): Promise<T | undefined> {
  try {
    return await action();
  } catch {
    return undefined;
  }
}
