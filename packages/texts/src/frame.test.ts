// Word for word from docs/design.md, sections 2.5, 2.7, 7, 12, 15.3, 15.5 and
// 17.6. This file follows the document, not the code.

import { describe, expect, it } from 'vitest';
import {
  actionTexts,
  appName,
  componentTexts,
  frameTexts,
  noticeTexts,
  pageText,
  pageTexts,
  revealFileTexts,
  reviewTexts,
  severityTexts,
  systemItemTexts,
  withDetail,
} from './index.ts';

describe('approved texts of the window', () => {
  it('notices (15.3, 15.5)', () => {
    expect(noticeTexts.undid('Rename element')).toBe('Undid: Rename element');
    expect(noticeTexts.redid('Rename element')).toBe('Redid: Rename element');
    expect(noticeTexts.saveFailed).toBe(
      'The project file could not be written. Your changes are kept in memory.',
    );
    expect(noticeTexts.reloaded).toBe(
      `This project was changed outside ${appName}. The newer state is loaded.`,
    );
    expect(noticeTexts.skipped(1, 3)).toBe(
      '1 of your last 3 changes could not be applied to the newer state.',
    );
    expect(noticeTexts.unexpectedTitle).toBe('Something went wrong');
    expect(noticeTexts.unexpected).toBe(
      `${appName} ran into an unexpected error. Your project is saved up to your last change.`,
    );
    expect(noticeTexts.diagnosticsHelp).toBe(
      'A diagnostics file helps to find the cause. It contains no project content unless you tick the box.',
    );
  });

  it('what was refused, and why (15.3)', () => {
    expect(noticeTexts.cannotUndo('The title was changed in the meantime.')).toBe(
      'Can’t undo: the title was changed in the meantime.',
    );
    expect(noticeTexts.cannotRedo(`${appName} is busy.`)).toBe(`Can’t redo: ${appName} is busy.`);
  });

  it('review (12)', () => {
    expect(reviewTexts.count('problem', 1)).toBe('1 problem');
    expect(reviewTexts.count('warning', 2)).toBe('2 warnings');
    expect(reviewTexts.count('info', 1)).toBe('1 note');
    expect(reviewTexts.nothing).toBe('Nothing to review');
    expect(severityTexts).toEqual({ problem: 'Problem', warning: 'Warning', info: 'Note' });
  });

  it('buttons of the window (17.6)', () => {
    expect(frameTexts).toMatchObject({
      hideNavigation: 'Hide navigation',
      showNavigation: 'Show navigation',
      hideInspector: 'Hide inspector',
      showInspector: 'Show inspector',
      hideList: 'Hide the list',
      showList: 'Show the list',
      menu: 'Menu',
      nothingSelected: 'Nothing selected',
      nothingSelectedHint: 'Select an object to see its properties.',
    });
    expect(frameTexts.moreTabs(3)).toBe('3 more');
    expect(componentTexts).toMatchObject({ cancel: 'Cancel', close: 'Close', dismiss: 'Dismiss' });
    expect(componentTexts.hidden(2)).toBe('2 hidden');
  });

  it('names that differ by system (2.5)', () => {
    expect(revealFileTexts).toEqual({ mac: 'Show in Finder', windows: 'Show in File Explorer' });
  });

  it('a step behind "Undo", or nothing', () => {
    expect(withDetail('Undo', 'Rename element')).toBe('Undo: Rename element');
    expect(withDetail('Undo')).toBe('Undo');
  });
});

it('gives back a key of a page that has no text', () => {
  expect(pageText({ key: 'page.notes' })).toBe('Notes');
  expect(pageText({ key: 'page.unheard-of' })).toBe('page.unheard-of');
  expect(pageText({ key: 'toString' })).toBe('toString');
});

it('follows the rules for writing (17.1)', () => {
  const texts = [actionTexts, pageTexts, frameTexts, componentTexts, systemItemTexts, noticeTexts]
    .flatMap((group) => Object.values(group) as unknown[])
    .filter((text) => typeof text === 'string');
  expect(texts.length).toBeGreaterThan(80);
  for (const text of texts) {
    expect(text).not.toMatch(/["'!]|\.{3}|please|sorry|\b(we|I)\b/i);
    // A sentence ends with a full stop, a name does not, and only its first word is capital.
    const isSentence = / (is|are|was|to see|could|ran|helps) /.test(text);
    expect(text.endsWith('.')).toBe(isSentence);
  }
});
