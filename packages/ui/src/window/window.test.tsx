// @vitest-environment jsdom
// The whole window against the stand-in service. Sizes and places are tested
// at the showcase (apps/desktop/e2e), because jsdom has no layout.

import { keyOf, modelFindings, titleOf, type RuleDef } from '@platform/core/model';
import type { ModuleUi } from '@platform/extension-api/ui';
import type { CommandError, Method } from '@platform/protocol';
import {
  createChannelPair,
  createStandInService,
  loadBrokenProject,
  loadSampleProject,
  referenceContributions,
  textRefs,
  type StandInProject,
} from '@platform/testing';
import { frameTexts, messageTexts, type System } from '@platform/texts';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { mountApp } from '../mount-app.tsx';
import type { MenuState } from '../actions/index.ts';
import { Menu } from '../components/menu.tsx';
import { Popover } from '../components/popover.tsx';
import { MultiSelect } from '../components/select.tsx';
import { createApp, type App } from '../state/app.ts';
import type { Appearance, Shell } from '../state/shell.ts';
import { completeBrowser } from '../test-browser.ts';
import { AppWindow } from './app-window.tsx';
import { objectArea } from './reach.ts';
import type { Zone } from './zones.ts';

const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    navigation: [
      { id: 'n1', area: 'system', title: { key: 'page.system-graph' }, page: 'graph', order: 1 },
      { id: 'n2', area: 'system', title: { key: 'page.elements' }, page: 'elements', order: 2 },
    ],
    pages: [
      { id: 'graph', title: { key: 'page.system-graph' }, icon: 'view-graph', shows: ['element'] },
      {
        id: 'elements',
        title: { key: 'page.elements' },
        icon: 'view-table',
        shows: ['element'],
        tableOf: 'element',
      },
    ],
  },
  {
    id: 'requirements',
    navigation: [
      { id: 'n3', area: 'engineering', title: { key: 'page.requirements' }, page: 'requirements' },
    ],
    pages: [
      {
        id: 'requirements',
        title: { key: 'page.requirements' },
        icon: 'view-table',
        shows: ['requirement'],
        tableOf: 'requirement',
      },
    ],
  },
  {
    id: 'kernel',
    navigation: [{ id: 'n4', area: 'history', title: { key: 'page.notes' }, page: 'notes' }],
    pages: [
      { id: 'notes', title: { key: 'page.notes' }, icon: 'view-table', tableOf: 'note' },
      {
        id: 'broken',
        title: { key: 'page.structure' },
        icon: 'view-tree',
        content: () => {
          throw new Error('A mistake');
        },
      },
    ],
  },
];
const moduleModels = referenceContributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));
/** One finding for every element that is called like this. */
const suspicious: RuleDef = {
  id: 'test.suspicious',
  evaluate: (graph) =>
    graph
      .objects()
      .filter((object) => titleOf(object)?.startsWith('Suspicious'))
      .map(({ id }) => ({
        rule: 'test.suspicious',
        severity: 'warning',
        objects: [id],
        message: { key: 'finding.unplaced-element' },
      })),
};
const rules: readonly RuleDef[] = [{ id: 'kernel', evaluate: modelFindings }, suspicious];

function createShell() {
  let tellAppearance: ((appearance: Appearance) => void) | undefined;
  let pick: ((id: string) => void) | undefined;
  const shell = {
    setAppearance: vi.fn(),
    reportMenu: vi.fn<(state: MenuState) => void>(),
    run: vi.fn(),
    copyKey: vi.fn(),
    onAppearance: (listener) => {
      tellAppearance = listener;
    },
    onAction: (listener) => {
      pick = listener;
    },
  } satisfies Shell;
  return {
    shell,
    tellAppearance: (appearance: Appearance) => tellAppearance?.(appearance),
    /** As if the user had picked it in the menu of the system. */
    pick: (id: string) => pick?.(id),
  };
}

interface Options {
  readonly projects?: readonly StandInProject[];
  readonly system?: System;
  readonly isOpen?: boolean;
  /** Default: pages with nothing on them. */
  readonly uis?: readonly ModuleUi[];
}

let cut: (() => void) | undefined;

async function start(options: Options = {}) {
  const { projects = [{ files: loadSampleProject() }], system = 'mac', isOpen = true } = options;
  const { uis = moduleUis } = options;
  const onCrash = vi.fn();
  const service = createStandInService({ projects, rules, onCrash });
  const pair = createChannelPair();
  const { client, service: other } = pair;
  cut = () => {
    pair.close();
  };
  service.serve(other);
  const outside = createShell();
  const app = createApp({
    channel: client,
    shell: outside.shell,
    system,
    moduleUis: uis,
    moduleModels,
  });
  const user = userEvent.setup();
  render(<AppWindow app={app} />);
  await waitFor(() => {
    expect(document.querySelector('[data-state="ready"]')).toBeTruthy();
  });
  if (isOpen) await open(app);
  return { app, service, user, ...outside };
}

async function open(app: App) {
  await act(async () => {
    const list = await app.client.call('projects.list', null);
    const opened = await app.openProject((list.ok && list.result[0]?.id) || '');
    if (!opened.ok) throw new Error(opened.error.message.key);
  });
}

const session = (app: App) => {
  const { session: opened } = app.store.getState();
  if (!opened) throw new Error('No project is open');
  return opened;
};
const element = (app: App, place = 3) => {
  const found = session(app).store.getState().graph.objects('element')[place];
  if (!found) throw new Error('No such element');
  return found;
};
const rename = (app: App, title: string, place = 3) =>
  act(() =>
    session(app).execute('object.update', { id: element(app, place).id, patch: { title } }, []),
  );
const hide = (app: App, ...hidden: string[]) =>
  act(() => session(app).execute('project.setModules', { hidden }));
const button = (name: string | RegExp) => screen.getByRole<HTMLButtonElement>('button', { name });
const tabs = () => screen.queryAllByRole('tab').map(({ textContent }) => textContent);
const activeTab = () => screen.queryByRole('tab', { selected: true })?.textContent;
const navigation = () => screen.getByRole('navigation');
const rows = () =>
  within(navigation())
    .getAllByRole('button')
    .map(({ textContent }) => textContent);
const zoneOfFocus = () =>
  document.activeElement?.closest<HTMLElement>('[data-zone]')?.dataset['zone'];

