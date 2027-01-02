// Turns what the store reports into an error of the protocol. Only the code and
// the reference to the text go on. What the system said, the name of the file
// and above all the cause stay here: a cause can name folders of the user
// (06-speicher.md, section 7).

import type { CommandError, CommandErrorCode, Refusal } from '@platform/core/engine';
import type { TextRef } from '@platform/core/model';
import type { MoveProblem, StoreProblem } from '@platform/core/ports';

function codeFor(code: StoreProblem['code']): CommandErrorCode {
  switch (code) {
    case 'unknown-project':
    case 'unknown-backup':
      return 'not-found';
    case 'project-in-use':
    case 'changed-outside':
      return 'conflict';
    case 'invalid-name':
      return 'invalid-input';
    case 'missing-file':
    case 'unreadable-file':
    case 'invalid-project':
    case 'newer-format':
    case 'older-format':
    case 'migration-failed':
    case 'duplicate-project':
    case 'linked-folder':
    case 'linked-file':
    case 'project-exists':
    case 'project-not-open':
    case 'disk-failed':
    case 'unexpected':
      return 'internal';
  }
}

/** A project that cannot be opened, or its backup that failed, as the protocol names it. */
export function publicProblem({ code, message }: { code: string; message: TextRef }): {
  readonly code: string;
  readonly message: TextRef;
} {
  return { code, message: publicText(message) };
}

export function publicError(problem: StoreProblem): CommandError {
  return { code: codeFor(problem.code), message: publicText(problem.message) };
}

export function refusalOf(problem: StoreProblem): Refusal {
  return { ok: false, error: publicError(problem) };
}

/** What the texts of the store need: a name such as "project.json", a version, a backup. */
const neededParams = ['file', 'version', 'backup'];

/** Field by field, so that nothing comes along that somebody adds one day. */
function publicText({ key, params = {} }: TextRef): TextRef {
  const needed = Object.entries(params).filter(([name]) => neededParams.includes(name));
  return { key, ...(needed.length > 0 && { params: Object.fromEntries(needed) }) };
}

export function refuse(code: CommandErrorCode, message: TextRef): Refusal {
  return { ok: false, error: { code, message } };
}

/** A wrong field in the input of a call, in the form that "protocol" gives to it. */
export function wrongInput(path: string, code: 'wrong-value' | 'missing' = 'wrong-value'): Refusal {
  const message = { key: `error.invalid-input.${code}`, params: { field: path } };
  return {
    ok: false,
    error: { code: 'invalid-input', message, issues: [{ path, code, message }] },
  };
}

/** The texts for what goes wrong in the service itself. */
export const hostTexts = {
  unknownSession: 'error.not-found.session',
  unknownFile: 'error.not-found.file',
  outdated: 'error.conflict.outdated',
  unsavedChanges: 'error.conflict.unsaved-changes',
  internal: 'error.internal',
  trashFailed: 'error.internal.trash-failed',
  revealFailed: 'error.internal.reveal-failed',
  diagnosticsFailed: 'error.internal.diagnostics-failed',

  // The files of the user
  filesUnavailable: 'error.internal.files-unavailable',
  filesUnreadable: 'error.internal.files-not-readable',
  filesFailed: 'error.internal.files-failed',
  diskFull: 'error.internal.disk-full',
  notPermitted: 'error.internal.not-permitted',
  fileTrashFailed: 'error.internal.file-trash-failed',
  openFailed: 'error.internal.open-failed',
  fileRevealFailed: 'error.internal.file-reveal-failed',
  copyPathFailed: 'error.internal.copy-path-failed',
  chooseFailed: 'error.internal.choose-failed',
  fileGone: 'error.not-found.project-file',
  sourceGone: 'error.not-found.source-file',
  unknownSelection: 'error.not-found.selection',
  nameTaken: 'error.constraint.name-taken',
  twins: 'error.constraint.twin-names',
  folderIntoItself: 'error.constraint.folder-into-itself',
  nameNotPossible: 'error.constraint.name-not-possible',
  /** A file that is shown, but cannot be added: its name would not do on every system. */
  fileNameNotAllowed: 'error.constraint.file-name-not-allowed',
  sourceNotReadable: 'error.constraint.source-not-readable',
  fileInUse: 'error.conflict.file-in-use',
  fileUnfinished: 'error.conflict.file-unfinished',
  addingCancelled: 'error.conflict.adding-cancelled',
  fileChanged: 'error.conflict.file-changed',

  // The place of all projects
  projectsMoving: 'error.conflict.projects-moving',
} as const;

/** Said in the same words as the commands say it. */
export const commandTexts = {
  unknownObject: 'error.not-found.object',
  notAFile: 'error.constraint.not-a-file',
} as const;

/** Why the projects stay where they are. */
export const moveTexts: Readonly<Record<MoveProblem['code'], string>> = {
  'project-open': 'error.move-projects.project-open',
  'projects-folder-missing': 'error.move-projects.projects-folder-missing',
  'folder-not-empty': 'error.move-projects.folder-not-empty',
  'folder-overlaps': 'error.move-projects.folder-overlaps',
  'folder-not-usable': 'error.move-projects.folder-not-usable',
  'projects-changed': 'error.move-projects.projects-changed',
  'copy-incomplete': 'error.move-projects.copy-incomplete',
  cancelled: 'error.move-projects.cancelled',
  'disk-failed': 'error.move-projects.disk-failed',
  unexpected: 'error.move-projects.unexpected',
};

/** The projects have moved, but the folders at the old place are still there. */
export const oldFoldersTexts = {
  'not-safe-yet': 'move-projects.old-folders-kept.not-safe-yet',
  'trash-failed': 'move-projects.old-folders-kept.trash-failed',
} as const;
