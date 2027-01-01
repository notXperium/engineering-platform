import type { MigrationStep } from '@platform/core/engine';

/**
 * Version 2 brings files, and version 1 has nothing that version 2 reads in
 * another way (01-datenschema.md, section 9.2). Only the number rises, so that
 * an older application does not open a project with files it would not know.
 */
export const filesComeIn: MigrationStep = { from: 1, migrate: (files) => files };
