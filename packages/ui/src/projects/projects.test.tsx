// @vitest-environment jsdom
// The projects in the window, against the stand-in service: the list, its
// dialogs, the settings, and the way out of a project. Pictures, sizes and real
// keys: apps/desktop/e2e/projects.test.ts; the real service: projects-service.test.ts.

import { titleOf, type ProjectFiles } from '@platform/core/model';
import type { ModuleUi } from '@platform/extension-api/ui';
import type { CommandError } from '@platform/protocol';
import {
  createChannelPair,
  createFixedClock,
  createStandInService,
  loadBrokenProject,
  loadSampleProject,
  referenceContributions,
  type StandInProject,
  type StandInService,
} from '@platform/testing';
import { appName, type System } from '@platform/texts';
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { momentText } from '../fields/value-text.ts';
import { createApp, type App } from '../state/app.ts';
import { ObjectTable } from '../table/object-table.tsx';
import { completeBrowser } from '../test-browser.ts';
import { AppWindow } from '../window/app-window.tsx';

const page = (id: string, type: string) => ({
  id,
  title: { key: `page.${id}` },
  icon: 'view-table',
  shows: [type],
  tableOf: type,
  content: () => <ObjectTable type={type} />,
});
const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    navigation: [
      { id: 'n1', area: 'system', title: { key: 'page.elements' }, page: 'elements', order: 1 },
    ],
    pages: [page('elements', 'element')],
    tables: [
      {
        id: 't1',
        title: { key: 'page.elements' },
        type: 'element',
        columns: ['key', 'title', 'props.quantity', 'props.disciplines'],
      },
    ],
  },
  {
    id: 'requirements',
    navigation: [
      { id: 'n2', area: 'engineering', title: { key: 'page.requirements' }, page: 'requirements' },
    ],
    pages: [page('requirements', 'requirement')],
    tables: [
      {
        id: 't2',
        title: { key: 'page.requirements' },
        type: 'requirement',
        columns: ['key', 'title'],
      },
    ],
  },
];
const moduleModels = referenceContributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

/** The sample project under another name, as another project. */
function another(title: string, end: string, more: Omit<StandInProject, 'files'> = {}) {
  const files = loadSampleProject();
  const text = files['project.json'] ?? '';
  const { id } = JSON.parse(text) as { readonly id: string };
  const project = text
    .replace(id, id.slice(0, id.length - end.length) + end)
    .replace('"title": "Tangara"', `"title": "${title}"`);
  return { files: { ...files, 'project.json': project }, ...more };
}
const idOf = (files: ProjectFiles) =>
  (JSON.parse(files['project.json'] ?? '') as { readonly id: string }).id;
const backup = (time: string, reason: 'daily' | 'migration' | 'restore', files: ProjectFiles) => ({
  id: `${time}-${reason}`,
  time,
  reason,
  files,
});

const tangara: StandInProject = {
  files: loadSampleProject(),
  lastOpened: '2026-12-21T14:05:00Z',
  backups: [
    backup('2026-12-21T09:12:00Z', 'daily', another('Tangara of Monday', '').files),
    backup('2026-12-18T16:30:00Z', 'migration', loadSampleProject()),
  ],
};
const cyberdeck = another('Cyberdeck', 'ZZ1', { lastOpened: '2026-12-22T20:31:00Z' });
const neverOpened = another('Brand new', 'ZZ2');
const weather: StandInProject = {
  files: loadBrokenProject('project-not-json'),
  folder: 'weather-station-000000',
  lastOpened: '2026-11-30T18:02:00Z',
  backups: [backup('2026-11-29T18:02:00Z', 'daily', loadBrokenProject('unknown-field'))],
};
const newer: StandInProject = { files: loadBrokenProject('newer-format'), folder: 'newer' };

let ends: (() => void)[] = [];
interface Options {
  readonly projects?: readonly StandInProject[];
  /** The service of a window before, which goes on. */
  readonly goesOn?: StandInService;
  readonly system?: System;
  /** Opens the project with this name. */
  readonly open?: string;
}

async function start({ projects = [tangara], system = 'mac', open, goesOn }: Options = {}) {
  const service = goesOn ?? createStandInService({ projects });
  const pair = createChannelPair();
  ends.push(() => {
    pair.close();
  });
  service.serve(pair.service);
  let ask: (target: 'application' | 'window') => void = () => undefined;
  const endAnswers: boolean[] = [];
  const windowAnswers: boolean[] = [];
  const shell = {
    setAppearance: vi.fn(),
    reportMenu: vi.fn(),
    run: vi.fn(),
    copyKey: vi.fn(),
    onAppearance: vi.fn(),
    onAction: vi.fn(),
    end: {
      onAsked: (listener: typeof ask) => {
        ask = listener;
      },
      answer: (target: 'application' | 'window', isReady: boolean) =>
        (target === 'window' ? windowAnswers : endAnswers).push(isReady),
    },
  };
  const app = createApp({ channel: pair.client, shell, system, moduleUis, moduleModels });
  const calls = vi.spyOn(app.client, 'call');
  render(<AppWindow app={app} />);
  await waitFor(() => {
    expect(document.querySelector('[data-state="ready"]')).toBeTruthy();
  });
  const user = userEvent.setup();
  if (open !== undefined) {
    await act(async () => {
      const list = await app.client.call('projects.list', null);
      const found = list.ok ? list.result.find(({ name }) => name === open) : undefined;
      const opened = await app.openProject(found?.id ?? '');
      if (!opened.ok) throw new Error(opened.error.message.key);
    });
  }
  return {
    app,
    service,
    user,
    shell,
    calls: (method: string) =>
      calls.mock.calls.filter(([name]) => name === method).map(([, params]) => params),
    /** As if the main process had asked. */
    askEnd: () => {
      act(() => {
        ask('application');
      });
    },
    /** The same for the red button of a Mac, which closes only the window. */
    askWindow: () => {
      act(() => {
        ask('window');
      });
    },
    windowAnswers,
    endAnswers,
  };
}

