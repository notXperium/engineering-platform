import { actionTexts, menuTexts, systemItemTexts } from '@platform/texts';
import { expect, it } from 'vitest';
import { appMenus, type MenuEntry } from './app-menu.ts';

const nameOf = (entry: MenuEntry): string => {
  switch (entry.kind) {
    case 'separator':
      return '–';
    case 'action':
      return actionTexts[entry.id];
    case 'system':
      return entry.role in systemItemTexts
        ? systemItemTexts[entry.role as keyof typeof systemItemTexts]
        : `(${entry.role})`;
    case 'submenu':
      return `${menuTexts[entry.title]} > ${entry.entries.map(nameOf).join(', ')}`;
  }
};
const menus = (system: 'mac' | 'windows') =>
  Object.fromEntries(appMenus(system).map(({ title, entries }) => [title, entries.map(nameOf)]));

// The menu bar of a Mac is compared word for word in apps/desktop/src/main/app-menu.test.ts.
it('is the same menu on Windows, with three entries in other places (docs/design.md, 2.5 and 2.7)', () => {
  const mac = menus('mac');
  const windows = menus('windows');
  expect(Object.keys(windows)).toEqual(['file', 'edit', 'view', 'go', 'help']);
  expect(windows['file']).toEqual([...(mac['file'] ?? []), '–', 'Settings', '–', 'Exit']);
  expect(windows['edit']).toEqual(mac['edit']);
  expect(windows['view']).toEqual(mac['view']);
  expect(windows['go']).toEqual(mac['go']);
  expect(windows['help']).toEqual(['Save diagnostics file', '–', systemItemTexts.about]);
});
