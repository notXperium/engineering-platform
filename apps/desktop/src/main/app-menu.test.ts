import { appName } from '@platform/texts';
import type { MenuItemConstructorOptions } from 'electron';
import { describe, expect, it, vi } from 'vitest';
import { menuTemplate } from './app-menu.ts';

/** "Undo ⌘Z", with "–" for a line. */
const names = (entries: MenuItemConstructorOptions['submenu']): string[] =>
  (entries as MenuItemConstructorOptions[]).map(({ type, label, role, accelerator, submenu }) => {
    if (type === 'separator') return '–';
    const inner = submenu ? ` > ${names(submenu).join(', ')}` : '';
    const keys = accelerator === undefined ? '' : ` [${String(accelerator)}]`;
    return `${label ?? `(${String(role)})`}${keys}${inner}`;
  });

const allOn = new Proxy({}, { get: () => ({ enabled: true }) });
const find = (template: MenuItemConstructorOptions[], id: string) =>
  template
    .flatMap(({ submenu }) => submenu as MenuItemConstructorOptions[])
    .flatMap((item) => [item, ...((item.submenu ?? []) as MenuItemConstructorOptions[])])
    .find((item) => item.id === id);

describe('the menu bar of a Mac', () => {
  // docs/design.md, section 2.7, word for word and in its order.
  it('has exactly the approved entries', () => {
    const menus = menuTemplate(allOn, vi.fn()).map(({ label, submenu }) => [label, names(submenu)]);
    expect(Object.fromEntries(menus)).toEqual({
      [appName]: [
        '(about)',
        '–',
        'Settings [CommandOrControl+,]',
        '–',
        '(services)',
        '–',
        '(hide)',
        '(hideOthers)',
        '(unhide)',
        '–',
        '(quit)',
      ],
      File: [
        'New element [CommandOrControl+N]',
        'New requirement',
        'New note',
        '–',
        'New project',
        'Switch project [CommandOrControl+O]',
        'Project settings',
        'Close project',
        '–',
        'Close tab [CommandOrControl+W]',
      ],
      Edit: [
        'Undo [CommandOrControl+Z]',
        'Redo [CommandOrControl+Shift+Z]',
        '–',
        'Cut',
        'Copy',
        'Paste',
        'Select all',
        '–',
        'Find in view [CommandOrControl+F]',
        '–',
        'Rename [F2]',
        'Delete [Backspace]',
        'Link to [CommandOrControl+L]',
        'Copy key',
      ],
      View: [
        'Navigation [CommandOrControl+B]',
        'Inspector [CommandOrControl+Shift+B]',
        'Review [CommandOrControl+J]',
        '–',
        'Show in graph [CommandOrControl+G]',
        '–',
        'Zoom in [CommandOrControl+Plus]',
        'Zoom out [CommandOrControl+-]',
        'Actual size [CommandOrControl+0]',
        'Zoom to fit [Shift+1]',
        'Arrange graph [CommandOrControl+Shift+L]',
        '–',
        'Theme > System, Light, Dark',
        'Interface size > 90 %, 100 %, 110 %, 125 %, 150 %',
        '–',
        'Enter full screen [Control+CommandOrControl+F]',
      ],
      Go: [
        'Search or run a command [CommandOrControl+K]',
        '–',
        'Projects [CommandOrControl+1]',
        'System [CommandOrControl+2]',
        'Engineering [CommandOrControl+3]',
        'History [CommandOrControl+4]',
        '–',
        'Next tab [Control+Tab]',
        'Previous tab [Control+Shift+Tab]',
        '–',
        'Next pane [F6]',
        'Previous pane [Shift+F6]',
      ],
      Window: ['(minimize)', '(zoom)', '–', '(front)'],
      Help: ['Save diagnostics file'],
    });
    expect(menus.map(([title]) => title)).toEqual([
      appName,
      'File',
      'Edit',
      'View',
      'Go',
      'Window',
      'Help',
    ]);
  });

  it('has everything of the application switched off until the window has reported', () => {
    const template = menuTemplate({}, vi.fn());
    expect(find(template, 'edit.undo')).toMatchObject({ enabled: false });
    expect(find(template, 'theme.dark')).toMatchObject({ enabled: false });
  });

  it('shows what the window reports: on or off, check marks, the step behind "Undo"', () => {
    const template = menuTemplate(
      {
        'edit.undo': { enabled: true, detail: 'Rename element' },
        'edit.redo': { enabled: false },
        'view.review': { enabled: true, checked: false },
        'theme.dark': { enabled: true, checked: true },
      },
      vi.fn(),
    );
    expect(find(template, 'edit.undo')).toMatchObject({
      label: 'Undo: Rename element',
      enabled: true,
    });
    expect(find(template, 'edit.redo')).toMatchObject({ label: 'Redo', enabled: false });
    expect(find(template, 'view.review')).toMatchObject({ type: 'checkbox', checked: false });
    expect(find(template, 'theme.dark')).toMatchObject({ type: 'checkbox', checked: true });
  });

  it('only tells which entry was picked', () => {
    const pick = vi.fn();
    const item = find(menuTemplate(allOn, pick), 'go.system');
    (item?.click as () => void)();
    expect(pick).toHaveBeenCalledExactlyOnceWith('go.system');
  });
});
