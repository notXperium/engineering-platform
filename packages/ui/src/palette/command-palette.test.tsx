// @vitest-environment jsdom
// The palette in the window, against the stand-in service (AP11: points 1 and
// 2, S6). Real keys, sizes and pictures: apps/desktop/e2e/palette.test.ts.

import { keyOf, titleOf } from '@platform/core/model';
import type { ModuleUi, PageDef } from '@platform/extension-api/ui';
import {
  createChannelPair,
  createStandInService,
  loadSampleProject,
  referenceContributions,
} from '@platform/testing';
import type { System } from '@platform/texts';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { appActions, isAppAction, type AppActionId } from '../actions/app-actions.ts';
import { appMenus, type MenuEntry } from '../actions/app-menu.ts';
import type { MenuItem } from '../components/menu.tsx';
import { createApp, type App } from '../state/app.ts';
import type { Shell } from '../state/shell.ts';
import { completeBrowser } from '../test-browser.ts';
import { appMenuItems } from '../window/app-menu-items.ts';
import { AppWindow } from '../window/app-window.tsx';
import { objectArea } from '../window/reach.ts';
import { commandEntries } from './palette-entries.ts';

/** A view in which the keys of the graph mean an object. */
function Area() {
  return (
    <div data-testid="area" {...objectArea('object.delete', 'object.rename')}>
      <div role="group" tabIndex={0} data-testid="box" />
    </div>
  );
}
const view = (id: string, key: string, type?: string, creates?: PageDef['creates']) => ({
  id,
  title: { key: `page.${key}` },
  icon: type === undefined ? 'view-graph' : 'view-table',
  shows: type === undefined ? ['element'] : [type],
  ...(type === undefined ? { content: Area } : { tableOf: type }),
  ...(creates && { creates }),
});
const nav = (area: 'system' | 'engineering' | 'history', key: string, page: string, order = 1) => ({
  id: `nav-${page}`,
  area,
  title: { key: `page.${key}` },
  page,
  order,
});
const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    navigation: [
      nav('system', 'system-graph', 'graph', 1),
      nav('system', 'elements', 'elements', 2),
      nav('system', 'functions', 'functions', 3),
      nav('system', 'interfaces', 'interfaces', 4),
    ],
    pages: [
      view('graph', 'system-graph'),
      view('elements', 'elements', 'element', { action: 'object.new-element' }),
      view('functions', 'functions', 'function', {}),
      view('interfaces', 'interfaces', 'interface'),
    ],
  },
  {
    id: 'requirements',
    navigation: [nav('engineering', 'requirements', 'requirements')],
    pages: [
      view('requirements', 'requirements', 'requirement', { action: 'object.new-requirement' }),
    ],
  },
  {
    id: 'kernel',
    navigation: [nav('history', 'notes', 'notes')],
    pages: [view('notes', 'notes', 'note', { action: 'object.new-note' })],
  },
];
const moduleModels = referenceContributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

let cut: (() => void) | undefined;
beforeAll(completeBrowser);
afterEach(() => {
  cleanup();
  cut?.();
});

async function start({
  system = 'mac',
  isOpen = true,
}: { system?: System; isOpen?: boolean } = {}) {
  const service = createStandInService({ projects: [{ files: loadSampleProject() }] });
  const pair = createChannelPair();
  cut = () => {
    pair.close();
  };
  service.serve(pair.service);
  const shell = {
    setAppearance: vi.fn(),
    reportMenu: vi.fn(),
    run: vi.fn(),
    copyKey: vi.fn(),
    onAppearance: vi.fn(),
    onAction: vi.fn(),
  } satisfies Shell;
  const app = createApp({ channel: pair.client, shell, system, moduleUis, moduleModels });
  const user = userEvent.setup();
  render(<AppWindow app={app} />);
  await waitFor(() => {
    expect(document.querySelector('[data-state="ready"]')).toBeTruthy();
  });
  if (isOpen) {
    await act(async () => {
      const list = await app.client.call('projects.list', null);
      await app.openProject((list.ok && list.result[0]?.id) || '');
    });
  }
  const main = system === 'mac' ? 'Meta' : 'Control';
  return {
    app,
    service,
    shell,
    user,
    open: () => user.keyboard(`{${main}>}k{/${main}}`),
    pressMain: (key: string) => user.keyboard(`{${main}>}{${key}}{/${main}}`),
  };
}

