// A migration that exists only for tests. In the imagined version 3,
// "priority" is called "weight" and notes stand in a file with another name.

import type { MigrationStep } from '@platform/core/engine';
import { dataFilePath, readProject, type ProjectFiles } from '@platform/core/model';
import type { ProjectFormat } from '@platform/store';
import { referenceSchema } from './comparison-schema.ts';

const requirements = dataFilePath('requirements');
const notes = dataFilePath('notes');
const memos = dataFilePath('memos');

export const sampleMigration: MigrationStep = {
  from: 2,
  migrate: ({ [notes]: content, [requirements]: needs = '', ...others }) => ({
    ...others,
    [requirements]: needs.replaceAll('"priority":', '"weight":'),
    ...(content !== undefined && { [memos]: content }),
  }),
};

/** Reads version 3 by turning it back into version 2, which the core knows. */
export function sampleFormat(
  migrations: readonly MigrationStep[] = [sampleMigration],
): ProjectFormat {
  return {
    version: 3,
    migrations,
    read: (files) => {
      const project = files['project.json'] ?? '';
      if (project.includes('"formatVersion": 2')) {
        const message = { key: 'error.open-project.older-format' };
        return { ok: false, problem: { code: 'older-format', file: 'project.json', message } };
      }
      return readProject(asVersion2(files), referenceSchema);
    },
  };
}

function asVersion2({ [memos]: content, ...files }: ProjectFiles): ProjectFiles {
  return {
    ...files,
    'project.json':
      files['project.json']?.replace('"formatVersion": 3', '"formatVersion": 2') ?? '',
    ...(files[requirements] !== undefined && {
      [requirements]: files[requirements].replaceAll('"weight":', '"priority":'),
    }),
    ...(content !== undefined && { [notes]: content }),
  };
}