beforeAll(completeBrowser);
/** jsdom has none. */
const editText = vi.fn(() => true);
beforeEach(() => {
  editText.mockClear();
  document.execCommand = editText;
});
afterEach(() => {
  cleanup();
  cut?.();
});

describe('without a project', () => {
  it('has the top bar with nothing but the field for commands, and one zone below it', async () => {
    await start({ isOpen: false });
    expect(button(/Search or run a command/).textContent).toContain('⌘K');
    expect(within(screen.getByRole('banner')).getAllByRole('button')).toHaveLength(1);
    expect(tabs()).toEqual(['Projects']);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('switches off everything in the menu that needs one', async () => {
    const { shell } = await start({ isOpen: false });
    const menu = shell.reportMenu.mock.lastCall?.[0];
    const on = Object.entries(menu ?? {}).filter(([, item]) => item.enabled);
    expect(on.map(([id]) => id).sort()).toEqual([
      'app.settings',
      'go.projects',
      'go.search',
      'help.save-diagnostics',
      'interface-size.100',
      'interface-size.110',
      'interface-size.125',
      'interface-size.150',
      'interface-size.90',
      'pane.next',
      'pane.previous',
      'project.new',
      'project.switch',
      'theme.dark',
      'theme.light',
      'theme.system',
      'window.full-screen',
    ]);
  });
});

describe('opening another project', () => {
  const list = async (app: App) => {
    const answer = await app.client.call('projects.list', null);
    return answer.ok ? answer.result : [];
  };
  const projects = [{ files: loadSampleProject() }, { files: loadBrokenProject('line-not-json') }];

  it('closes the one before', async () => {
    const { app } = await start({ projects });
    const [first, second] = await list(app);
    const before = session(app).sessionId;
    await act(() => app.openProject(second?.id ?? ''));
    expect(session(app).projectId).toBe(second?.id);
    const old = await app.client.call('session.snapshot', { sessionId: before });
    expect(old).toMatchObject({ ok: false, error: { code: 'not-found' } });
    expect(first?.id).not.toBe(second?.id);
  });

  it('leaves the one before alone if it does not work, and tells the caller why', async () => {
    const { app } = await start({ projects });
    const before = session(app);
    const opened = await act(() => app.openProject('unknown'));
    expect(opened).toMatchObject({
      ok: false,
      error: { message: { key: 'error.store.unknown-project' } },
    });
    expect(session(app)).toBe(before);
    await rename(app, 'Still here');
    expect(titleOf(element(app))).toBe('Still here');
  });
});

describe('Undo and Redo', () => {
  it('stand there without a step while there is none', async () => {
    const { shell } = await start();
    expect(button('Undo').disabled).toBe(true);
    expect(button('Redo').disabled).toBe(true);
    expect(shell.reportMenu.mock.lastCall?.[0]).toMatchObject({
      'edit.undo': { enabled: false },
      'edit.redo': { enabled: false },
    });
    expect(shell.reportMenu.mock.lastCall?.[0]['edit.undo']).not.toHaveProperty('detail');
  });

  it('name the step in the button and in the menu', async () => {
    const { app, shell } = await start();
    await rename(app, 'New name');
    expect(button('Undo: Rename element').disabled).toBe(false);
    expect(shell.reportMenu.mock.lastCall?.[0]['edit.undo']).toEqual({
      enabled: true,
      detail: 'Rename element',
    });
  });

  it.each([
    [
      'the buttons',
      'mac',
      (user) => user.click(button(/^Undo/)),
      (user) => user.click(button(/^Redo/)),
    ],
    [
      'the keyboard of a Mac',
      'mac',
      (user) => user.keyboard('{Meta>}z{/Meta}'),
      (user) => user.keyboard('{Meta>}{Shift>}Z{/Shift}{/Meta}'),
    ],
    [
      'Ctrl+Z and Ctrl+Y',
      'windows',
      (user) => user.keyboard('{Control>}z{/Control}'),
      (user) => user.keyboard('{Control>}y{/Control}'),
    ],
    [
      'Ctrl+Shift+Z',
      'windows',
      (user) => user.keyboard('{Control>}z{/Control}'),
      (user) => user.keyboard('{Control>}{Shift>}Z{/Shift}{/Control}'),
    ],
    [
      'the menu of the system',
      'mac',
      (_user, pick) => {
        act(() => {
          pick('edit.undo');
        });
        return Promise.resolve();
      },
      (_user, pick) => {
        act(() => {
          pick('edit.redo');
        });
        return Promise.resolve();
      },
    ],
  ] satisfies [string, System, Way, Way][])('work with %s', async (_name, system, undo, redo) => {
    const { app, user, pick } = await start({ system });
    const before = titleOf(element(app));
    await rename(app, 'New name');
    await undo(user, pick);
    await waitFor(() => {
      expect(titleOf(element(app))).toBe(before);
    });
    expect(await screen.findByText('Undid: Rename element')).toBeTruthy();
    expect(button('Undo').disabled).toBe(true);
    await redo(user, pick);
    await waitFor(() => {
      expect(titleOf(element(app))).toBe('New name');
    });
    expect(await screen.findByText('Redid: Rename element')).toBeTruthy();
    expect(button('Redo').disabled).toBe(true);
  });

  it('work from the menu behind the button on Windows', async () => {
    const { app, user } = await start({ system: 'windows' });
    const before = titleOf(element(app));
    await rename(app, 'New name');
    await user.keyboard('{F10}');
    expect(screen.getAllByRole('menuitem').map(({ textContent }) => textContent)).toEqual([
      'File',
      'Edit',
      'View',
      'Go',
      'Help',
    ]);
    await user.keyboard('{ArrowDown}{ArrowRight}');
    const undo = await screen.findByRole('menuitem', { name: /Undo: Rename element/ });
    expect(undo.textContent).toBe('Undo: Rename elementCtrl+Z');
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(titleOf(element(app))).toBe(before);
    });
  });

  it('mean the text while the user types in a field', async () => {
    const { app, user, pick } = await start();
    await rename(app, 'New name');
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    await user.keyboard('{Meta>}z{/Meta}');
    expect(editText).toHaveBeenCalledExactlyOnceWith('undo');
    act(() => {
      pick('edit.undo');
    });
    expect(editText).toHaveBeenCalledTimes(2);
    expect(titleOf(element(app))).toBe('New name');
    field.remove();
  });

  it('say why if they are refused', async () => {
    const { app, service, user } = await start();
    await rename(app, 'New name');
    service.failNext('session.undo', {
      code: 'conflict',
      message: { key: 'error.conflict.field-changed', params: { field: 'title' } },
    });
    await user.click(button(/^Undo/));
    expect(
      await screen.findByText('Can’t undo: the title was changed in the meantime.'),
    ).toBeTruthy();
    expect(button('Undo: Rename element').disabled).toBe(false);
  });

  it('leave the selection alone if what is selected was changed as well', async () => {
    const { app, user } = await start();
    // The ends of an interface: the step touches both, and the element would be selected first.
    const [link] = session(app).store.getState().graph.links('connects');
    if (!link) throw new Error('No end');
    await act(async () => {
      await session(app).execute('link.update', { id: link.id, patch: { props: { port: 'P1' } } });
    });
    act(() => {
      app.openPage('requirements');
      session(app).select([link.source]);
    });
    await user.click(button(/^Undo/));
    await screen.findByText('Undid: Edit link');
    expect(session(app).store.getState().selection).toEqual([link.source]);
  });

  it('select what they have changed if the active view does not show it', async () => {
    const { app, user } = await start();
    await rename(app, 'New name');
    act(() => {
      app.openPage('requirements');
    });
    await user.click(button(/^Undo/));
    await waitFor(() => {
      expect(session(app).store.getState().selection).toEqual([element(app).id]);
    });
    expect(activeTab()).toBe('Requirements');
    // The graph shows it, so nothing has to be selected there.
    act(() => {
      session(app).select([]);
      app.openPage('graph');
    });
    await user.click(button(/^Redo/));
    await screen.findByText('Redid: Rename element');
    expect(session(app).store.getState().selection).toEqual([]);
  });
});

