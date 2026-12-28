// Texts of the list of projects, its dialogs, and the two pages of settings
// (docs/design.md, sections 7.6, 7.7, 15.2, 15.3 and 17). The dialogs stand
// there word for word.

import { appName } from './app-name.ts';
import { refused } from './notices.ts';
import { countOf } from './object-types.ts';
import type { System } from './system.ts';
import { quoted } from './text.ts';

/** What the system calls the place for deleted files (2.5). */
const trash: Readonly<Record<System, string>> = { mac: 'trash', windows: 'Recycle Bin' };

/** The list (7.7) */
export const projectListTexts = {
  name: 'Name',
  lastOpened: 'Last opened',
  objects: 'Objects',
  open: 'Open',
  more: 'More actions',
  cannotOpen: 'Can’t open',
  restore: 'Restore backup',
  remove: 'Remove project',
  loading: 'Loading…',
  empty: 'No projects yet',
  emptyHint: 'A project holds everything about one device: its parts, requirements and notes.',
} as const;

export const createProjectTexts = {
  title: 'Create project',
  name: 'Name',
  description: 'Description',
  descriptionHint: 'What is this project about? You can leave this empty.',
  modules: 'Modules',
  alwaysOn: '(always on)',
} as const;

export const restoreBackupTexts = {
  title: 'Restore a backup',
  hint: 'The current state is saved as a new backup first.',
  /** Read aloud: the name of the list */
  backups: 'Backups',
  /** "Daily backup, 60 objects". `version` is the version that an update led to. */
  backup: (reason: 'daily' | 'migration' | 'restore', version: number, objects: number) => {
    const reasons = {
      daily: 'Daily backup',
      migration: `Before the update to format version ${String(version)}`,
      restore: 'Before restoring a backup',
    } as const;
    return `${reasons[reason]}, ${countOf('object', objects.toLocaleString('en-US'))}`;
  },
  action: 'Restore backup',
  restored: (day: string) => `Backup from ${day} restored.`,
  cannot: refused('restore the backup'),
  none: 'There is no backup of this project yet.',
} as const;

export const removeProjectTexts = {
  title: (name: string) => `Remove ${quoted(name)} from the list?`,
  /** Read aloud: the name of the choice */
  choice: 'What happens to the files',
  listOnly: 'Remove from the list only',
  listOnlyHint: 'The project files stay on this computer.',
  files: (system: System) => `Move the project files to the ${trash[system]}`,
  filesHint: (system: System) =>
    `You can get them back from the ${trash[system]} of your computer.`,
  action: 'Remove project',
  cannot: (name: string) => refused(`remove ${quoted(name)}`),
  trashFailed: (system: System) =>
    `Can’t move the project files to the ${trash[system]}. Nothing was changed.`,
} as const;

/** Why a project can neither be removed nor get a backup back. */
export const projectIsOpenText = 'The project is open.';

export const newerVersionTexts = {
  title: 'This project needs a newer version',
  text: (name: string) =>
    `${quoted(name)} was saved with a newer version of ${appName}. Update ${appName} to open it. Nothing was changed.`,
} as const;

/** The project is to be closed, but its last changes are not on the disk. */
export const unsavedTexts = {
  title: 'Close without saving?',
  text: (name: string) =>
    `The last changes to ${quoted(name)} could not be written to disk. If you close now, they are lost.`,
  action: 'Close without saving',
} as const;

export const diagnosticsTexts = {
  title: 'Save diagnostics file',
  text: 'A diagnostics file helps to find the cause of a problem. It contains no project content unless you tick the box.',
  includeProject: 'Include the project content',
  action: 'Save diagnostics file',
  saved: 'Diagnostics file saved.',
} as const;

/** The pages "Project settings" and "Settings" (7.6) */
export const settingsTexts = {
  general: 'General',
  name: 'Name',
  description: 'Description',
  modules: 'Modules',
  modulesHint:
    'A hidden module keeps its data. Its objects no longer appear in views and in search.',
  alwaysOn: 'always on',
  appearance: 'Appearance',
  theme: 'Theme',
  themeHint: 'System follows the setting of your computer.',
  interfaceSize: 'Interface size',
} as const;
