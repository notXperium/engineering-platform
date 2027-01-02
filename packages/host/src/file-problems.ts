// What goes wrong at the disk, as an error of the protocol. A problem of the port
// names no folder of the computer, only paths of the project and names that the
// user has chosen himself; a code of the system stays in the log.

import type { CommandErrorCode, Refusal } from '@platform/core/engine';
import type { FilesProblem } from '@platform/core/ports';
import { nameOfPath, pathFault } from '@platform/module-resources/model';
import { hostTexts, refuse } from './problems.ts';

const texts: Readonly<Record<FilesProblem['code'], readonly [CommandErrorCode, string]>> = {
  'target-exists': ['constraint', hostTexts.nameTaken],
  'not-found': ['not-found', hostTexts.fileGone],
  twin: ['constraint', hostTexts.twins],
  'into-itself': ['constraint', hostTexts.folderIntoItself],
  'name-not-possible': ['constraint', hostTexts.nameNotPossible],
  'source-missing': ['not-found', hostTexts.sourceGone],
  'source-not-readable': ['constraint', hostTexts.sourceNotReadable],
  'disk-full': ['internal', hostTexts.diskFull],
  'not-permitted': ['internal', hostTexts.notPermitted],
  'in-use': ['conflict', hostTexts.fileInUse],
  cancelled: ['conflict', hostTexts.addingCancelled],
  'not-open': ['not-found', hostTexts.unknownSession],
  'disk-failed': ['internal', hostTexts.filesFailed],
};

export function refuseFiles(problem: FilesProblem): Refusal {
  const [code, key] = texts[problem.code];
  const name = nameIn(problem);
  return refuse(code, { key, ...(name !== undefined && { params: { name } }) });
}

/** The name that the user knows it by, without its folder. */
function nameIn(problem: FilesProblem): string | undefined {
  if ('name' in problem) return nameOfPath(problem.name);
  if ('path' in problem) return nameOfPath(problem.path);
  return 'paths' in problem ? nameOfPath(problem.paths[0] ?? '') : undefined;
}

/** A new path that breaks the rules of the format, in the words of the commands. */
export function refuseWrongPath(path: string, field: string): Refusal | undefined {
  const fault = pathFault(path);
  if (!fault) return undefined;
  const { code, ...params } = fault;
  const message = { key: `error.invalid-input.${code}`, params: { field, ...params } };
  return {
    ok: false,
    error: { code: 'invalid-input', message, issues: [{ path: field, code, message }] },
  };
}