// Several agents and their tests can share a computer; no limit here says anything.
vi.setConfig({ testTimeout: 60_000 });
configure({ asyncUtilTimeout: 15_000 });

beforeAll(() => {
  completeBrowser();
  // Without a layout, no row of a large table would be in sight, and each click
  // would hit the edges between the panels.
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(2000);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return this.hasAttribute('data-separator') ? new DOMRect(-100, -100, 1, 1) : new DOMRect();
  });
});
afterEach(() => {
  cleanup();
  for (const end of ends) end();
  ends = [];
});

const list = () => screen.findByRole('grid', { name: 'Projects' });
const rowOf = async (name: string) => {
  const row = within(await list())
    .getAllByRole('row')
    .find(({ textContent }) => textContent.includes(name));
  if (!row) throw new Error(`No row "${name}"`);
  return row;
};
const names = async () =>
  within(await list())
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('.project-name')?.textContent);
const button = (name: string | RegExp, inside: HTMLElement = document.body) =>
  within(inside).getByRole<HTMLButtonElement>('button', { name });
const dialog = (name: string) => screen.findByRole('dialog', { name });
const noDialog = () =>
  waitFor(() => {
    expect(screen.queryByRole('dialog')).toBeNull();
  });
const session = (app: App) => app.store.getState().session;
const projectName = (app: App) => {
  const project = session(app)?.store.getState().graph.project;
  return project && titleOf(project);
};
const isOpen = (app: App, name: string) =>
  waitFor(() => {
    expect(projectName(app)).toBe(name);
  });
const fromMenu = async (user: UserEvent, row: HTMLElement, entry: string) => {
  await user.click(button('More actions', row));
  await user.click(await screen.findByRole('menuitem', { name: entry }));
};
const run = (app: App, action: string) => {
  act(() => {
    app.actions.run(action);
  });
};
const refusal = (key: string, code: CommandError['code'] = 'internal'): CommandError => ({
  code,
  message: { key },
});
const unsaved = refusal('error.conflict.unsaved-changes', 'conflict');

describe('the list of projects (docs/design.md, 7.7)', () => {
  it('has the project that was opened last on top, and one never opened at the end', async () => {
    await start({ projects: [neverOpened, weather, tangara, cyberdeck] });
    expect(await names()).toEqual(['Cyberdeck', 'Tangara', 'weather-station-000000', 'Brand new']);
    const row = await rowOf('Tangara');
    const cells = within(row).getAllByRole('gridcell');
    expect(cells.slice(0, 3).map(({ textContent }) => textContent)).toEqual([
      'Tangara',
      momentText('2026-12-21T14:05:00Z'),
      '70',
    ]);
    const heads = within(await list()).getAllByRole('columnheader');
    expect(heads.map(({ textContent }) => textContent)).toEqual([
      'Name',
      'Last opened',
      'Objects',
      '',
    ]);
  });

  it('without any project offers to create one', async () => {
    const { user } = await start({ projects: [] });
    expect(await screen.findByText('No projects yet')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
    await user.click(button('Create project'));
    await dialog('Create project');
  });

  it('says in its row why a project does not open, and offers a backup', async () => {
    const { user, app } = await start({ projects: [tangara, weather] });
    const row = await rowOf('weather-station');
    expect(row.textContent).toContain('Can’t openThe project file is not valid JSON.');
    expect(within(row).queryByRole('button', { name: 'Open' })).toBeNull();
    await user.click(button('Restore backup', row));
    const question = await dialog('Restore a backup');
    await user.click(button('Restore backup', question));
    await noDialog();
    const [day] = momentText('2026-11-29T18:02:00Z').split(' ');
    expect(await screen.findByText(`Backup from ${String(day)} restored.`)).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByText('Can’t open')).toBeNull();
    });
    await user.dblClick(await rowOf('Broken sample'));
    await isOpen(app, 'Broken sample');
  });

  it('says so as well if only the try has shown it; another window needs no backup', async () => {
    const { user, service, app } = await start();
    service.failNext('projects.open', refusal('error.store.project-in-use', 'conflict'));
    await user.click(button('Open', await rowOf('Tangara')));
    await screen.findByText(`This project is already open in another window of ${appName}.`);
    const row = await rowOf('Tangara');
    expect(within(row).queryByRole('button', { name: 'Restore backup' })).toBeNull();
    // The next try can work.
    await user.dblClick(row);
    await isOpen(app, 'Tangara');
  });

  it.each([
    ['error.store.linked-folder', /^A folder of the project is only a link to another folder\./],
    ['error.store.linked-file', /^A file of the project is only a link to another file\./],
  ])('offers no backup where a link keeps the project shut: %s', async (key, reason) => {
    const { user, service } = await start();
    expect(tangara.backups).not.toEqual([]);
    service.failNext('projects.open', refusal(key));
    await user.click(button('Open', await rowOf('Tangara')));
    await screen.findByText(reason);
    const row = await rowOf('Tangara');
    expect(row.textContent).toContain('Can’t open');
    expect(within(row).queryByRole('button', { name: 'Restore backup' })).toBeNull();
    await user.click(button('More actions', row));
    const entry = await screen.findByRole('menuitem', { name: 'Restore backup' });
    expect(entry.getAttribute('aria-disabled')).toBe('true');
  });

  it('tells in a dialog that a project needs a newer version', async () => {
    const { user, app } = await start({ projects: [newer] });
    await user.dblClick(await rowOf('Broken sample'));
    const notice = await dialog('This project needs a newer version');
    expect(notice.textContent).toContain(
      `“Broken sample” was saved with a newer version of ${appName}. Update ${appName} to open it. Nothing was changed.`,
    );
    const [foot] = within(notice).getAllByRole('button', { name: 'Close' }).slice(-1);
    await user.click(foot as HTMLElement);
    await noDialog();
    expect(session(app)).toBeUndefined();
  });

  it('opens what nobody expected as a dialog, not in the row', async () => {
    const { user, service } = await start();
    service.failNext('projects.open', refusal('error.internal'));
    await user.click(button('Open', await rowOf('Tangara')));
    await dialog('Something went wrong');
  });

  it.each([
    ['mac', 'Show in Finder'],
    ['windows', 'Show in File Explorer'],
  ] as const)('on %s shows the files with "%s"', async (system, entry) => {
    const { user, service } = await start({ system });
    await fromMenu(user, await rowOf('Tangara'), entry);
    await waitFor(() => {
      expect(service.revealed).toEqual([{ projectId: idOf(tangara.files) }]);
    });
  });

  it('has the same actions in the context menu, with "Open" on top', async () => {
    const { user } = await start();
    await user.pointer({ keys: '[MouseRight]', target: await rowOf('Tangara') });
    const entries = await screen.findAllByRole('menuitem');
    expect(entries.map(({ textContent }) => textContent)).toEqual([
      'Open',
      'Show in Finder',
      'Restore backup',
      'Remove project',
    ]);
  });

  it('has no backup to offer for a project without one', async () => {
    const { user } = await start({ projects: [cyberdeck] });
    await user.click(button('More actions', await rowOf('Cyberdeck')));
    const entry = await screen.findByRole('menuitem', { name: 'Restore backup' });
    expect(entry.getAttribute('aria-disabled')).toBe('true');
  });

  it('works with the keyboard alone', async () => {
    const { app, user } = await start({ projects: [tangara, cyberdeck] });
    (await list()).focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await isOpen(app, 'Tangara');
    // The keys go on in the view, not nowhere.
    expect(document.activeElement).not.toBe(document.body);
    await user.keyboard('{Meta>}o{/Meta}');
    expect((await list()).getAttribute('aria-readonly')).toBe('true');
  });
});