const session = (app: App) => {
  const { session: opened } = app.store.getState();
  if (!opened) throw new Error('No project is open');
  return opened;
};
const withKey = (app: App, key: string) =>
  session(app).store.getState().graph.objectsWithKey(key)[0]?.id ?? '';
const palette = () => screen.queryByRole('dialog', { name: 'Search or run a command' });
const input = () => screen.getByRole<HTMLInputElement>('combobox');
/** Per group its heading and the names in it. */
const shown = () =>
  within(palette() ?? document.body)
    .getAllByRole('group')
    .map((group) => ({
      title: group.previousElementSibling?.textContent,
      entries: within(group)
        .getAllByRole('option')
        .map((option) => option.querySelector('.shortened')?.textContent),
    }));
const option = (name: string | RegExp) => screen.getAllByRole('option', { name })[0];
const marked = () =>
  screen.getAllByRole('option').filter((one) => one.getAttribute('aria-selected') === 'true');
const closed = () =>
  waitFor(() => {
    expect(palette()).toBeNull();
  });
const activePage = (app: App) => session(app).frame.getState().activeTab;

describe('without an input', () => {
  it('goes to every view, makes every type and has all commands, Undo and Redo first', async () => {
    const { app, open } = await start();
    await act(() =>
      session(app).execute('object.update', { id: withKey(app, 'EL-005'), patch: { title: 'X' } }),
    );
    await open();
    const [goTo, create, commands] = shown();
    expect(goTo).toEqual({
      title: 'Go to',
      entries: ['System graph', 'Elements', 'Functions', 'Interfaces', 'Requirements', 'Notes'],
    });
    expect(create).toEqual({
      title: 'Create',
      entries: ['New element', 'New function', 'New requirement', 'New note'],
    });
    expect(commands?.title).toBe('Commands');
    expect(commands?.entries.slice(0, 2)).toEqual(['Undo: Rename element', 'Redo']);
    expect(marked()).toHaveLength(1);
    expect(marked()[0]?.textContent).toContain('System graph');
  });

  it('shows the shortcut of an area at the view that it opens', async () => {
    const { app, open } = await start();
    const withShortcut = () =>
      screen
        .getAllByRole('option')
        .filter((one) => one.textContent.endsWith('⌘2'))
        .map((one) => one.querySelector('.shortened')?.textContent);
    await open();
    expect(withShortcut()).toEqual(['System graph', 'System']);
    await open();
    await closed();
    act(() => {
      app.openPage('functions');
    });
    await open();
    expect(withShortcut()).toEqual(['Functions', 'System']);
  });

  it('opens a view', async () => {
    const { app, user, open } = await start();
    await open();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await closed();
    await waitFor(() => {
      expect(activePage(app)).toBe('functions');
    });
  });

  it('leaves out what belongs to a hidden module', async () => {
    const { app, open } = await start();
    await act(() => session(app).execute('project.setModules', { hidden: ['requirements'] }));
    await open();
    const [goTo, create] = shown();
    expect(goTo?.entries).not.toContain('Requirements');
    expect(create?.entries).toEqual(['New element', 'New function', 'New note']);
    // In the menu it stays, switched off, and so it does here.
    expect(option('New requirement')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('has only the commands as long as no project is open', async () => {
    const { app, user, open } = await start({ isOpen: false });
    await open();
    expect(shown().map(({ title }) => title)).toEqual(['Commands']);
    expect(option(/^Undo/)?.getAttribute('aria-disabled')).toBe('true');
    await user.keyboard('dark{Enter}');
    await closed();
    await waitFor(() => {
      expect(app.store.getState().appearance.theme).toBe('dark');
    });
    await open();
    expect(option(/^Theme: Dark/)?.getAttribute('aria-checked')).toBe('true');
    expect(option(/^Theme: Light/)?.getAttribute('aria-checked')).toBe('false');
  });
});

describe('the menu of the application (S6)', () => {
  const flat = (entries: readonly MenuEntry[]): readonly MenuEntry[] =>
    entries.flatMap((entry) => (entry.kind === 'submenu' ? flat(entry.entries) : [entry]));
  const inMenu = (system: System) => appMenus(system).flatMap(({ entries }) => flat(entries));

  it.each(['mac', 'windows'] as const)('stands in the palette as a whole on %s', async (system) => {
    const { app } = await start({ system });
    const ids = commandEntries(app, null).map(({ id }) => id);
    const wanted = inMenu(system).flatMap((entry) => (entry.kind === 'action' ? [entry.id] : []));
    expect(ids.filter(isAppAction).toSorted()).toEqual(wanted.toSorted());
    // On a Mac, some entries only the system itself can carry out.
    const roles = inMenu(system).flatMap((entry) =>
      entry.kind === 'system' ? [`system:${entry.role}`] : [],
    );
    const missing = roles.filter((role) => !ids.includes(role));
    expect(missing.toSorted()).toEqual(
      system === 'mac'
        ? ['front', 'hide', 'hideOthers', 'minimize', 'services', 'unhide', 'zoom'].map(
            (role) => `system:${role}`,
          )
        : [],
    );
    // And nothing stands only here.
    const others = ids.filter((id) => !isAppAction(id));
    expect(others.every((id) => roles.includes(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reads and stands there as in the menu behind the button', async () => {
    const { app } = await start({ system: 'windows' });
    const box = screen.getByTestId('box');
    act(() => {
      session(app).select([withKey(app, 'EL-005')]);
    });
    for (const focus of [box, screen.getByRole('navigation'), null]) {
      const flatItems = (items: readonly MenuItem[], menu = ''): readonly string[] =>
        items.flatMap((item) => {
          if (item.kind === 'submenu') return flatItems(item.items, `${item.label}: `);
          if (item.kind !== 'action') return [];
          const { label, shortcut = '', disabled = false } = item;
          return [`${menu}${label} | ${shortcut} | ${disabled ? 'off' : 'on'}`];
        });
      const menu = appMenuItems(app, focus).flatMap((item) =>
        item.kind === 'submenu' ? flatItems(item.items) : [],
      );
      const list = commandEntries(app, focus).map(
        ({ label, shortcut = '', disabled = false }) =>
          `${label} | ${shortcut} | ${disabled ? 'off' : 'on'}`,
      );
      expect(list.toSorted()).toEqual(menu.toSorted());
    }
  });

  it.each(['mac', 'windows'] as const)('does the same from here on %s', async (system) => {
    const { app, shell } = await start({ system });
    const did: string[] = [];
    for (const id of Object.keys(appActions) as AppActionId[]) {
      act(() => {
        app.actions.register(id, { run: () => did.push(id) });
      });
    }
    const entries = commandEntries(app, screen.getByTestId('box'));
    for (const { run } of entries) run();
    const ran = shell.run.mock.calls.map(([task]) => `system:${String(task)}`);
    expect([...did, ...ran].toSorted()).toEqual(entries.map(({ id }) => id).toSorted());
  });
});

describe('the focus', () => {
  it('is judged from where it was, and goes back there', async () => {
    const { app, user, open } = await start();
    act(() => {
      session(app).select([withKey(app, 'EL-005')]);
      app.actions.register('object.rename', { run: vi.fn() });
    });
    const box = screen.getByTestId('box');
    act(() => {
      box.focus();
    });
    await open();
    expect(document.activeElement).toBe(input());
    expect(option(/^Rename/)?.getAttribute('aria-disabled')).toBe('false');
    await user.keyboard('{Escape}');
    await closed();
    expect(document.activeElement).toBe(box);

    act(() => {
      within(screen.getByRole('navigation')).getAllByRole('button')[0]?.focus();
    });
    await open();
    expect(option(/^Rename/)?.getAttribute('aria-disabled')).toBe('true');
  });

  it('comes from the view as well when the field in the top bar is clicked', async () => {
    const { app, user } = await start();
    act(() => {
      session(app).select([withKey(app, 'EL-005')]);
      app.actions.register('object.rename', { run: vi.fn() });
    });
    const box = screen.getByTestId('box');
    act(() => {
      box.focus();
    });
    const field = screen.getByRole('button', { name: /Search or run a command/ });
    await user.click(field);
    expect(option(/^Rename/)?.getAttribute('aria-disabled')).toBe('false');
    await user.keyboard('{Escape}');
    await closed();
    expect(document.activeElement).toBe(box);
    // Reached with the keys, the field has the focus itself and gets it back.
    act(() => {
      field.focus();
    });
    await user.keyboard('{Enter}');
    expect(option(/^Rename/)?.getAttribute('aria-disabled')).toBe('false');
    await user.keyboard('{Escape}');
    await closed();
    expect(document.activeElement).toBe(field);
  });

  it('goes to what is left if the element is gone', async () => {
    const { user, open } = await start();
    const box = screen.getByTestId('box');
    act(() => {
      box.focus();
    });
    await open();
    box.remove();
    await user.keyboard('{Escape}');
    await closed();
    expect(document.activeElement).toBe(screen.getByTestId('area'));
  });

  it('stays in the line for the input, whatever is pressed or clicked', async () => {
    const { user, open } = await start();
    await open();
    await user.keyboard('{Tab}');
    expect(document.activeElement).toBe(input());
    const heading = screen.getByText('Go to');
    await user.click(heading);
    expect(document.activeElement).toBe(input());
    // The same keys close it.
    await open();
    await closed();
  });
});

describe('the search', () => {
  it('names what is marked to screen readers, also after the list has changed', async () => {
    const { user, open } = await start();
    await open();
    const named = () =>
      document.getElementById(input().getAttribute('aria-activedescendant') ?? '');
    expect(named()).toBe(marked()[0]);
    await user.keyboard('batt');
    await waitFor(() => {
      expect(named()?.textContent).toContain('EL-005');
    });
    await user.keyboard('{ArrowDown}');
    expect(named()?.textContent).toContain('EL-016');
    await user.keyboard('xyz');
    await waitFor(() => {
      expect(screen.queryAllByRole('option')).toEqual([]);
    });
    expect(named()).toBeNull();
  });

  it.each([
    ['its key', 'el-005', 'EL-005'],
    ['its title', 'battery charger', 'EL-005'],
    ['its description', 'switches system', 'FN-005'],
  ])('finds an object by %s and opens it', async (_by, text, key) => {
    const { app, user, open } = await start();
    await open();
    await user.keyboard(text);
    await waitFor(() => {
      expect(marked()[0]?.textContent).toContain(key);
    });
    expect(palette()?.querySelector('.match')?.textContent.toLowerCase()).toBe(text);
    await user.keyboard('{Enter}');
    await closed();
    await waitFor(() => {
      expect(session(app).store.getState().selection).toEqual([withKey(app, key)]);
    });
    await waitFor(() => {
      expect(document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone')).toBe(
        'inspector',
      );
    });
    // The graph shows elements; for a function, its table opens first.
    expect(activePage(app)).toBe(key === 'EL-005' ? 'graph' : 'functions');
  });

  it('finds a note by its text', async () => {
    const { app, user, open } = await start();
    await open();
    await user.keyboard('part numbers instead');
    await waitFor(() => {
      expect(shown().map(({ title }) => title)).toEqual(['Notes']);
    });
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(activePage(app)).toBe('notes');
    });
  });

  it('groups by type in a fixed order, five at most, below the commands that fit', async () => {
    const { user, open } = await start();
    await open();
    await user.keyboard('re');
    await waitFor(() => {
      expect(shown().map(({ title }) => title)).toEqual([
        'Commands',
        'Elements',
        'Functions',
        'Interfaces',
        'Requirements',
        'Notes',
      ]);
    });
    for (const { entries } of shown()) expect(entries.length).toBeLessThanOrEqual(5);
    // What begins with the text comes first.
    expect(shown()[0]?.entries[0]).toBe('Requirements');
  });

  it('leaves out the objects of a hidden module', async () => {
    const { app, user, open } = await start();
    await act(() => session(app).execute('project.setModules', { hidden: ['requirements'] }));
    await open();
    await user.keyboard('batt');
    await waitFor(() => {
      expect(shown().map(({ title }) => title)).toEqual(['Elements', 'Functions', 'Interfaces']);
    });
  });

  it('does not mistake "Undo" for the step behind it', async () => {
    const { app, user, open } = await start();
    await act(() =>
      session(app).execute('object.update', { id: withKey(app, 'EL-005'), patch: { title: 'X' } }),
    );
    await open();
    await user.keyboard('rename');
    expect(shown()[0]?.entries).toEqual(['Rename']);
    await user.clear(input());
    await user.keyboard('undo{Enter}');
    await closed();
    await waitFor(() => {
      const object = session(app).store.getState().graph.object(withKey(app, 'EL-005'));
      expect(object && titleOf(object)).toBe('Battery charger');
    });
  });

  it('says so if nothing was found, and nothing happens then', async () => {
    const { user, open } = await start();
    await open();
    await user.keyboard('gyroscope');
    await screen.findByText(
      'No results for “gyroscope”. The search covers keys, titles, descriptions and notes.',
    );
    await user.keyboard('{Enter}');
    expect(palette()).not.toBeNull();
  });

  it('keeps the newer answer when an older one comes late', async () => {
    const { app, user, open } = await start();
    const call = app.client.call.bind(app.client);
    const late: (() => void)[] = [];
    vi.spyOn(app.client, 'call').mockImplementation(async (method, params) => {
      const answer = await call(method, params);
      const { text } = params as { readonly text?: string };
      if (text === 'dis') await new Promise<void>((resolve) => late.push(resolve));
      return answer;
    });
    await open();
    await user.keyboard('dis');
    await user.clear(input());
    await user.keyboard('batt');
    await waitFor(() => {
      expect(shown()[0]?.title).toBe('Elements');
    });
    const before = shown();
    await act(async () => {
      for (const resolve of late) resolve();
      await Promise.resolve();
    });
    expect(late.length).toBeGreaterThan(0);
    expect(shown()).toEqual(before);
  });

  it('opens what was typed, also if Enter comes before the answer', async () => {
    const { app, user, open } = await start();
    const call = app.client.call.bind(app.client);
    let go: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => (go = resolve));
    await open();
    await user.keyboard('batt');
    await waitFor(() => {
      expect(marked()[0]?.textContent).toContain('EL-005');
    });
    vi.spyOn(app.client, 'call').mockImplementation(async (method, params) => {
      await gate;
      return call(method, params);
    });
    await user.keyboard('ery (3{Enter}');
    expect(palette()).not.toBeNull();
    act(go);
    await closed();
    await waitFor(() => {
      const [id = ''] = session(app).store.getState().selection;
      const object = session(app).store.getState().graph.object(id);
      expect(object && keyOf(object)).toBe('EL-016');
    });
  });

  it('shows a hit in the graph with the main key, and does nothing for a note', async () => {
    const { app, user, open, pressMain } = await start();
    const show = vi.fn();
    act(() => {
      app.actions.register('object.show-in-graph', { run: show });
    });
    await open();
    await user.keyboard('part numbers instead');
    await waitFor(() => {
      expect(shown()[0]?.title).toBe('Notes');
    });
    await pressMain('Enter');
    expect(palette()).not.toBeNull();
    expect(show).not.toHaveBeenCalled();
  });
});
