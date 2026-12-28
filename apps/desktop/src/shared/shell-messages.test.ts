import { appActions, type AppActionId } from '@platform/ui/menu';
import { describe, expect, it } from 'vitest';
import { readFromWindow, readToWindow } from './shell-messages.ts';

const appearance = { theme: 'dark', interfaceSize: 110 };

describe('from the window', () => {
  it.each([
    { kind: 'ready' },
    { kind: 'appearance', appearance },
    { kind: 'menu', items: { 'edit.undo': { enabled: true, detail: 'Rename element' } } },
    { kind: 'menu', items: { 'view.review': { enabled: true, checked: false } } },
    { kind: 'run', task: 'about' },
    { kind: 'copy-key', key: 'EL-007' },
    { kind: 'copy-key', key: 'REQ-1024' },
    // The longest one: 32 characters
    { kind: 'copy-key', key: `REQ-${'9'.repeat(28)}` },
    { kind: 'end', target: 'application', isReady: true },
    { kind: 'end', target: 'window', isReady: false },
  ])('takes %j', (message) => {
    expect(readFromWindow(message)).toEqual(message);
  });

  it('takes every action there is', () => {
    const ids = Object.keys(appActions) as AppActionId[];
    const items = Object.fromEntries(ids.map((id) => [id, { enabled: false }]));
    expect(readFromWindow({ kind: 'menu', items })).toBeDefined();
  });

  it.each([
    null,
    'ready',
    { kind: 'quit' },
    { kind: 'ready', extra: 1 },
    { kind: 'appearance', appearance: { ...appearance, theme: 'pink' } },
    { kind: 'appearance', appearance: { ...appearance, interfaceSize: 1000 } },
    { kind: 'appearance', appearance: { ...appearance, path: '/etc' } },
    { kind: 'menu', items: { 'edit.undo': { enabled: 'yes' } } },
    { kind: 'menu', items: { '../x': { enabled: true } } },
    { kind: 'run', task: 'openFile' },
    // "Copy key" lets nothing through but one key in its fixed form.
    { kind: 'copy-key' },
    { kind: 'copy-key', key: 7 },
    { kind: 'copy-key', key: '' },
    { kind: 'copy-key', key: 'EL-07' },
    { kind: 'copy-key', key: 'el-007' },
    { kind: 'copy-key', key: 'EL007' },
    { kind: 'copy-key', key: '-007' },
    { kind: 'copy-key', key: 'E1-007' },
    { kind: 'copy-key', key: ' EL-007' },
    { kind: 'copy-key', key: 'EL-007\n' },
    { kind: 'copy-key', key: 'EL-007 EL-008' },
    { kind: 'copy-key', key: 'EL-007 Battery charger' },
    { kind: 'copy-key', key: 'https://example.com/EL-007' },
    { kind: 'copy-key', key: 'EL-٠٠٧' },
    { kind: 'copy-key', key: ['EL-007'] },
    { kind: 'copy-key', key: 'EL-007', text: 'more' },
    { kind: 'copy-key', key: `REQ-${'9'.repeat(29)}` },
    { kind: 'end', target: 'application' },
    { kind: 'end', isReady: true },
    { kind: 'end', target: 'project', isReady: true },
    { kind: 'end', target: 'window', isReady: 'yes' },
    { kind: 'end', target: 'window', isReady: true, project: 'Tangara' },
  ])('takes nothing else: %j', (message) => {
    expect(readFromWindow(message)).toBeUndefined();
  });
});

it.each([
  ['a million digits', `EL-${'0'.repeat(1_000_000)}`],
  ['a million letters', `${'A'.repeat(1_000_000)}-000`],
])('takes no key with %s', (_what, key) => {
  expect(readFromWindow({ kind: 'copy-key', key })).toBeUndefined();
});

describe('to the window', () => {
  it.each([
    { kind: 'appearance', appearance },
    { kind: 'action', id: 'go.system' },
    { kind: 'end', target: 'application' },
    { kind: 'end', target: 'window' },
  ])('takes %j', (message) => {
    expect(readToWindow(message)).toEqual(message);
  });

  it.each([
    undefined,
    { kind: 'action' },
    { kind: 'action', id: 7 },
    { kind: 'menu', items: {} },
    { kind: 'end' },
    { kind: 'end', target: 'window', isReady: true },
  ])('takes nothing else: %j', (message) => {
    expect(readToWindow(message)).toBeUndefined();
  });
});
