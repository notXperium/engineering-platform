// A migration that exists only for tests. In the imagined version 2,
// "priority" is called "weight" and notes stand in a file with another name.

import type { MigrationStep } from '@platform/core/engine';
import { dataFilePath, readProject, type ProjectFiles } from '@platform/core/model';
import type { ProjectFormat } from '@platform/store';
import { referenceSchema } from './comparison-schema.ts';

const requirements = dataFilePath('requirements');
const notes = dataFilePath('notes');
const memos = dataFilePath('memos');

export const sampleMigration: MigrationStep = {
  from: 1,
  migrate: ({ [notes]: content, [requirements]: needs = '', ...others }) => ({
    ...others,
    [requirements]: needs.replaceAll('"priority":', '"weight":'),
    ...(content !== undefined && { [memos]: content }),
  }),
};

/** Reads version 2 by turning it back into version 1, which the core knows. */
export function sampleFormat(
  migrations: readonly MigrationStep[] = [sampleMigration],
): ProjectFormat {
  return {
    version: 2,
    migrations,
    read: (files) => {
      const project = files['project.json'] ?? '';
      if (project.includes('"formatVersion": 1')) {
        const message = { key: 'error.open-project.older-format' };
        return { ok: false, problem: { code: 'older-format', file: 'project.json', message } };
      }
      return readProject(asVersion1(files), referenceSchema);
    },
  };
}

function asVersion1({ [memos]: content, ...files }: ProjectFiles): ProjectFiles {
  return {
    ...files,
    'project.json':
      files['project.json']?.replace('"formatVersion": 2', '"formatVersion": 1') ?? '',
    ...(files[requirements] !== undefined && {
      [requirements]: files[requirements].replaceAll('"weight":', '"priority":'),
    }),
    ...(content !== undefined && { [notes]: content }),
  };
}
