// The frame for migrations: pure functions from the file contents of one format
// version to those of the next (01-datenschema.md, section 9.2). Reading,
// backup and writing are the matter of the store.

import {
  FORMAT_VERSION,
  PROJECT_FILE,
  readFormatVersion,
  type OpenProblem,
  type ProjectFiles,
} from '../model/index.ts';
import { isKey, jsonTokens } from '../model/json.ts';

/**
 * Turns the files of version `from` into files of version `from + 1`. It gives
 * back all files, also those it left alone. A file that is missing in the
 * result is deleted. The number in project.json is raised by the frame.
 */
export interface MigrationStep {
  readonly from: number;
  migrate(files: ProjectFiles): ProjectFiles;
}

export type MigrationProblem =
  /** project.json cannot be read, or the project is newer than the application. */
  | OpenProblem
  | {
      /** There is no step for this version. */
      readonly code: 'missing-step';
      readonly version: number;
    }
  | {
      /** A step threw an error or left no readable project.json. */
      readonly code: 'failed-step';
      readonly version: number;
      readonly cause: unknown;
    };

export type MigrationResult =
  | {
      readonly ok: true;
      readonly files: ProjectFiles;
      /** The versions the files went through, the first and the last included. */
      readonly versions: readonly number[];
    }
  | { readonly ok: false; readonly problem: MigrationProblem };

export interface MigrationPlan {
  /** Several steps may start from the same version, one per module. They run in this order. */
  readonly steps: readonly MigrationStep[];
  /** Default: the version of this application. */
  readonly target?: number;
}

/**
 * Brings the files of a project to the target version. All or nothing: a
 * problem leaves no half migrated files behind. Files that are already there
 * come back as they are.
 */
export function migrateFiles(files: ProjectFiles, plan: MigrationPlan): MigrationResult {
  const { steps, target = FORMAT_VERSION } = plan;
  const start = readFormatVersion(files);
  if (!start.ok) return start;
  if (start.version > target) {
    const message = { key: 'error.open-project.newer-format', params: { file: PROJECT_FILE } };
    return { ok: false, problem: { code: 'newer-format', file: PROJECT_FILE, message } };
  }
  const versions = Array.from({ length: target - start.version + 1 }, (_, n) => start.version + n);
  const missing = versions.slice(0, -1).find((version) => !steps.some((s) => s.from === version));
  if (missing !== undefined) {
    return { ok: false, problem: { code: 'missing-step', version: missing } };
  }

  let current = files;
  for (const version of versions.slice(0, -1)) {
    try {
      for (const step of steps.filter(({ from }) => from === version)) {
        // No step can change what the caller or the step before it holds.
        current = { ...step.migrate(Object.freeze({ ...current })) };
      }
      const project = current[PROJECT_FILE] ?? '';
      current = { ...current, [PROJECT_FILE]: withFormatVersion(project, version + 1) };
    } catch (cause) {
      return { ok: false, problem: { code: 'failed-step', version, cause } };
    }
    const reached = readFormatVersion(current);
    if (!reached.ok || reached.version !== version + 1) {
      const cause = reached.ok ? undefined : reached.problem;
      return { ok: false, problem: { code: 'failed-step', version, cause } };
    }
  }
  return { ok: true, files: current, versions };
}

/** Changes only the number, so everything else keeps its bytes. */
function withFormatVersion(project: string, version: number): string {
  let depth = 0;
  let isValueNext = false;
  let result = '';
  let copied = 0;
  for (const token of jsonTokens(project)) {
    const { text, index } = token;
    if (isValueNext && /^-?\d/.test(text)) {
      result += project.slice(copied, index) + String(version);
      copied = index + text.length;
    }
    if (text === '{' || text === '[') depth++;
    if (text === '}' || text === ']') depth--;
    const isFieldName = text.startsWith('"') && isKey(project, token);
    isValueNext = depth === 1 && isFieldName && JSON.parse(text) === 'formatVersion';
  }
  return result + project.slice(copied);
}