type Way = (user: ReturnType<typeof userEvent.setup>, pick: (id: string) => void) => Promise<void>;

describe('navigation and tabs', () => {
  it('show the areas, and the views of the active one', async () => {
    const { user } = await start();
    expect(rows()).toEqual([
      'Projects',
      'System',
      'System graph',
      'Elements',
      'Engineering',
      'History',
      'Settings',
    ]);
    expect(activeTab()).toBe('System graph');
    await user.click(within(navigation()).getByRole('button', { name: 'Engineering' }));
    expect(rows()).toEqual([
      'Projects',
      'System',
      'Engineering',
      'Requirements',
      'History',
      'Settings',
    ]);
    expect(activeTab()).toBe('Requirements');
    expect(within(navigation()).getByRole('button', { current: 'page' }).textContent).toBe(
      'Requirements',
    );
  });

  it('open a view once, however often it is asked for', async () => {
    const { app, user } = await start();
    await user.click(within(navigation()).getByRole('button', { name: 'Elements' }));
    await user.click(within(navigation()).getByRole('button', { name: 'System graph' }));
    await user.click(within(navigation()).getByRole('button', { name: 'Elements' }));
    expect(tabs()).toEqual(['System graph', 'Elements']);
    expect(activeTab()).toBe('Elements');
    // An area opens the view that was used last.
    act(() => {
      app.openArea('history');
      app.openArea('system');
    });
    expect(activeTab()).toBe('Elements');
  });

  it.each([
    ['{Meta>}1{/Meta}', 'Projects'],
    ['{Meta>}3{/Meta}', 'Requirements'],
    ['{Meta>}4{/Meta}', 'Notes'],
  ])('open an area with %s', async (keys, title) => {
    const { user } = await start();
    await user.keyboard(keys);
    expect(activeTab()).toBe(title);
  });

  it('move with the arrows and are one stop each', async () => {
    const { user } = await start();
    within(navigation()).getByRole('button', { name: 'System graph' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Elements');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(document.activeElement?.textContent).toBe('Projects');
    expect(
      within(navigation())
        .getAllByRole('button')
        .filter(({ tabIndex }) => tabIndex === 0),
    ).toHaveLength(1);
    await user.keyboard('{End}{Enter}');
    expect(activeTab()).toBe('Settings');
  });

  it('switch and close with the keyboard, and the focus goes into the view', async () => {
    const { app, user } = await start();
    act(() => {
      app.openPage('elements');
      app.openPage('notes');
    });
    await user.keyboard('{Control>}{Tab}{/Control}');
    expect(activeTab()).toBe('System graph');
    expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'System graph' }));
    await user.keyboard('{Control>}{Shift>}{Tab}{/Shift}{/Control}');
    expect(activeTab()).toBe('Notes');
    await user.keyboard('{Meta>}w{/Meta}');
    expect(tabs()).toEqual(['System graph', 'Elements']);
    expect(activeTab()).toBe('Elements');
    screen.getByRole('tab', { name: 'Elements' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'System graph' }));
    expect(activeTab()).toBe('Elements');
    await user.keyboard('{Enter}');
    expect(activeTab()).toBe('System graph');
  });

  it('close with their cross, down to none at all', async () => {
    const { user } = await start();
    await user.click(button('Close tab: System graph'));
    expect(tabs()).toEqual([]);
    expect(screen.queryByRole('tabpanel')).toBeNull();
  });

  it('come back when the project is opened again', async () => {
    const { app } = await start();
    act(() => {
      app.openPage('notes');
      session(app).frame.toggle('review');
      session(app).frame.toggle('inspector');
    });
    await act(() => app.closeProject());
    expect(screen.queryByRole('navigation')).toBeNull();
    await open(app);
    expect(tabs()).toEqual(['System graph', 'Notes']);
    expect(activeTab()).toBe('Notes');
    expect(button('Show inspector')).toBeTruthy();
    expect(button('Hide the list')).toBeTruthy();
  });
});

describe('a hidden module', () => {
  it('takes its area, its tabs and its shortcut along, and brings them back', async () => {
    const { app, shell } = await start();
    act(() => {
      app.openPage('requirements');
    });
    await hide(app, 'requirements');
    expect(rows()).toEqual([
      'Projects',
      'System',
      'System graph',
      'Elements',
      'History',
      'Settings',
    ]);
    expect(tabs()).toEqual(['System graph']);
    expect(activeTab()).toBe('System graph');
    expect(shell.reportMenu.mock.lastCall?.[0]['go.engineering']).toEqual({ enabled: false });
    await hide(app);
    expect(tabs()).toEqual(['System graph', 'Requirements']);
    expect(activeTab()).toBe('Requirements');
    expect(shell.reportMenu.mock.lastCall?.[0]['go.engineering']).toEqual({ enabled: true });
  });

  it('leaves no hidden object selected', async () => {
    const { app } = await start();
    const { graph } = session(app).store.getState();
    const [requirement] = graph.objects('requirement');
    const kept = element(app).id;
    act(() => {
      session(app).select([requirement?.id ?? '', kept]);
    });
    await hide(app, 'requirements');
    expect(session(app).store.getState().selection).toEqual([kept]);
  });
});

