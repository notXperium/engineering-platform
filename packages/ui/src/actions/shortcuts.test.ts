import type { System } from '@platform/texts';
import { describe, expect, it } from 'vitest';
import { appActions } from './app-actions.ts';
import {
  accelerator,
  matchesShortcut,
  shortcutsFor,
  shortcutText,
  worksInFields,
  type KeyPress,
} from './shortcuts.ts';

const press = (key: string, code: string, held: string = ''): KeyPress => ({
  key,
  code,
  metaKey: held.includes('⌘'),
  ctrlKey: held.includes('⌃'),
  altKey: held.includes('⌥'),
  shiftKey: held.includes('⇧'),
});

describe('letters (docs/design.md, 14.3, rule 3)', () => {
  it.each([
    ['American', press('z', 'KeyZ', '⌘'), true],
    ['American, key Y', press('y', 'KeyY', '⌘'), false],
    // Y and Z have changed places.
    ['German, key marked Z', press('z', 'KeyY', '⌘'), true],
    ['German, key marked Y', press('y', 'KeyZ', '⌘'), false],
    ['Greek, no Latin letters', press('ζ', 'KeyZ', '⌘'), true],
    ['Russian, no Latin letters', press('я', 'KeyZ', '⌘'), true],
    ['Russian, another key', press('н', 'KeyY', '⌘'), false],
    ['German, umlaut on a key without a letter', press('ö', 'Semicolon', '⌘'), false],
  ])('Undo with the layout %s', (_layout, key, expected) => {
    expect(matchesShortcut(key, 'Mod+Z', 'mac')).toBe(expected);
  });

  it('does not mind capital letters', () => {
    expect(matchesShortcut(press('Z', 'KeyZ', '⇧⌘'), 'Mod+Shift+Z', 'mac')).toBe(true);
    expect(matchesShortcut(press('Z', 'KeyZ', '⌘'), 'Mod+Z', 'mac')).toBe(true);
  });
});

describe('digits', () => {
  it.each([
    ['American', '!'],
    ['German', '!'],
    ['French, where the digit needs Shift', '1'],
  ])('are places in the upper row: Shift+1 with the layout %s', (_layout, key) => {
    expect(matchesShortcut(press(key, 'Digit1', '⇧'), 'Shift+1', 'mac')).toBe(true);
  });

  it('with the main key', () => {
    expect(matchesShortcut(press('&', 'Digit1', '⌘'), 'Mod+1', 'mac')).toBe(true);
    expect(matchesShortcut(press('2', 'Digit2', '⌘'), 'Mod+1', 'mac')).toBe(false);
  });
});

describe('modifiers', () => {
  it('the main key is Command on a Mac and Ctrl elsewhere', () => {
    expect(matchesShortcut(press('b', 'KeyB', '⌘'), 'Mod+B', 'mac')).toBe(true);
    expect(matchesShortcut(press('b', 'KeyB', '⌃'), 'Mod+B', 'mac')).toBe(false);
    expect(matchesShortcut(press('b', 'KeyB', '⌃'), 'Mod+B', 'windows')).toBe(true);
    expect(matchesShortcut(press('b', 'KeyB', '⌘'), 'Mod+B', 'windows')).toBe(false);
  });

  it('have to be exactly those', () => {
    expect(matchesShortcut(press('b', 'KeyB', '⇧⌘'), 'Mod+B', 'mac')).toBe(false);
    // AltGr on Windows arrives as Ctrl and Alt.
    expect(matchesShortcut(press('l', 'KeyL', '⌃⌥'), 'Mod+L', 'windows')).toBe(false);
  });

  it('Ctrl+Tab means Ctrl on both', () => {
    expect(matchesShortcut(press('Tab', 'Tab', '⌃'), 'Ctrl+Tab', 'mac')).toBe(true);
    expect(matchesShortcut(press('Tab', 'Tab', '⌃'), 'Ctrl+Tab', 'windows')).toBe(true);
    expect(matchesShortcut(press('Tab', 'Tab', '⌘'), 'Ctrl+Tab', 'mac')).toBe(false);
  });
});

