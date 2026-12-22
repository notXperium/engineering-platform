// Why something was refused (02-befehle.md, section 4). Errors are values made
// of plain JSON. They never hold sentences, only references to texts.

import type { FieldPath, Id, LinkProblem, TextRef, ViolationCode } from '../model/index.ts';

export interface CommandIssue {
  /** The place in the input or in the record: "props.quantity". Empty: all of it. */
  readonly path: string;
  readonly code: string;
  readonly message: TextRef;
  /** The object it is about. If it is about a link, message.params.link names the link. */
  readonly objectId?: Id;
}

export type CommandErrorCode =
  'invalid-input' | 'not-found' | 'constraint' | 'read-only' | 'conflict' | 'internal';

export interface CommandError {
  readonly code: CommandErrorCode;
  /** The first reason. The issues name all of them. */
  readonly message: TextRef;
  readonly issues?: readonly CommandIssue[];
}

/** Thrown inside a command to refuse it. The engine turns it into a value. */
export class CommandFailure extends Error {
  readonly error: CommandError;

  constructor(error: CommandError) {
    super(error.message.key);
    this.name = 'CommandFailure';
    this.error = error;
  }
}

/** Refuses the command that is running: the model stays as it is. */
export function refuse(code: CommandErrorCode, issues: Issues): never {
  throw new CommandFailure(errorOf(code, issues));
}

/** At least one. */
export type Issues = readonly [CommandIssue, ...CommandIssue[]];

export function hasIssues(issues: readonly CommandIssue[]): issues is Issues {
  return issues.length > 0;
}

export function errorOf(code: CommandErrorCode, issues: Issues): CommandError {
  return { code, message: issues[0].message, issues };
}

export type TextParams = Readonly<Record<string, string | number>>;

export interface IssueDetails {
  readonly path?: FieldPath;
  readonly objectId?: Id | undefined;
  readonly link?: Id | undefined;
  /** What the text needs besides the field and the link. */
  readonly params?: TextParams;
}

/** Its text has the key "error.<group>.<code>". */
export function issue(
  group: CommandErrorCode,
  code: string,
  details: IssueDetails = {},
): CommandIssue {
  const { path = [], objectId, link, params } = details;
  const field = path.join('.');
  return {
    path: field,
    code,
    message: {
      key: `error.${group}.${code}`,
      params: { ...(field !== '' && { field }), ...(link !== undefined && { link }), ...params },
    },
    ...(objectId !== undefined && { objectId }),
  };
}

/** The rules of the model, of undo and of the commands of the kernel. A module adds its own. */
export type ConstraintCode =
  | ViolationCode
  | LinkProblem
  | 'invalid-id'
  /** The identifier belongs, or once belonged, to something else. */
  | 'id-taken'
  | 'type-changed'
  | 'unknown-field'
  | 'duplicate-key'
  | 'missing-root'
  /** So deep that the line could not be read again. */
  | 'nested-too-deep'
  /** There is no such type of object or link. */
  | 'unknown-type'
  /** The root element cannot be deleted. */
  | 'root-element'
  /** An element with elements inside. */
  | 'has-children'
  /** Something is meant for this variant. */
  | 'variant-in-use'
  | 'no-graph-view'
  | 'unknown-module'
  /** The module is always there. */
  | 'module-not-hideable'
  | 'nothing-to-undo'
  | 'nothing-to-redo';

export function constraint(code: ConstraintCode, details?: IssueDetails): CommandIssue {
  return issue('constraint', code, details);
}