describe('a selected link (docs/design.md, 11.7)', () => {
  const startWithLinks = async () => {
    const { app } = await start();
    const { graph } = session(app).store.getState();
    const [link] = graph.links('connects');
    const [toRequirement] = graph.links('satisfies');
    if (!link || !toRequirement) throw new Error('No such link');
    act(() => {
      session(app).select([link.id, toRequirement.id]);
    });
    const selection = () => session(app).store.getState().selection;
    return { app, link, toRequirement, selection };
  };

  it('stays selected while the model changes', async () => {
    const { app, link, toRequirement, selection } = await startWithLinks();
    await rename(app, 'Another name');
    expect(selection()).toEqual([link.id, toRequirement.id]);
  });

  it('is not selected any more once it is deleted', async () => {
    const { app, link, toRequirement, selection } = await startWithLinks();
    await act(() => session(app).execute('link.delete', { ids: [link.id] }));
    expect(session(app).store.getState().graph.link(link.id)).toBeUndefined();
    expect(selection()).toEqual([toRequirement.id]);
  });

  it('is not selected any more once one of its ends is hidden', async () => {
    const { app, link, selection } = await startWithLinks();
    await hide(app, 'requirements');
    expect(selection()).toEqual([link.id]);
  });
});

describe('panels', () => {
  it.each([
    ['navigation', '{Meta>}b{/Meta}', 'Hide navigation', 'Show navigation'],
    ['inspector', '{Meta>}{Shift>}B{/Shift}{/Meta}', 'Hide inspector', 'Show inspector'],
  ] as const)(
    '%s closes with its button and its shortcut',
    async (panel, keys, hideName, showName) => {
      const { app, user, shell } = await start();
      expect(button(hideName).getAttribute('aria-pressed')).toBe('true');
      await user.click(button(hideName));
      expect(session(app).frame.getState()[panel]).toBe(false);
      expect(button(showName).getAttribute('aria-pressed')).toBe('false');
      expect(shell.reportMenu.mock.lastCall?.[0][`view.${panel}`]).toEqual({
        enabled: true,
        checked: false,
      });
      await user.keyboard(keys);
      expect(session(app).frame.getState()[panel]).toBe(true);
    },
  );

  it('the closed navigation has only icons, with the area of the view marked', async () => {
    const { user } = await start();
    await user.click(button('Hide navigation'));
    expect(
      within(navigation())
        .getAllByRole('button')
        .map((one) => one.getAttribute('aria-label')),
    ).toEqual(['Projects', 'System', 'Engineering', 'History', 'Settings']);
    expect(
      within(navigation()).getByRole('button', { current: 'page' }).getAttribute('aria-label'),
    ).toBe('System');
  });

  it('the inspector says that nothing is selected', async () => {
    const { app } = await start();
    const inspector = screen.getByRole('complementary', { name: 'Inspector' });
    expect(within(inspector).getByText('Select an object to see its properties.')).toBeTruthy();
    act(() => {
      session(app).select([element(app).id]);
    });
    expect(within(inspector).queryByText('Nothing selected')).toBeNull();
  });
});

describe('the menu bar of a Mac, which gets some keys before the page', () => {
  const report = ({ reportMenu }: ReturnType<typeof createShell>['shell']) =>
    reportMenu.mock.lastCall?.[0];

  it('has what the panel with the focus means: there all that is selected (AP2, K2)', async () => {
    const { app, shell, pick } = await start();
    const [all, shown] = [vi.fn(), vi.fn()];
    act(() => {
      app.actions.register('object.link-to', { run: all });
      // As the graph does it, if it shows nothing of what is selected.
      app.actions.register('object.link-to', { run: shown, enabled: false, isPartial: true });
      session(app).frame.setState({ review: true });
    });
    const focus = (zone: Zone) => {
      act(() => {
        app.zones.focus(zone);
      });
      expect(zoneOfFocus()).toBe(zone);
    };
    for (const [zone, enabled] of [
      ['workspace', false],
      ['inspector', true],
      ['workspace', false],
      ['review', true],
    ] as const) {
      focus(zone);
      await waitFor(() => {
        expect(report(shell)?.['object.link-to'], zone).toEqual({ enabled });
      });
      all.mockClear();
      // It carries out what it shows.
      act(() => {
        pick('object.link-to');
      });
      expect(all, zone).toHaveBeenCalledTimes(enabled ? 1 : 0);
    }
    expect(shown).not.toHaveBeenCalled();
  });

  it('leaves the keys of a text field alone while the user types in one', async () => {
    const { app, shell, pick } = await start();
    const run = vi.fn();
    act(() => {
      app.actions.register('object.delete', { run });
      app.actions.register('graph.zoom-to-fit', { run });
    });
    const view = document.body.appendChild(document.createElement('div'));
    for (const [name, value] of Object.entries(objectArea('object.delete', 'graph.zoom-to-fit'))) {
      view.setAttribute(name, String(value));
    }
    act(() => {
      view.focus();
    });
    await waitFor(() => {
      expect(report(shell)?.['object.delete']?.enabled).toBe(true);
    });
    const field = view.appendChild(document.createElement('input'));
    field.focus();
    // Also if the menu has not followed the focus yet.
    act(() => {
      pick('object.delete');
      pick('graph.zoom-to-fit');
    });
    expect(run).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(report(shell)).toMatchObject({
        'object.delete': { enabled: false },
        'graph.zoom-to-fit': { enabled: false },
        // These are for the window, wherever the focus is.
        'pane.next': { enabled: true },
        'view.review': { enabled: true, checked: false },
      });
    });
    view.focus();
    await waitFor(() => {
      expect(report(shell)?.['object.delete']?.enabled).toBe(true);
    });
    view.remove();
  });

  it('does not reach behind a dialog', async () => {
    const { app, shell, pick } = await start();
    act(() => {
      app.messages.unexpected();
    });
    await screen.findByRole('dialog');
    await waitFor(() => {
      expect(Object.values(report(shell) ?? {}).some(({ enabled }) => enabled)).toBe(false);
    });
    act(() => {
      pick('view.review');
    });
    expect(session(app).frame.getState().review).toBe(false);
    act(() => {
      app.messages.closeUnexpected();
    });
    await waitFor(() => {
      expect(report(shell)?.['view.review']?.enabled).toBe(true);
    });
  });
});