describe('without a project', () => {
  const tabs = () => screen.getAllByRole('tab').map(({ textContent }) => textContent);

  it('the settings are a second tab, and only they can be closed', async () => {
    const { user, app } = await start();
    await list();
    expect(tabs()).toEqual(['Projects']);
    expect(app.actions.state('tab.close').enabled).toBe(false);
    await user.keyboard('{Meta>},{/Meta}');
    expect(tabs()).toEqual(['Projects', 'Settings']);
    expect(screen.getByRole('tabpanel', { name: 'Settings' })).toBe(document.activeElement);
    await user.keyboard('{Control>}{Tab}{/Control}');
    expect(screen.getByRole('tabpanel', { name: 'Projects' })).toBeTruthy();
    await user.keyboard('{Meta>},{/Meta}{Meta>}w{/Meta}');
    expect(tabs()).toEqual(['Projects']);
    expect(await list()).toBeTruthy();
  });
});

describe('creating a project (15.3)', () => {
  it('opens it, with the first view, the phases and without the module left out', async () => {
    const { user, app, calls } = await start({ projects: [] });
    run(app, 'project.new');
    const form = await dialog('Create project');
    expect(button('Create project', form).disabled).toBe(true);
    const always = within(form).getByRole<HTMLButtonElement>('checkbox', { name: 'Architecture' });
    expect([always.disabled, always.getAttribute('aria-checked')]).toEqual([true, 'true']);
    const name = within(form).getByRole('textbox', { name: 'Name' });
    expect(document.activeElement).toBe(name);
    await user.type(name, ' Cyberdeck ');
    await user.type(
      within(form).getByRole('textbox', { name: 'Description' }),
      'A small{enter}one',
    );
    await user.click(within(form).getByRole('checkbox', { name: 'Requirements' }));
    await user.click(button('Create project', form));
    await isOpen(app, 'Cyberdeck');
    await noDialog();
    expect(calls('projects.create')).toMatchObject([
      {
        title: 'Cyberdeck',
        description: 'A small\none',
        modules: { hidden: ['requirements'] },
        viewTitle: 'Overview',
      },
    ]);
    // With their names, and in their order (docs/design.md, 17.4).
    const [{ phases }] = calls('projects.create') as [{ phases: { id: string; title: string }[] }];
    expect(phases.map(({ id, title }) => [id, title])).toEqual([
      ['ideation', 'Ideation'],
      ['concept', 'Concept'],
      ['preliminary-design', 'Preliminary Design'],
      ['detailed-design', 'Detailed Design'],
      ['implementation', 'Implementation'],
      ['integration', 'Integration'],
      ['verification-validation', 'Verification & Validation'],
      ['release', 'Release'],
      ['maintenance', 'Maintenance'],
    ]);
    const { graph, visible } = session(app)?.store.getState() ?? {};
    expect(graph?.project.phases).toEqual(phases);
    expect(graph?.objects('view').map(titleOf)).toEqual(['Overview']);
    expect(visible?.isModuleVisible('requirements')).toBe(false);
  });

  it('says at the name why it does not fit, and keeps what was typed', async () => {
    const { user, app } = await start({ projects: [] });
    run(app, 'project.new');
    const form = await dialog('Create project');
    const name = within(form).getByRole<HTMLInputElement>('textbox', { name: 'Name' });
    await user.click(name);
    await user.paste('x'.repeat(201));
    await user.keyboard('{Meta>}{Enter}{/Meta}');
    expect((await within(form).findByRole('alert')).textContent).toMatch(/“Name”|characters/);
    expect(name.value).toHaveLength(201);
    await user.type(name, '{Backspace}');
    expect(within(form).queryByRole('alert')).toBeNull();
    await user.click(button('Create project', form));
    await isOpen(app, 'x'.repeat(200));
  });

  it('leaves nothing behind if it is cancelled', async () => {
    const { user, app, calls } = await start();
    await list();
    await user.click(button('Create project'));
    await user.type(within(await dialog('Create project')).getByLabelText('Name'), 'Gone');
    await user.keyboard('{Escape}');
    await noDialog();
    expect(calls('projects.create')).toEqual([]);
    expect(document.activeElement).toBe(button('Create project'));
    run(app, 'project.new');
    const name = within(await dialog('Create project')).getByLabelText<HTMLInputElement>('Name');
    expect(name.value).toBe('');
  });
});

