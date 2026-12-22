// Word for word from docs/design.md, sections 7.6, 7.7, 15.2 and 15.3. A change
// there is a decision of the user; this file follows the document, not the code.

import { describe, expect, it } from 'vitest';
import {
  appName,
  createProjectTexts,
  diagnosticsTexts,
  newerVersionTexts,
  noticeTexts,
  projectIsOpenText,
  projectListTexts,
  removeProjectTexts,
  restoreBackupTexts,
  settingsTexts,
  unsavedTexts,
} from './index.ts';

describe('approved texts about projects', () => {
  it('the list, also without any project (7.7, 15.2)', () => {
    expect(projectListTexts).toMatchObject({
      name: 'Name',
      lastOpened: 'Last opened',
      objects: 'Objects',
      open: 'Open',
      more: 'More actions',
      restore: 'Restore backup',
      remove: 'Remove project',
      cannotOpen: 'Can’t open',
      empty: 'No projects yet',
      emptyHint: 'A project holds everything about one device: its parts, requirements and notes.',
    });
  });

  it('creating one (15.3)', () => {
    expect(createProjectTexts).toEqual({
      title: 'Create project',
      name: 'Name',
      description: 'Description',
      descriptionHint: 'What is this project about? You can leave this empty.',
      modules: 'Modules',
      alwaysOn: '(always on)',
    });
  });

  it('restoring a backup (15.3, 17.6)', () => {
    expect(restoreBackupTexts.title).toBe('Restore a backup');
    expect(restoreBackupTexts.hint).toBe('The current state is saved as a new backup first.');
    expect(restoreBackupTexts.action).toBe('Restore backup');
    expect(restoreBackupTexts.backup('daily', 2, 60)).toBe('Daily backup, 60 objects');
    expect(restoreBackupTexts.backup('migration', 2, 51)).toBe(
      'Before the update to format version 2, 51 objects',
    );
    expect(restoreBackupTexts.backup('restore', 2, 1)).toBe('Before restoring a backup, 1 object');
    expect(restoreBackupTexts.backup('daily', 2, 5000)).toBe('Daily backup, 5,000 objects');
    expect(restoreBackupTexts.restored('2026-12-18')).toBe('Backup from 2026-12-18 restored.');
    expect(restoreBackupTexts.cannot(projectIsOpenText)).toBe(
      'Can’t restore the backup: the project is open.',
    );
  });

  it('removing one from the list (15.3)', () => {
    expect(removeProjectTexts.title('Tangara')).toBe('Remove “Tangara” from the list?');
    expect(removeProjectTexts.listOnly).toBe('Remove from the list only');
    expect(removeProjectTexts.listOnlyHint).toBe('The project files stay on this computer.');
    expect(removeProjectTexts.files('mac')).toBe('Move the project files to the trash');
    expect(removeProjectTexts.filesHint('mac')).toBe(
      'You can get them back from the trash of your computer.',
    );
    expect(removeProjectTexts.files('windows')).toBe('Move the project files to the Recycle Bin');
    expect(removeProjectTexts.filesHint('windows')).toBe(
      'You can get them back from the Recycle Bin of your computer.',
    );
    expect(removeProjectTexts.action).toBe('Remove project');
    expect(removeProjectTexts.cannot('Tangara')(projectIsOpenText)).toBe(
      'Can’t remove “Tangara”: the project is open.',
    );
    expect(removeProjectTexts.trashFailed('mac')).toBe(
      'Can’t move the project files to the trash. Nothing was changed.',
    );
    expect(removeProjectTexts.trashFailed('windows')).toBe(
      'Can’t move the project files to the Recycle Bin. Nothing was changed.',
    );
  });

  it('a project from a newer version (15.3)', () => {
    expect(newerVersionTexts.title).toBe('This project needs a newer version');
    expect(newerVersionTexts.text('Tangara')).toBe(
      `“Tangara” was saved with a newer version of ${appName}. Update ${appName} to open it. Nothing was changed.`,
    );
  });

  it('closing without saving (15.3, decision 88)', () => {
    expect(unsavedTexts.title).toBe('Close without saving?');
    expect(unsavedTexts.text('Tangara')).toBe(
      'The last changes to “Tangara” could not be written to disk. If you close now, they are lost.',
    );
    expect(unsavedTexts.action).toBe('Close without saving');
  });

  it('the diagnostics file (15.3)', () => {
    expect(diagnosticsTexts).toMatchObject({
      title: 'Save diagnostics file',
      text: 'A diagnostics file helps to find the cause of a problem. It contains no project content unless you tick the box.',
      includeProject: 'Include the project content',
      action: 'Save diagnostics file',
    });
  });

  it('the pages of settings (7.6)', () => {
    expect(settingsTexts).toEqual({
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
    });
  });
});

// Not in the document; formed after its section 17.1.
it('what follows from the rules for writing', () => {
  expect(projectListTexts.loading).toBe('Loading…');
  expect(diagnosticsTexts.saved).toBe('Diagnostics file saved.');
  expect(restoreBackupTexts.cannot(restoreBackupTexts.none)).toBe(
    'Can’t restore the backup: there is no backup of this project yet.',
  );
  expect(noticeTexts.cannotSave('The project files could not be written.')).toBe(
    'Can’t save the project: the project files could not be written.',
  );
  expect(noticeTexts.lineBack).toBe(
    'A damaged line is valid again and part of the project. Earlier steps can’t be undone. Review lists the lines that are still damaged.',
  );
});