it.each([
  ['the row of letters', press('+', 'BracketRight', '⌘')],
  ['the row of letters, with Shift', press('+', 'Equal', '⇧⌘')],
  ['the key below the plus sign', press('=', 'Equal', '⌘')],
  ['the number pad', press('+', 'NumpadAdd', '⌘')],
])('zooms in with the plus key of %s', (_place, key) => {
  expect(matchesShortcut(key, 'Mod+Plus', 'mac')).toBe(true);
});

it.each([
  ['Mod+Shift+Z', '⇧⌘Z', 'Ctrl+Shift+Z'],
  ['Alt+ArrowRight', '⌥→', 'Alt+Right'],
  ['Ctrl+Shift+Tab', '⌃⇧⇥', 'Ctrl+Shift+Tab'],
  ['Mod+Comma', '⌘,', 'Ctrl+,'],
  ['Mod+Minus', '⌘−', 'Ctrl+−'],
  ['Shift+F6', '⇧F6', 'Shift+F6'],
  ['Backspace', '⌫', 'Backspace'],
])('writes %s as %s and %s (2.5)', (shortcut, mac, windows) => {
  expect(shortcutText(shortcut, 'mac')).toBe(mac);
  expect(shortcutText(shortcut, 'windows')).toBe(windows);
});

it('writes the modifiers of a Mac in the order of the system', () => {
  expect(shortcutText('Ctrl+Mod+F', 'mac')).toBe('⌃⌘F');
});

it('writes accelerators the way Electron reads them', () => {
  expect(accelerator('Mod+Shift+Z')).toBe('CommandOrControl+Shift+Z');
  expect(accelerator('Mod+Plus')).toBe('CommandOrControl+Plus');
});

it.each([
  ['Mod+Z', true],
  ['F6', true],
  ['Shift+F6', true],
  ['F2', false],
  ['Backspace', false],
  ['Shift+1', false],
])('%s while typing in a field: %s', (shortcut, works) => {
  expect(worksInFields(shortcut)).toBe(works);
});

// docs/design.md, sections 14.4 and 14.5
describe.each(['mac', 'windows'] satisfies System[])('the list of shortcuts on %s', (system) => {
  const list = Object.entries(appActions).flatMap(([id, { shortcuts }]) =>
    shortcutsFor(shortcuts, system).map((shortcut) => ({ id, shortcut })),
  );

  it('gives none of them twice', () => {
    const written = list.map(({ shortcut }) => shortcutText(shortcut, system));
    expect(written.filter((text, index) => written.indexOf(text) !== index)).toEqual([]);
  });

  it('keeps what everybody expects', () => {
    const usual: Readonly<Record<string, string>> = {
      'Mod+Z': 'edit.undo',
      'Mod+F': 'edit.find',
      'Mod+W': 'tab.close',
      'Mod+Comma': 'app.settings',
      F2: 'object.rename',
      F6: 'pane.next',
    };
    for (const [shortcut, id] of Object.entries(usual)) {
      expect(list.find((entry) => entry.shortcut === shortcut)?.id).toBe(id);
    }
    // Left to the system, or taken care of by the window itself.
    const taken = ['X', 'C', 'V', 'A', 'Q', 'H', 'M', 'Tab'].map((key) => `Mod+${key}`);
    const plain = ['Alt+F4', 'F10', 'Alt+Tab', 'Escape', 'Tab', 'Enter', 'Space', 'ArrowUp'];
    const never = system === 'mac' ? [...taken, ...plain] : [...taken.slice(0, 4), ...plain];
    expect(list.filter(({ shortcut }) => never.includes(shortcut))).toEqual([]);
  });

  it('uses Ctrl and Alt with a letter nowhere (14.3, rule 5)', () => {
    expect(list.filter(({ shortcut }) => /(Mod|Ctrl)\+Alt\+[A-Z]$/.test(shortcut))).toEqual([]);
  });
});

it('repeats with both shortcuts on Windows', () => {
  expect(shortcutsFor(appActions['edit.redo'].shortcuts, 'windows')).toEqual([
    'Mod+Y',
    'Mod+Shift+Z',
  ]);
});