describe('keys without a main key', () => {
  const run = vi.fn();
  const options = ['A', 'B'].map((value) => ({ value, label: `Value ${value}` }));
  /** What later packages build into a view with objects. */
  function View({ taken = [] }: { readonly taken?: readonly string[] }) {
    const [values, setValues] = useState<readonly string[]>(['A', 'B']);
    const left = ['object.delete', 'object.rename', 'graph.zoom-to-fit'];
    const area = objectArea(...left.filter((id) => !taken.includes(id)));
    return (
      <>
        <div aria-label="View" role="region" {...area}>
          <div role="group" aria-label="Object" tabIndex={0} />
          <input aria-label="Title" />
          <div role="listbox" aria-label="Unknown" tabIndex={0} />
          <MultiSelect label="Several" options={options} values={values} onChange={setValues} />
          <Menu items={[{ kind: 'action', label: 'Entry', run: vi.fn() }]}>
            <button type="button">Menu here</button>
          </Menu>
          <Popover trigger={<button type="button">Popover here</button>} label="Surface">
            <button type="button">Inside</button>
          </Popover>
        </div>
        <div aria-label="Elsewhere" role="group" tabIndex={0} />
      </>
    );
  }
  type User = Awaited<ReturnType<typeof start>>['user'];
  const focus = (role: string, name: string) => () => {
    screen.getByRole(role, { name }).focus();
  };
  const places: Readonly<Record<string, (user: User) => unknown>> = {
    'a select with several values': focus('combobox', 'Several'),
    'an open list': async (user) => {
      focus('combobox', 'Several')();
      await user.keyboard('{ArrowDown}');
      await screen.findByRole('listbox', { name: 'Several' });
    },
    'an open menu': async (user) => {
      focus('button', 'Menu here')();
      await user.keyboard('{Enter}');
      await screen.findByRole('menuitem', { name: 'Entry' });
    },
    'an open popover': async (user) => {
      focus('button', 'Popover here')();
      await user.keyboard('{Enter}');
      await screen.findByRole('button', { name: 'Inside' });
    },
    'a field': focus('textbox', 'Title'),
    'a control that has told nobody about its keys': focus('listbox', 'Unknown'),
    'something outside of the view': focus('group', 'Elsewhere'),
    'a button of the window': focus('button', 'Elements'),
  };
  const actions = ['object.delete', 'object.rename', 'graph.zoom-to-fit'] as const;
  const register = (app: App) => {
    run.mockClear();
    act(() => {
      session(app).select([element(app).id]);
      for (const id of actions) app.actions.register(id, { run });
    });
  };
  const stands = ({ shell }: Awaited<ReturnType<typeof start>>) => {
    const state = shell.reportMenu.mock.lastCall?.[0];
    return actions.map((id) => state?.[id]?.enabled);
  };
  /** The entries of the menu behind the button on Windows. */
  const inMenu = async (user: User) => {
    await user.keyboard('{F10}');
    const isOn = async (menu: string, name: RegExp) => {
      screen.getByRole('menuitem', { name: menu }).focus();
      await user.keyboard('{ArrowRight}');
      const entry = await screen.findByRole('menuitem', { name });
      const isEntryOn = entry.getAttribute('aria-disabled') !== 'true';
      await user.keyboard('{ArrowLeft}');
      return isEntryOn;
    };
    const found = [
      await isOn('Edit', /^Delete/),
      await isOn('Edit', /^Rename/),
      await isOn('View', /^Zoom to fit/),
    ];
    await user.keyboard('{Escape}');
    return found;
  };

  it.each(Object.keys(places))('stay with %s, on every way', async (name) => {
    for (const system of ['mac', 'windows'] as const) {
      const started = await start({ system });
      const { app, user, pick } = started;
      render(<View />);
      register(app);
      await act(async () => {
        await places[name]?.(user);
      });
      await waitFor(() => {
        expect(stands(started)).toEqual([false, false, false]);
      });
      act(() => {
        for (const id of actions) pick(id);
      });
      await user.keyboard(system === 'mac' ? '{Backspace}' : '{Delete}');
      await user.keyboard('{F2}{Shift>}[Digit1]{/Shift}');
      if (system === 'windows' && !name.startsWith('an open')) {
        expect(await inMenu(user)).toEqual([false, false, false]);
      }
      expect(run).not.toHaveBeenCalled();
      cleanup();
      cut?.();
    }
  });

  it('take the last value out of a select, not the object out of the project', async () => {
    const { app, user } = await start();
    render(<View />);
    register(app);
    act(focus('combobox', 'Several'));
    await user.keyboard('{Backspace}');
    expect(screen.queryByText('Value B')).toBeNull();
    expect(screen.getByText('Value A')).toBeTruthy();
    expect(run).not.toHaveBeenCalled();
  });

  it.each(['Object', 'View'])('mean the object while the focus is on: %s', async (name) => {
    const started = await start({ system: 'windows' });
    const { app, user, pick } = started;
    render(<View />);
    register(app);
    act(focus(name === 'View' ? 'region' : 'group', name));
    await waitFor(() => {
      expect(stands(started)).toEqual([true, true, true]);
    });
    await user.keyboard('{Delete}{F2}{Shift>}[Digit1]{/Shift}');
    expect(run).toHaveBeenCalledTimes(3);
    act(() => {
      pick('object.delete');
    });
    expect(run).toHaveBeenCalledTimes(4);
    expect(await inMenu(user)).toEqual([true, true, true]);
  });

  it('mean the object as soon as its view is opened, without a click into it', async () => {
    const uis = moduleUis.map((ui) => ({
      ...ui,
      pages: ui.pages?.map((page) =>
        page.id === 'elements' ? { ...page, content: () => <View /> } : page,
      ),
    }));
    const started = await start({ system: 'windows', uis: uis as readonly ModuleUi[] });
    const { app, user } = started;
    register(app);
    await user.click(button('Elements'));
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'View' }));
    await waitFor(() => {
      expect(stands(started)).toEqual([true, true, true]);
    });
    await user.keyboard('{Delete}{F2}{Shift>}[Digit1]{/Shift}');
    expect(run).toHaveBeenCalledTimes(3);
    // A view without objects gets the focus as a whole, as before.
    await user.click(button('Engineering'));
    expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Requirements' }));
  });

  it.each(['group', 'row', 'rowheader', 'gridcell', 'treeitem'])(
    'stay with a text field that is an object as well: %s',
    async (role) => {
      const started = await start({ system: 'windows' });
      const { app, user } = started;
      render(
        <div {...objectArea(...actions)}>
          <input role={role} aria-label="Cell" defaultValue="ab" />
        </div>,
      );
      register(app);
      const field = screen.getByLabelText<HTMLInputElement>('Cell');
      act(() => {
        field.focus();
        field.setSelectionRange(0, 0);
      });
      await waitFor(() => {
        expect(stands(started)).toEqual([false, false, false]);
      });
      await user.keyboard('{Delete}{F2}');
      expect(field.value).toBe('b');
      expect(run).not.toHaveBeenCalled();
    },
  );

  it('stay with a view that needs one of them itself, such as F2 in a table', async () => {
    const started = await start({ system: 'windows' });
    const { app, user } = started;
    render(<View taken={['object.rename']} />);
    register(app);
    act(focus('group', 'Object'));
    await waitFor(() => {
      expect(stands(started)).toEqual([true, false, true]);
    });
    await user.keyboard('{F2}');
    expect(run).not.toHaveBeenCalled();
    await user.keyboard('{Delete}');
    expect(run).toHaveBeenCalledOnce();
  });
});

