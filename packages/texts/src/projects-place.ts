// What the service says about the place of all projects: why they stay where they
// are, and what is left at the old place (docs/design.md, sections 15.3 and 17.1).
// Each text is a whole sentence that can stand below the line in the settings.

import { appName } from './app-name.ts';
import type { Texts } from './text.ts';

export const projectsPlaceTexts = {
  'error.conflict.projects-moving':
    'Can’t change the projects: they are being moved. Try again when this is done.',

  'error.move-projects.project-open':
    'Can’t change the projects folder: a project is open. Close it first.',
  'error.move-projects.projects-folder-missing':
    'Can’t find the projects folder: its disk may not be connected. Connect it, or use the usual folder again.',
  'error.move-projects.folder-not-empty':
    'Can’t move the projects: the folder is not empty. Choose an empty folder or a new one.',
  'error.move-projects.folder-overlaps': `Can’t move the projects: the folder overlaps with the present one or belongs to ${appName}. Choose another one.`,
  'error.move-projects.folder-not-usable':
    'Can’t move the projects: nothing can be written to this folder. Choose another one.',
  'error.move-projects.projects-changed':
    'Can’t move the projects: another program changed their files in the meantime. Close that program and try again.',
  'error.move-projects.copy-incomplete':
    'Can’t move the projects: the copy was not complete. Try again.',
  'error.move-projects.cancelled': 'Moving the projects was stopped. They stay where they were.',
  'error.move-projects.disk-failed':
    'Can’t move the projects: their files could not be copied. Check that both disks are connected and not full.',
  'error.move-projects.unexpected': `Can’t move the projects: ${appName} ran into an unexpected error. Try again.`,

  'move-projects.old-folders-kept.not-safe-yet':
    'The projects were moved, but the old folders are still there: the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself.',
  'move-projects.old-folders-kept.trash-failed':
    'The projects were moved, but some of the old folders could not go to the trash. Delete them yourself.',
} as const satisfies Texts;
