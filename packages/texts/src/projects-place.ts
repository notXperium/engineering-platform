// What the service says about the place of all projects: why they stay where they
// are, and what is left at the old place (docs/design.md, sections 15.3 and 17.1).
// Each text is a whole sentence that can stand below the line in the settings.

import { appName } from './app-name.ts';
import type { Texts } from './text.ts';

export const projectsPlaceTexts = {
  'error.conflict.projects-moving': 'The projects are being moved. Try again when this is done.',

  'error.move-projects.project-open': 'A project is open. Close it first.',
  'error.move-projects.projects-folder-missing':
    'The projects folder is not there. Connect its drive, or use the usual folder again.',
  'error.move-projects.folder-not-empty':
    'The folder is not empty. Choose an empty folder or a new one.',
  'error.move-projects.folder-overlaps': `The folder overlaps with the present one or belongs to ${appName}. Choose another one.`,
  'error.move-projects.folder-not-usable':
    'Nothing can be written to this folder. Choose another one.',
  'error.move-projects.projects-changed':
    'Another program changed the project files in the meantime. Nothing was moved. Close that program and try again.',
  'error.move-projects.copy-incomplete': 'The copy was not complete. Nothing was moved. Try again.',
  'error.move-projects.cancelled': 'Moving the projects was stopped. They stay where they were.',
  'error.move-projects.disk-failed':
    'The project files could not be copied. Nothing was moved. Check that both disks are connected and not full.',
  'error.move-projects.unexpected': `${appName} ran into an unexpected error. Nothing was moved.`,

  'move-projects.old-folders-kept.not-safe-yet':
    'The projects were moved. The old folders are still there, because the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself.',
  'move-projects.old-folders-kept.trash-failed':
    'The projects were moved. Some of the old folders could not go to the trash. Delete them yourself.',
} as const satisfies Texts;
