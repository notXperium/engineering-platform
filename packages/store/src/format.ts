import type { MigrationStep } from '@platform/core/engine';
import {
  FORMAT_VERSION,
  readProject,
  type ProjectFiles,
  type ReadResult,
  type Schema,
} from '@platform/core/model';

/** How the store understands the files of a project. */
export interface ProjectFormat {
  /** Files of an older version are brought to this one. */
  readonly version: number;
  readonly migrations: readonly MigrationStep[];
  read(files: ProjectFiles): ReadResult;
}

/** The format of this application. The schema is put together from all modules by the caller. */
export function currentFormat(
  schema: Schema,
  migrations: readonly MigrationStep[] = [],
): ProjectFormat {
  return { version: FORMAT_VERSION, migrations, read: (files) => readProject(files, schema) };
}