describe('a backup (15.3)', () => {
  it('is chosen by its time, with its reason and the number of its objects', async () => {
    const { user } = await start();
    await fromMenu(user, await rowOf('Tangara'), 'Restore backup');
    const question = await dialog('Restore a backup');
    expect(question.textContent).toContain('The current state is saved as a new backup first.');
    const [first, second] = within(question).getAllByRole('radio');
    expect(first?.getAttribute('aria-checked')).toBe('true');
    expect(question.textContent).toContain(
      `${momentText('2026-12-21T09:12:00Z')}Daily backup, 70 objects`,
    );
    expect(question.textContent).toContain('Before the update to format version 2, 70 objects');
    await user.click(second as HTMLElement);
    await user.click(button('Restore backup', question));
    await noDialog();
    expect(await names()).toEqual(['Tangara']);
  });

  it('of an open project is refused in the list', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    run(app, 'project.switch');
    await fromMenu(user, await rowOf('Tangara'), 'Restore backup');
    await user.click(button('Restore backup', await dialog('Restore a backup')));
    await screen.findByText('Can’t restore the backup: the project is open.');
    expect(projectName(app)).toBe('Tangara');
  });

  it('is offered for a damaged root element: the project is closed and opened again', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    run(app, 'project.restore-backup');
    const question = await dialog('Restore a backup');
    const older = within(question).getByRole('radio', {
      name: new RegExp(momentText('2026-12-21T09:12:00Z')),
    });
    await user.click(older);
    await user.click(button('Restore backup', question));
    await isOpen(app, 'Tangara of Monday');
    await noDialog();
  });
});

describe('removing a project (15.3)', () => {
  it.each([
    ['Remove from the list only', undefined],
    ['Move the project files to the trash', true],
  ])('with the choice "%s"', async (choice, deleteFiles) => {
    const { user, calls } = await start({ projects: [tangara, cyberdeck] });
    await fromMenu(user, await rowOf('Tangara'), 'Remove project');
    const question = await dialog('Remove “Tangara” from the list?');
    await user.click(within(question).getByRole('radio', { name: new RegExp(`^${choice}`) }));
    await user.click(button('Remove project', question));
    await waitFor(async () => {
      expect(await names()).toEqual(['Cyberdeck']);
    });
    expect(calls('projects.remove')).toEqual([
      { projectId: idOf(tangara.files), ...(deleteFiles && { deleteFiles }) },
    ]);
  });

  it('is refused while it is open, and if the system does not take the files', async () => {
    const { user, app, service } = await start({ open: 'Tangara', system: 'windows' });
    run(app, 'project.switch');
    await fromMenu(user, await rowOf('Tangara'), 'Remove project');
    const question = await dialog('Remove “Tangara” from the list?');
    expect(question.textContent).toContain('You can get them back from the Recycle Bin');
    await user.click(button('Remove project', question));
    await screen.findByText('Can’t remove “Tangara”: the project is open.');
    await noDialog();
    service.failNext('projects.remove', refusal('error.internal.trash-failed'));
    await fromMenu(user, await rowOf('Tangara'), 'Remove project');
    await user.click(button('Remove project', await dialog('Remove “Tangara” from the list?')));
    await screen.findByText(
      'Can’t move the project files to the Recycle Bin. Nothing was changed.',
    );
    expect(await names()).toEqual(['Tangara']);
  });
});

describe('the diagnostics file (15.3)', () => {
  it('has the content of the project only if the box is ticked', async () => {
    const { user, app, calls } = await start({ open: 'Tangara' });
    run(app, 'help.save-diagnostics');
    await user.click(button('Save diagnostics file', await dialog('Save diagnostics file')));
    await screen.findByText('Diagnostics file saved.');
    run(app, 'help.save-diagnostics');
    const form = await dialog('Save diagnostics file');
    await user.click(within(form).getByRole('checkbox', { name: 'Include the project content' }));
    await user.click(button('Save diagnostics file', form));
    await waitFor(() => {
      expect(calls('app.saveDiagnostics')).toEqual([
        {},
        { sessionId: session(app)?.sessionId, includeProject: true },
      ]);
    });
  });

  it('can be saved without a project, and says if that fails', async () => {
    const { user, app, service } = await start();
    service.failNext('app.saveDiagnostics', refusal('error.internal.diagnostics-failed'));
    run(app, 'help.save-diagnostics');
    const form = await dialog('Save diagnostics file');
    expect(within(form).queryByRole('checkbox')).toBeNull();
    await user.click(button('Save diagnostics file', form));
    await screen.findByText(/^Can’t save the diagnostics file: /);
  });

  it('is saved from the dialog about an unexpected error as well', async () => {
    const { user, app, calls } = await start({ open: 'Tangara' });
    act(() => {
      app.messages.unexpected();
    });
    const notice = await dialog('Something went wrong');
    await user.click(button('Save diagnostics file', notice));
    await waitFor(() => {
      expect(calls('app.saveDiagnostics')).toEqual([{}]);
    });
  });
});