describe('F6 (docs/design.md, 14.2)', () => {
  it('goes through the zones in their order and leaves out closed ones', async () => {
    const { app, user } = await start();
    act(() => {
      session(app).frame.toggle('review');
    });
    const seen: (string | undefined)[] = [];
    for (let count = 0; count < 6; count++) {
      await user.keyboard('{F6}');
      seen.push(zoneOfFocus());
    }
    expect(seen).toEqual(['top-bar', 'navigation', 'workspace', 'inspector', 'review', 'top-bar']);
    act(() => {
      session(app).frame.toggle('review');
      session(app).frame.toggle('inspector');
    });
    await waitFor(() => {
      expect(screen.queryByRole('complementary')).toBeNull();
    });
    await user.keyboard('{Shift>}{F6}{/Shift}');
    expect(zoneOfFocus()).toBe('workspace');
  });

  it('comes back to where the focus was in a zone', async () => {
    const { user } = await start();
    const row = within(navigation()).getByRole('button', { name: 'Elements' });
    row.focus();
    await user.keyboard('{F6}');
    expect(zoneOfFocus()).toBe('workspace');
    await user.keyboard('{Shift>}{F6}{/Shift}');
    expect(document.activeElement).toBe(row);
  });

  it('Escape leads from the inspector back into the view', async () => {
    const { user } = await start();
    screen.getByRole('complementary').focus();
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'));
  });
});

describe('review (docs/design.md, 12)', () => {
  const review = () => screen.getByRole('region', { name: 'Review' });
  const list = () => within(review()).queryAllByRole('listitem');

  it('is closed at first and says that there is nothing', async () => {
    await start();
    expect(review().textContent).toBe('ReviewNothing to review');
    expect(list()).toEqual([]);
  });

  it('counts by level and follows the project', async () => {
    const { app, user } = await start({
      projects: [{ files: loadBrokenProject('line-not-json') }],
    });
    await rename(app, 'Suspicious part', 0);
    await waitFor(() => {
      expect(review().textContent).toBe('Review1 problem1 warning');
    });
    await user.click(button('Show the list'));
    const [problem, warning] = list();
    expect(problem?.textContent).toMatch(
      /^Problem\w+\.jsonlLine \d+ of \w+\.jsonl could not be read\. .*Show in Finder$/,
    );
    const key = keyOf(element(app, 0)) ?? '';
    expect(warning?.textContent).toBe(
      `Warning${key}Suspicious partNot placed in the structure yet.Show`,
    );
    await user.click(button(/^Undo/));
    await waitFor(() => {
      expect(list()).toHaveLength(1);
    });
  });

  it('shows the object of a finding, also with the keyboard', async () => {
    const { app, user } = await start();
    await rename(app, 'Suspicious one', 2);
    await rename(app, 'Suspicious two', 5);
    act(() => {
      app.openPage('notes');
    });
    await user.keyboard('{Meta>}j{/Meta}');
    await waitFor(() => {
      expect(list()).toHaveLength(2);
    });
    list()[0]?.focus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(session(app).store.getState().selection).toEqual([element(app, 5).id]);
    // The notes cannot show an element, its table can.
    expect(activeTab()).toBe('Elements');
    expect(list()[1]?.className).toContain('finding--selected');
    await user.click(within(list()[0] as HTMLElement).getByRole('button', { name: 'Show' }));
    expect(session(app).store.getState().selection).toEqual([element(app, 2).id]);
  });

  it('tells the view on the screen when "Show" means it, and not for a mere selection', async () => {
    const { app } = await start();
    const shown = vi.fn();
    const stop = app.onShow(shown);
    const { id } = element(app);
    act(() => {
      app.openPage('elements');
      session(app).select([id]);
    });
    expect(shown).not.toHaveBeenCalled();
    act(() => {
      app.show([id]);
    });
    expect(shown.mock.calls).toEqual([[[id]]]);
    expect(session(app).store.getState().selection).toEqual([id]);
    // Another view opens: it shows what is selected by itself.
    act(() => {
      app.openPage('notes');
      app.show([id]);
    });
    expect(shown).toHaveBeenCalledOnce();
    stop();
    act(() => {
      app.show([id]);
    });
    expect(shown).toHaveBeenCalledOnce();
  });

  it('shows an object even if the view that is told about it fails, and reports that', async () => {
    const { app } = await start();
    const broken = new Error('A view fails');
    const shown = vi.fn();
    app.onShow(() => {
      throw broken;
    });
    app.onShow(shown);
    act(() => {
      app.openPage('elements');
    });
    const { id } = element(app);
    const thrown: unknown[] = [];
    // Thrown again where nobody catches it, so that the window hears of it.
    const later = vi.spyOn(globalThis, 'queueMicrotask').mockImplementation((task) => {
      try {
        task();
      } catch (cause) {
        thrown.push(cause);
      }
    });
    act(() => {
      app.show([id]);
    });
    later.mockRestore();
    expect(thrown).toEqual([broken]);
    expect(shown).toHaveBeenCalledOnce();
    expect(session(app).store.getState().selection).toEqual([id]);
  });

  it('asks the service to show a damaged file', async () => {
    const files = loadBrokenProject('line-not-json');
    const { service, user, app } = await start({ projects: [{ files }], system: 'windows' });
    await user.click(button('Show the list'));
    await user.click(
      await within(review()).findByRole('button', { name: 'Show in File Explorer' }),
    );
    await waitFor(() => {
      expect(service.revealed).toHaveLength(1);
    });
    expect(service.revealed[0]).toMatchObject({ projectId: session(app).projectId });
    expect(service.revealed[0]?.file).toMatch(/\.jsonl$/);
  });

  it('offers the backup for a replaced root element, also with the keyboard', async () => {
    const { app, user } = await start({
      projects: [{ files: loadBrokenProject('root-line-damaged') }],
    });
    await user.click(button('Show the list'));
    const row = list().find(({ textContent }) => textContent.includes('A replacement is in use.'));
    if (!row) throw new Error('No such finding');
    // While the action is off, Enter shows the object.
    const offer = within(row).getByRole<HTMLButtonElement>('button', { name: 'Restore backup' });
    expect(offer.disabled).toBe(false);
    let turnOn: () => void = () => undefined;
    act(() => {
      const off = { run: () => undefined, enabled: false };
      turnOn = app.actions.register('project.restore-backup', off);
    });
    expect(offer.disabled).toBe(true);
    row.focus();
    await user.keyboard('{Enter}');
    expect(session(app).store.getState().selection).toHaveLength(1);
    const run = vi.fn();
    act(() => {
      turnOn();
      app.actions.register('project.restore-backup', { run });
      session(app).select([]);
    });
    row.focus();
    await user.keyboard('{Enter}');
    expect(run).toHaveBeenCalledOnce();
    // A click on the row still shows the object.
    await user.click(row);
    expect(run).toHaveBeenCalledOnce();
    expect(session(app).store.getState().selection).toHaveLength(1);
  });

  it('names an object of a hidden module only as hidden', async () => {
    const { app, user } = await start();
    const [requirement] = session(app).store.getState().graph.objects('requirement');
    await act(() =>
      session(app).execute('object.update', {
        id: requirement?.id ?? '',
        patch: { title: 'Suspicious' },
      }),
    );
    await act(() => session(app).execute('project.setModules', { hidden: ['requirements'] }));
    await user.click(button('Show the list'));
    await waitFor(() => {
      expect(list()).toHaveLength(1);
    });
    expect(list()[0]?.textContent).toBe('Warning1 hiddenNot placed in the structure yet.');
  });
});

