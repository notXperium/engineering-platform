// Whatever goes wrong comes back as a value of the port. In between it travels as
// an error, and never leaves this package. No text of the system is passed on: it
// names the folders of the user.

import type { FilesProblem, FilesResult } from '@platform/core/ports';
import { systemCode } from './disk.ts';

class Refusal extends Error {
  readonly problem: FilesProblem;

  constructor(problem: FilesProblem) {
    super(problem.code);
    this.problem = problem;
  }
}

export const refusal = (problem: FilesProblem): Error => new Refusal(problem);
export function refuse(problem: FilesProblem): never {
  throw refusal(problem);
}

const problems: Readonly<Record<string, FilesProblem>> = {
  ENOSPC: { code: 'disk-full' },
  EDQUOT: { code: 'disk-full' },
  EACCES: { code: 'not-permitted' },
  EPERM: { code: 'not-permitted' },
  EROFS: { code: 'not-permitted' },
  EBUSY: { code: 'in-use' },
};

function problemFrom(error: unknown): FilesProblem {
  if (error instanceof Refusal) return error.problem;
  const system = systemCode(error) ?? (error instanceof Error ? error.name : typeof error);
  return problems[system] ?? { code: 'disk-failed', system };
}

export async function answer<T>(work: () => T | Promise<T>): Promise<FilesResult<T>> {
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    return { ok: false, problem: problemFrom(error) };
  }
}

const nameCodes: ReadonlySet<string | undefined> = new Set(['ENAMETOOLONG', 'EILSEQ']);

/** Gives something the name that a path of the project has. The disk can refuse it. */
export async function naming<T>(path: string, action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    const code = systemCode(error);
    if (code === 'EEXIST') refuse({ code: 'target-exists', paths: [path] });
    if (nameCodes.has(code)) refuse({ code: 'name-not-possible', path });
    throw error;
  }
}