describe('the settings (7.6)', () => {
  it('change name and description at once, and the name everywhere', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    run(app, 'project.settings');
    const name = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.type(name, 'Player{Enter}');
    await isOpen(app, 'Player');
    expect(button('Player')).toBeTruthy();
    expect(button('Undo: Rename project').disabled).toBe(false);
    const description = screen.getByRole('textbox', { name: 'Description' });
    await user.clear(description);
    await user.tab();
    await waitFor(() => {
      expect(session(app)?.store.getState().graph.project).not.toHaveProperty('description');
    });
    await user.click(button('Undo: Edit project'));
    await waitFor(() => {
      expect(
        screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Description' }).value,
      ).toMatch(/^Portable/);
    });
  });

  it('say at the name why it is refused', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    run(app, 'project.settings');
    const name = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.keyboard('{Enter}');
    expect((await screen.findByRole('alert')).textContent).toBe('A name is required.');
    expect(projectName(app)).toBe('Tangara');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keep what was typed when the tab goes away (8.3)', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    run(app, 'project.settings');
    await user.type(await screen.findByRole('textbox', { name: 'Name' }), ' 2');
    await user.keyboard('{Meta>}w{/Meta}');
    await isOpen(app, 'Tangara 2');
  });

  it('hide a module and bring everything back (point 7)', async () => {
    const { user, app } = await start({ open: 'Tangara' });
    const visible = () =>
      session(app)?.store.getState().visible.graph.objects('requirement').length;
    const before = visible();
    run(app, 'project.settings');
    const always = await screen.findByRole<HTMLButtonElement>('switch', { name: 'Architecture' });
    expect([always.disabled, always.getAttribute('aria-checked')]).toEqual([true, 'true']);
    expect(screen.getAllByText('always on')).toHaveLength(2);
    const other = screen.getByRole<HTMLButtonElement>('switch', { name: 'Resources' });
    expect([other.disabled, other.getAttribute('aria-checked')]).toEqual([true, 'true']);
    const areas = () => within(screen.getByRole('navigation')).queryByText('Engineering');
    expect(areas()).toBeTruthy();
    await user.click(screen.getByRole('switch', { name: 'Requirements' }));
    await waitFor(() => {
      expect(areas()).toBeNull();
    });
    expect(visible()).toBe(0);
    await user.click(screen.getByRole('switch', { name: 'Requirements' }));
    await waitFor(() => {
      expect(visible()).toBe(before);
    });
    expect(areas()).toBeTruthy();
  });

  it('of the application go to the main process like the entries of the menu', async () => {
    const { user, app, shell } = await start();
    run(app, 'app.settings');
    await user.click(screen.getByRole('combobox', { name: 'Theme' }));
    await user.click(await screen.findByRole('option', { name: 'Dark' }));
    expect(shell.setAppearance).toHaveBeenLastCalledWith({ theme: 'dark', interfaceSize: 100 });
    await user.click(screen.getByRole('combobox', { name: 'Interface size' }));
    await user.click(await screen.findByRole('option', { name: '125 %' }));
    expect(shell.setAppearance).toHaveBeenLastCalledWith({ theme: 'dark', interfaceSize: 125 });
  });
});