describe('errors (docs/design.md, 15.1 and 15.3)', () => {
  it('a refused command becomes a toast with the name of the object', async () => {
    const { app } = await start();
    const { root } = session(app).store.getState().graph.project;
    const outcome = await act(() => session(app).execute('object.delete', { ids: [root] }));
    expect(outcome.ok).toBe(false);
    expect(await screen.findByText('The root element can’t be deleted.')).toBeTruthy();
  });

  it.each([
    ['', 'A title is required.'],
    [7, 'The value of “Title” does not fit.'],
  ])(
    'a reason that belongs to a field comes back to it, and nowhere else: %j',
    async (title, text) => {
      const { app } = await start();
      const input = { id: element(app).id, patch: { title } };
      const outcome = await act(() => session(app).execute('object.update', input, ['title']));
      expect(outcome).toMatchObject({ ok: false, atFields: { title: text } });
      expect(app.messages.store.getState().toasts).toEqual([]);
    },
  );

  it('the banner about a failed write stays until the next one that works', async () => {
    const { app, service, user } = await start();
    const { sessionId } = session(app);
    const error: CommandError = { code: 'internal', message: { key: 'error.store.disk-failed' } };
    act(() => {
      service.send('session.saveFailed', { sessionId, error });
    });
    const text = 'The project file could not be written. Your changes are kept in memory.';
    await screen.findByText(text);
    expect(button('Save diagnostics file').disabled).toBe(false);
    const run = vi.fn();
    act(() => {
      app.actions.register('session.save', { run });
    });
    await user.click(button('Try again'));
    expect(run).toHaveBeenCalledOnce();
    act(() => {
      service.send('session.saved', { sessionId, rev: 1 });
    });
    await waitFor(() => {
      expect(screen.queryByText(text)).toBeNull();
    });
  });

  it('a change from outside is told until the user closes the banner', async () => {
    const { app, service, user } = await start();
    const { sessionId } = session(app);
    const answer = await app.client.call('session.snapshot', { sessionId });
    if (!answer.ok) throw new Error();
    const snapshot = { ...answer.result, rev: 5 };
    act(() => {
      service.send('session.reloaded', { sessionId, reason: 'outside', snapshot });
    });
    await screen.findByText(/^This project was changed outside .+\. The newer state is loaded\.$/);
    await user.click(button('Dismiss'));
    expect(screen.queryByText(/changed outside/)).toBeNull();
    const label = { key: 'command.element.move' };
    act(() => {
      service.send('session.reloaded', {
        sessionId,
        reason: 'outside',
        snapshot,
        skipped: [{ label }],
      });
    });
    await screen.findByText('1 of your last 1 changes could not be applied to the newer state.');
    await user.click(button('Show details'));
    expect(within(screen.getByRole('dialog')).getByRole('listitem').textContent).toBe(
      'Move element',
    );
  });

  it('the dialog opens for what nobody expected, and offers the diagnostics file', async () => {
    const { app, service, user } = await start();
    service.failNext('session.execute', { code: 'internal', message: { key: 'error.internal' } });
    await rename(app, 'x');
    const dialog = await screen.findByRole('dialog', { name: 'Something went wrong' });
    const saveDiagnostics = vi.fn();
    act(() => {
      app.store.setState({ saveDiagnostics });
    });
    await user.click(within(dialog).getByRole('checkbox', { name: 'Include the project content' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save diagnostics file' }));
    expect(saveDiagnostics).toHaveBeenCalledExactlyOnceWith({ includeProject: true });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('a view that fails opens the dialog and leaves the rest of the window alone', async () => {
    const { app } = await start();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    act(() => {
      app.openPage('broken');
    });
    expect(await screen.findByRole('dialog', { name: 'Something went wrong' })).toBeTruthy();
    act(() => {
      app.messages.closeUnexpected();
      app.openPage('notes');
    });
    expect(activeTab()).toBe('Notes');
    expect(tabs()).toEqual(['System graph', 'Structure', 'Notes']);
    expect(rows()).toContain('History');
    log.mockRestore();
  });

  it('no shortcut reaches what lies behind a dialog', async () => {
    const { app, user } = await start();
    await rename(app, 'New name');
    act(() => {
      app.messages.unexpected();
    });
    await screen.findByRole('dialog');
    await user.keyboard('{Meta>}z{/Meta}');
    expect(titleOf(element(app))).toBe('New name');
  });

  it('a service that is gone is told by a banner that stays', async () => {
    await start();
    act(() => {
      cut?.();
    });
    expect(await screen.findByText(/^The background service has stopped\./)).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('a daily backup that failed is told, and the project opens all the same', async () => {
    const problem = { code: 'disk-failed', message: { key: 'error.store.disk-failed' } };
    await start({ projects: [{ files: loadSampleProject(), backupProblem: problem }] });
    expect(
      await screen.findByText(/^Can’t make the daily backup: the project files could not be/),
    ).toBeTruthy();
    expect(navigation()).toBeTruthy();
  });

  it('a listener that fails opens the dialog and brings the copy up to date', async () => {
    const { app } = await start();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const call = vi.spyOn(app.client, 'call');
    const stop = app.client.on('session.changed', () => {
      throw new Error('A mistake');
    });
    await rename(app, 'x');
    stop();
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(call.mock.calls.map(([method]) => method)).toContain('session.snapshot');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('no key is ever shown, whichever error comes from whichever call', async () => {
    const { app, service } = await start();
    const keys = [
      ...textRefs.filter(({ key }) => key.startsWith('error.')),
      { key: 'error.unheard-of' },
    ];
    const calls: readonly (readonly [Method, () => Promise<unknown>])[] = [
      ['session.execute', () => session(app).execute('x', {})],
      ['session.undo', () => session(app).undo()],
      ['session.redo', () => session(app).redo()],
      ['session.findings', () => session(app).refresh()],
      ['local.set', () => session(app).local.set('a', 1)],
      ['projects.close', () => app.closeProject()],
    ];
    for (const message of keys) {
      for (const [method, call] of calls) {
        service.failNext(method, { code: 'constraint', message });
        await act(async () => {
          await call();
        });
        const shown = document.body.textContent;
        expect(shown).not.toMatch(/\b(error|finding|command)\.[a-z]/);
        act(() => {
          app.messages.closeUnexpected();
          for (const { id } of app.messages.store.getState().toasts) app.messages.closeToast(id);
        });
      }
    }
    expect(keys.length).toBeGreaterThan(50);
    expect(Object.keys(messageTexts).length).toBeGreaterThan(keys.length);
  }, 60_000);
});

describe('appearance', () => {
  it('goes to the main process and shows its check mark in the menu', async () => {
    const { app, shell, tellAppearance, pick } = await start();
    act(() => {
      tellAppearance({ theme: 'dark', interfaceSize: 110 });
    });
    await waitFor(() => {
      expect(shell.reportMenu.mock.lastCall?.[0]).toMatchObject({
        'theme.dark': { enabled: true, checked: true },
        'theme.system': { enabled: true, checked: false },
        'interface-size.110': { enabled: true, checked: true },
      });
    });
    expect(shell.setAppearance).not.toHaveBeenCalled();
    act(() => {
      pick('theme.light');
    });
    expect(shell.setAppearance).toHaveBeenCalledExactlyOnceWith({
      theme: 'light',
      interfaceSize: 110,
    });
    act(() => {
      app.actions.run('interface-size.90');
    });
    expect(shell.setAppearance).toHaveBeenLastCalledWith({ theme: 'light', interfaceSize: 90 });
  });

  it('full screen is up to the system', async () => {
    const { shell, user } = await start({ system: 'windows' });
    await user.keyboard('{F11}');
    expect(shell.run).toHaveBeenCalledExactlyOnceWith('fullScreen');
  });
});

it('the menu at the name of the project has its three entries', async () => {
  const { app, user } = await start();
  // With the keyboard: without a layout, every click seems to hit the edge of a panel.
  button('Tangara').focus();
  await user.keyboard('{Enter}');
  const entries = screen.getAllByRole('menuitem');
  expect(entries.map(({ textContent }) => textContent)).toEqual([
    'Project settings',
    'Switch project⌘O',
    'Close project',
  ]);
  expect(entries.some((entry) => entry.getAttribute('aria-disabled') === 'true')).toBe(false);
  await user.keyboard('{Escape}');
  await rename(app, 'x');
  expect(frameTexts.menu).toBe('Menu');
});

it('opens the dialog for an error that nobody has caught, but not for a note of the browser', async () => {
  const { client, service } = createChannelPair();
  cut = undefined;
  createStandInService().serve(service);
  const root = document.body.appendChild(document.createElement('div'));
  const { shell } = createShell();
  const app = await act(() =>
    Promise.resolve(
      mountApp({ root, channel: client, shell, system: 'mac', moduleUis, moduleModels }),
    ),
  );
  const isTold = () => app.messages.store.getState().hasUnexpectedError;
  act(() => {
    window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed' }));
  });
  expect(isTold()).toBe(false);
  act(() => {
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('A mistake') }));
  });
  expect(isTold()).toBe(true);
  root.remove();
});

it('knows a wrong protocol version from the start', async () => {
  const { client, service } = createChannelPair();
  cut = undefined;
  service.onMessage((message) => {
    const { id } = message as { id: number };
    const info = {
      appVersion: '1',
      formatVersion: 1,
      protocolVersion: 99,
      os: { platform: 'x', version: '1', arch: 'x' },
    };
    service.send({ v: 1, kind: 'response', id, ok: true, result: info });
  });
  const app = createApp({
    channel: client,
    shell: createShell().shell,
    system: 'mac',
    moduleUis,
    moduleModels,
  });
  render(<AppWindow app={app} />);
  expect(await screen.findByRole('dialog', { name: 'Something went wrong' })).toBeTruthy();
});