describe('writing fails (15.3)', () => {
  const failed = 'The project file could not be written. Your changes are kept in memory.';
  const opened = async () => {
    const all = await start({ open: 'Tangara' });
    const { service, app } = all;
    const sessionId = session(app)?.sessionId ?? '';
    const fail = (key: string) => {
      act(() => {
        service.send('session.saveFailed', { sessionId, error: refusal(key) });
      });
    };
    return { ...all, sessionId, fail };
  };

  it('"Try again" has it written at once; if that fails, it says why', async () => {
    const { user, service, fail, calls } = await opened();
    fail('error.store.disk-failed');
    await screen.findByText(failed);
    service.failNext('session.save', refusal('error.store.disk-failed'));
    await user.click(button('Try again'));
    await screen.findByText(/^Can’t save the project: the project files could not be read or/);
    expect(screen.getByText(failed)).toBeTruthy();
    await user.click(button('Try again'));
    await waitFor(() => {
      expect(screen.queryByText(failed)).toBeNull();
    });
    expect(calls('session.save')).toHaveLength(2);
  });

  it('the banner stays the same element, however often it comes', async () => {
    const { fail, app, service, sessionId } = await opened();
    fail('error.store.disk-failed');
    const banner = (await screen.findByText(failed)).closest('.banner');
    const changes: MutationRecord[] = [];
    const watch = new MutationObserver((records) => changes.push(...records));
    watch.observe(document.querySelector('.workspace') as Element, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
    for (let count = 0; count < 5; count++) fail('error.store.disk-failed');
    await act(async () => {
      await app.client.call('app.info', null);
    });
    expect(changes).toEqual([]);
    // Loading the files anew does not say that they can be written.
    const snapshot = await app.client.call('session.snapshot', { sessionId });
    if (!snapshot.ok) throw new Error();
    const reloaded = { ...snapshot.result, rev: 1 };
    act(() => {
      service.send('session.reloaded', { sessionId, reason: 'outside', snapshot: reloaded });
    });
    await screen.findByText(/This project was changed outside/);
    watch.disconnect();
    expect(screen.getByText(failed).closest('.banner')).toBe(banner);
  });

  it('says what is wrong with the files if they could not be loaded again', async () => {
    const { fail } = await opened();
    fail('error.open-project.unreadable-file');
    await screen.findByText('The file undefined is not valid JSON.');
    expect(screen.queryByText(failed)).toBeNull();
    fail('error.store.disk-failed');
    await screen.findByText(failed);
  });
});

describe('the project is loaded anew', () => {
  const reload = async (reason: 'outside' | 'damaged-lines') => {
    const all = await start({ open: 'Tangara' });
    const { app, service, calls } = all;
    const sessionId = session(app)?.sessionId ?? '';
    const answer = await app.client.call('session.snapshot', { sessionId });
    if (!answer.ok) throw new Error();
    const snapshot = { ...answer.result, rev: 1 };
    const before = calls('session.findings').length;
    act(() => {
      service.send('session.reloaded', { sessionId, reason, snapshot });
    });
    return { ...all, before };
  };
  const outside = `This project was changed outside ${appName}. The newer state is loaded.`;
  const back =
    'A damaged line is valid again and part of the project. Earlier steps can’t be undone.';

  it.each([
    ['outside', outside, back],
    ['damaged-lines', back, outside],
  ] as const)(
    'because of "%s", and says so; the findings are fetched',
    async (reason, says, not) => {
      const { user, calls, before } = await reload(reason);
      await screen.findByText(says);
      expect(screen.queryByText(not)).toBeNull();
      await waitFor(() => {
        expect(calls('session.findings').length).toBeGreaterThan(before);
      });
      await user.click(button('Dismiss'));
      expect(screen.queryByText(says)).toBeNull();
    },
  );
});

describe('a window that is opened again (a Mac)', () => {
  /** Another window at the same service, after the one before has gone. */
  const again = async (service: StandInService) => {
    cleanup();
    return start({ goesOn: service });
  };

  it('shows the project that the service still has open, with its tabs', async () => {
    const first = await start({ projects: [tangara, cyberdeck], open: 'Tangara' });
    run(first.app, 'project.settings');
    const { sessionId } = session(first.app) ?? {};
    const { app } = await again(first.service);
    await isOpen(app, 'Tangara');
    // The same session, not a second one.
    expect(session(app)?.sessionId).toBe(sessionId);
    expect(screen.getAllByRole('tab').map(({ textContent }) => textContent)).toEqual([
      'Elements',
      'Project settings',
    ]);
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Project settings');
  });

  it('shows the one opened last if there are several, and leaves the others open', async () => {
    const clock = createFixedClock();
    const service = createStandInService({ projects: [tangara, cyberdeck], clock });
    const first = await start({ goesOn: service });
    for (const { files } of [cyberdeck, tangara]) {
      clock.set(files === tangara.files ? '2026-12-22T08:00:00Z' : '2026-12-21T08:00:00Z');
      await first.app.client.call('projects.open', { projectId: idOf(files) });
    }
    const { app, calls } = await again(service);
    await isOpen(app, 'Tangara');
    expect(calls('projects.close')).toEqual([]);
    const all = await app.client.call('projects.list', null);
    expect(all.ok && all.result.map(({ isOpen: held }) => held)).toEqual([true, true]);
  });

  it('has one session, also if the user opens the project while the window takes it up', async () => {
    const { app, calls } = await start();
    const sessions = new Set<unknown>();
    app.store.subscribe(({ session: now }) => sessions.add(now));
    // Both begin before either of them is done.
    await act(async () => {
      const id = idOf(tangara.files);
      await Promise.all([app.openProject(id), app.openProject(id)]);
    });
    expect(sessions.size).toBe(1);
    expect(calls('projects.open')).toHaveLength(1);
  });

  it('shows the list if no project is open', async () => {
    const first = await start({ open: 'Tangara' });
    run(first.app, 'project.close');
    await list();
    const { app, calls } = await again(first.service);
    await list();
    expect([session(app), calls('projects.open')]).toEqual([undefined, []]);
  });
});

describe('leaving a project (15.3, decision 88)', () => {
  const question = () => dialog('Close without saving?');

  it('that is saved asks nothing', async () => {
    const { app, askEnd, endAnswers, calls } = await start({ open: 'Tangara' });
    askEnd();
    await waitFor(() => {
      expect(endAnswers).toEqual([true]);
    });
    // It stays on the screen until the application is gone.
    expect(projectName(app)).toBe('Tangara');
    expect(calls('projects.close')).toEqual([]);
    run(app, 'project.close');
    expect(await names()).toEqual(['Tangara']);
    expect(screen.queryByRole('dialog')).toBeNull();
    askEnd();
    await waitFor(() => {
      expect(endAnswers).toEqual([true, true]);
    });
  });

  it('asks before changes are lost when it is closed; "Cancel" leaves all as it is', async () => {
    const { user, app, service, calls } = await start({ open: 'Tangara' });
    button('Tangara').focus();
    service.failNext('projects.close', unsaved);
    run(app, 'project.close');
    const asked = await question();
    expect(asked.textContent).toContain(
      'The last changes to “Tangara” could not be written to disk. If you close now, they are lost.',
    );
    // What throws away is never one careless key away.
    const [, cancel] = within(asked).getAllByRole('button', { name: 'Cancel' });
    expect(document.activeElement).toBe(cancel);
    await user.keyboard('{Enter}');
    await noDialog();
    expect(projectName(app)).toBe('Tangara');
    expect(document.activeElement).toBe(button('Tangara'));

    service.failNext('projects.close', unsaved);
    run(app, 'project.close');
    await user.click(button('Close without saving', await question()));
    expect(await names()).toEqual(['Tangara']);
    expect(session(app)).toBeUndefined();
    expect(calls('projects.close').at(-1)).toMatchObject({ discardUnsaved: true });
    await noDialog();
  });

  it('asks when another project is opened, and goes back to the one before', async () => {
    const { user, app, service } = await start({ projects: [tangara, cyberdeck], open: 'Tangara' });
    run(app, 'project.switch');
    service.failNext('projects.close', unsaved);
    await user.dblClick(await rowOf('Cyberdeck'));
    await user.click(
      button(/^Cancel$/, (await question()).querySelector('.dialog__foot') as HTMLElement),
    );
    await noDialog();
    expect(projectName(app)).toBe('Tangara');
    // The other one is free again.
    await fromMenu(user, await rowOf('Cyberdeck'), 'Remove project');
    await user.click(button('Remove project', await dialog('Remove “Cyberdeck” from the list?')));
    await waitFor(async () => {
      expect(await names()).toEqual(['Tangara']);
    });
  });

  it('tells if the other project could not be closed again after "Cancel"', async () => {
    const { user, app, service } = await start({ projects: [tangara, cyberdeck], open: 'Tangara' });
    run(app, 'project.switch');
    service.failNext('projects.close', unsaved);
    service.failNext('projects.close', refusal('error.store.disk-failed'));
    await user.dblClick(await rowOf('Cyberdeck'));
    const asked = await question();
    await user.click(button('Cancel', asked.querySelector('.dialog__foot') as HTMLElement));
    await screen.findByText(/^Can’t close “Cyberdeck”: the project files could not be read or/);
    expect(projectName(app)).toBe('Tangara');
  });

  it('goes on to the other project if the changes are given up', async () => {
    const { user, app, service } = await start({ projects: [tangara, cyberdeck], open: 'Tangara' });
    run(app, 'project.switch');
    service.failNext('projects.close', unsaved);
    await user.dblClick(await rowOf('Cyberdeck'));
    await user.click(button('Close without saving', await question()));
    await isOpen(app, 'Cyberdeck');
  });

  it('asks when the application ends, before it does', async () => {
    const { user, app, service, askEnd, endAnswers, calls } = await start({ open: 'Tangara' });
    service.failNext('session.save', refusal('error.store.disk-failed'));
    askEnd();
    const asked = await question();
    // A second time changes nothing.
    askEnd();
    expect(endAnswers).toEqual([]);
    await user.click(within(asked).getAllByRole('button', { name: 'Cancel' })[1] as HTMLElement);
    await waitFor(() => {
      expect(endAnswers).toEqual([false]);
    });
    expect(projectName(app)).toBe('Tangara');

    service.failNext('session.save', refusal('error.store.disk-failed'));
    askEnd();
    await user.click(button('Close without saving', await question()));
    await waitFor(() => {
      expect(endAnswers).toEqual([false, true]);
    });
    expect(calls('projects.close')).toEqual([
      { sessionId: expect.any(String) as string, discardUnsaved: true },
    ]);
  });

  it('a window without a project takes up the one whose changes the service cannot write', async () => {
    const { app, service, calls, askEnd } = await start();
    await list();
    // Opened by a window that is gone, as on a Mac.
    const opened = await app.client.call('projects.open', { projectId: idOf(tangara.files) });
    if (!opened.ok) throw new Error(opened.error.message.key);
    const { sessionId } = opened.result;
    const error = refusal('error.store.disk-failed');
    act(() => {
      service.send('session.saveFailed', { sessionId, error });
    });
    await isOpen(app, 'Tangara');
    // Tried at once, so that the banner does not come only with the next try.
    await waitFor(() => {
      expect(calls('session.save')).toEqual([{ sessionId }]);
    });
    service.failNext('session.save', error);
    askEnd();
    await question();
  });

  it('closing only the window never asks, although nothing can be written', async () => {
    const { app, service, askWindow, windowAnswers, calls } = await start({ open: 'Tangara' });
    service.failNext('session.save', refusal('error.store.disk-failed'));
    askWindow();
    await waitFor(() => {
      expect(windowAnswers).toEqual([true]);
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    // The service goes on with the project and what is not written yet.
    expect([calls('projects.close'), calls('session.save')]).toEqual([[], []]);
    expect(projectName(app)).toBe('Tangara');
  });

  it('the window does not go away under an open question', async () => {
    const { user, app, service, askWindow, windowAnswers, endAnswers, askEnd } = await start({
      open: 'Tangara',
    });
    service.failNext('projects.close', unsaved);
    run(app, 'project.close');
    const asked = await question();
    askWindow();
    await waitFor(() => {
      expect(windowAnswers).toEqual([false]);
    });
    await user.click(button('Cancel', asked.querySelector('.dialog__foot') as HTMLElement));
    await noDialog();
    service.failNext('session.save', refusal('error.store.disk-failed'));
    askEnd();
    await question();
    askWindow();
    await waitFor(() => {
      expect(windowAnswers).toEqual([false, false]);
    });
    // That answer was not the one about the application.
    expect(endAnswers).toEqual([]);
  });

  it('an open palette holds neither the window nor the application back', async () => {
    const { app, service, user, calls, ...window } = await start({ open: 'Tangara' });
    const palette = () => screen.queryByRole('dialog', { name: 'Search or run a command' });
    const openPalette = async () => {
      run(app, 'go.search');
      await waitFor(() => {
        expect(document.activeElement).toBe(palette()?.querySelector('input'));
      });
    };
    await openPalette();
    window.askWindow();
    await waitFor(() => {
      expect(window.windowAnswers).toEqual([true]);
    });

    if (!palette()) await openPalette();
    window.askEnd();
    await waitFor(() => {
      expect(window.endAnswers).toEqual([true]);
    });
    expect(calls('session.save')).toHaveLength(1);

    // The question about lost changes takes the place of the palette.
    if (!palette()) await openPalette();
    service.failNext('session.save', refusal('error.store.disk-failed'));
    window.askEnd();
    const asked = await question();
    await waitFor(() => {
      expect(palette()).toBeNull();
    });
    expect(asked.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(window.endAnswers).toEqual([true, false]);
    });
    await noDialog();
    expect(projectName(app)).toBe('Tangara');
  });

  it('an open context menu holds neither the window nor the application back', async () => {
    const { app, user, ...window } = await start({ open: 'Tangara' });
    const openMenu = async () => {
      if (screen.queryByRole('menu')) return;
      const [cell] = await screen.findAllByText('EL-001');
      await user.pointer({ keys: '[MouseRight]', target: cell as HTMLElement });
      await screen.findByRole('menu');
    };
    act(() => {
      app.openPage('elements');
    });
    await openMenu();
    window.askWindow();
    await waitFor(() => {
      expect(window.windowAnswers).toEqual([true]);
    });
    await openMenu();
    window.askEnd();
    await waitFor(() => {
      expect(window.endAnswers).toEqual([true]);
    });
  });

  it('does not hold the application back when the service is gone', async () => {
    const { askEnd, endAnswers } = await start({ open: 'Tangara' });
    act(() => {
      for (const end of ends.splice(0)) end();
    });
    askEnd();
    await waitFor(() => {
      expect(endAnswers).toEqual([true]);
    });
  });
});

describe('nothing typed is lost when a project is left (point 12)', () => {
  const editCell = async (user: UserEvent, typed: string, place = 2) => {
    const table = await screen.findByRole('grid');
    const row = table.querySelector('[data-row]') as HTMLElement;
    await user.dblClick(within(row).getAllByRole('gridcell')[place - 1] as HTMLElement);
    const field = await waitFor(() => table.querySelector('input') as HTMLInputElement);
    await user.clear(field);
    await user.paste(typed);
    return field;
  };
  const titles = async (app: App) => {
    await act(async () => {
      await app.openProject(idOf(tangara.files));
    });
    return session(app)?.store.getState().graph.objects('element').map(titleOf);
  };

  it.each(['project.close', 'end', 'window', 'switch'])(
    'by "%s", from a cell of a table',
    async (way) => {
      const { app, user, askEnd, endAnswers, askWindow, windowAnswers } = await start({
        projects: [tangara, cyberdeck],
        open: 'Tangara',
      });
      await editCell(user, 'Typed just now');
      if (way === 'end') {
        askEnd();
        await waitFor(() => {
          expect(endAnswers).toEqual([true]);
        });
      } else if (way === 'window') {
        askWindow();
        await waitFor(() => {
          expect(windowAnswers).toEqual([true]);
        });
      } else if (way === 'switch') {
        await act(async () => {
          await app.openProject(idOf(cyberdeck.files));
        });
        expect(projectName(app)).toBe('Cyberdeck');
      } else run(app, way);
      if (way !== 'end' && way !== 'window') {
        await waitFor(() => {
          expect(projectName(app)).not.toBe('Tangara');
        });
      }
      expect(await titles(app)).toContain('Typed just now');
    },
  );

  it('from a list with several values, which closes', async () => {
    const { app, user } = await start({ open: 'Tangara' });
    const table = await screen.findByRole('grid');
    const row = table.querySelector('[data-row]') as HTMLElement;
    const id = row.dataset['row'] ?? '';
    const of = () =>
      (session(app)?.store.getState().graph.object(id)?.props as { disciplines?: unknown })
        .disciplines;
    const before = of();
    await user.dblClick(within(row).getAllByRole('gridcell')[3] as HTMLElement);
    await user.click(await screen.findByRole('option', { name: 'Software' }));
    run(app, 'project.close');
    await list();
    await titles(app);
    expect(of()).not.toEqual(before);
  });

  it.each([
    ['refused by the field', '0.5', 3],
    ['refused by the service', 'x'.repeat(201), 2],
  ])('and if it is %s, the project stays open with the reason', async (_who, typed, place) => {
    const { app, user, askEnd, endAnswers, calls } = await start({ open: 'Tangara' });
    const field = await editCell(user, typed, place);
    run(app, 'project.close');
    await waitFor(() => {
      expect(field.getAttribute('aria-invalid')).toBe('true');
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(field);
    });
    expect(field.value).toBe(typed);
    expect(projectName(app)).toBe('Tangara');
    askEnd();
    await waitFor(() => {
      expect(endAnswers).toEqual([false]);
    });
    expect(calls('projects.close')).toEqual([]);
    expect(field.dataset).toHaveProperty('refusedInput');
    // Given up, it is no reason to stay any more.
    await user.keyboard('{Escape}');
    run(app, 'project.close');
    expect(await names()).toEqual(['Tangara']);
  });

  it('a value that is only marked as wrong for screen readers holds nothing back', async () => {
    const { app } = await start({ open: 'Tangara' });
    const input = document.createElement('input');
    input.setAttribute('aria-invalid', 'true');
    document.querySelector('[data-zone="inspector"]')?.append(input);
    run(app, 'project.close');
    expect(await names()).toEqual(['Tangara']);
  });

  it('from the name in the settings', async () => {
    const { app, user } = await start({ open: 'Tangara' });
    run(app, 'project.settings');
    await user.type(await screen.findByRole('textbox', { name: 'Name' }), ' 2');
    run(app, 'project.close');
    expect(await names()).toEqual(['Tangara 2']);
  });
});
