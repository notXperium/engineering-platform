// @vitest-environment jsdom
// The table in the window, against the stand-in service (AP9: points 1, 3 and
// 4, T5 to T7, T9). Sizes, the pointer on edges and pictures: apps/desktop/e2e.

import {
  composeSchema,
  keyOf,
  propsOf,
  titleOf,
  type JsonObject,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import type { ModuleUi } from '@platform/extension-api/ui';
import {
  createChannelPair,
  createStandInService,
  loadSampleProject,
  referenceContributions,
  type StandInService,
} from '@platform/testing';
import type { System } from '@platform/texts';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp, type App } from '../state/app.ts';
import { valueAt } from '../fields/field.ts';
import { completeBrowser } from '../test-browser.ts';
import { tokens } from '../tokens/values.ts';
import { AppWindow } from '../window/app-window.tsx';
import { ObjectTable } from './object-table.tsx';
import { firstViewId } from './view-config.ts';

const table = (type: string, title: string, content: () => React.ReactNode) => ({
  id: type,
  title: { key: `page.${title}` },
  icon: 'view-table',
  shows: [type],
  tableOf: type,
  content,
});
const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    navigation: [
      { id: 'n0', area: 'system', title: { key: 'page.structure' }, page: 'other', order: 0 },
      { id: 'n1', area: 'system', title: { key: 'page.elements' }, page: 'element', order: 1 },
      { id: 'n2', area: 'system', title: { key: 'page.functions' }, page: 'function', order: 2 },
      {
        id: 'n3',
        area: 'system',
        title: { key: 'page.requirements' },
        page: 'requirement',
        order: 3,
      },
    ],
    pages: [
      { id: 'other', title: { key: 'page.structure' }, icon: 'view-tree' },
      table('element', 'elements', () => (
        <ObjectTable type="element" newAction="object.new-element" />
      )),
      table('function', 'functions', () => <ObjectTable type="function" />),
      table('requirement', 'requirements', () => (
        <ObjectTable type="requirement" newAction="object.new-requirement" />
      )),
    ],
    tables: [
      {
        id: 't1',
        title: { key: 'page.elements' },
        type: 'element',
        columns: ['key', 'title', 'props.quantity', 'props.disciplines', 'props.metrics.mass'],
      },
      {
        id: 't2',
        title: { key: 'page.functions' },
        type: 'function',
        columns: ['key', 'title', 'description'],
      },
      {
        id: 't3',
        title: { key: 'page.requirements' },
        type: 'requirement',
        columns: ['key', 'title', 'status', 'props.priority'],
      },
    ],
  },
];

/** The schema of the stage, with a reference that leads to objects of a module that can be hidden. */
const contributions = [
  ...referenceContributions,
  {
    id: 'probe',
    kind: 'core',
    extendTypes: [
      {
        type: 'function',
        props: {
          source: { type: 'ref', to: ['requirement'] },
          voltage: { type: 'integer', min: 0 },
        },
      },
    ],
  },
] as const;
const composed = composeSchema(contributions);
if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
const { schema } = composed;
const moduleModels = contributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

let ends: (() => void)[] = [];
interface Options {
  readonly files?: Readonly<Record<string, string>>;
  readonly system?: System;
  readonly page?: string;
  readonly service?: StandInService;
}

async function start(options: Options = {}) {
  const { files = loadSampleProject(), system = 'windows', page = 'Elements' } = options;
  const { service = createStandInService({ schema, projects: [{ files }] }) } = options;
  const pair = createChannelPair();
  ends.push(() => {
    pair.close();
  });
  service.serve(pair.service);
  const app = createApp({
    channel: pair.client,
    shell: {
      setAppearance: vi.fn(),
      reportMenu: vi.fn(),
      run: vi.fn(),
      copyKey: vi.fn(),
      onAppearance: vi.fn(),
      onAction: vi.fn(),
    },
    system,
    moduleUis,
    moduleModels,
  });
  const { container } = render(<AppWindow app={app} />);
  const inWindow = within(container);
  await waitFor(() => {
    expect(container.querySelector('[data-state="ready"]')).toBeTruthy();
  });
  await open(app);
  const user = userEvent.setup();
  const go = async (name: string) => {
    await user.click(inWindow.getByRole('button', { name }));
    await inWindow.findByRole('grid');
  };
  await go(page);
  return { app, service, user, go, container };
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
const state = (app: App) => session(app).store.getState();
const objects = (app: App, type: string) => state(app).graph.objects(type);
const byKey = (app: App, key: string): ModelObject => {
  const [found] = state(app).graph.objectsWithKey(key);
  if (!found) throw new Error(`No ${key}`);
  return found;
};
const run = (app: App, name: string, input: JsonObject) =>
  act(async () => {
    const outcome = await session(app).execute(name, input);
    if (!outcome.ok) throw new Error(JSON.stringify(outcome.error));
  });
const undoLabel = (app: App) => {
  const { undo } = state(app);
  return undo.can ? undo.label?.key : undefined;
};

const grid = () => screen.getByRole('grid');
const heads = () => screen.getAllByRole('columnheader').map((head) => head.textContent);
/** The rows with an object, each as its cells. */
const rows = () =>
  [...grid().querySelectorAll('[data-row]')]
    .filter((row) => row.querySelectorAll('[role="gridcell"]').length > 1)
    .map((row) => [...row.querySelectorAll('[role="gridcell"]')].map((cell) => cell.textContent));
const column = (name: string) => {
  const place = screen
    .getAllByRole('columnheader')
    .findIndex((head) => head.getAttribute('aria-label') === name);
  return rows().map((row) => row[place]);
};
const groups = () =>
  [...grid().querySelectorAll('.table__row--group')].map(({ textContent }) => textContent);
/** The cell with the cursor, as a screen reader hears it. */
const current = () => {
  const id = grid().getAttribute('aria-activedescendant');
  return id === null ? null : document.getElementById(id);
};
const cell = (key: string, name: string) => {
  const place = screen
    .getAllByRole('columnheader')
    .findIndex((head) => head.getAttribute('aria-label') === name);
  const row = [...grid().querySelectorAll('[role="row"]')].find((one) =>
    [...one.children].some(({ textContent }) => textContent === key),
  );
  const found = row?.children[place];
  if (!(found instanceof HTMLElement)) throw new Error(`No cell ${key} ${name}`);
  return found;
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
/** An entry of the open menu, whether it can be ticked or not. */
const menuItem = (name: string) => {
  const found = [...document.querySelectorAll('[role^="menuitem"]')].find(
    ({ textContent }) => textContent === name,
  );
  if (!found) throw new Error(`No entry ${name}`);
  return found;
};
const pickFromMenu = async (
  user: ReturnType<typeof userEvent.setup>,
  from: string,
  name: string,
) => {
  await user.click(button(from));
  await user.click(await waitFor(() => menuItem(name)));
};
const lastRow = () => within(grid()).getByText(/^New /);
const views = (app: App) =>
  objects(app, 'view').filter((view) => propsOf(view)['kind'] === 'table');
const firstView = (app: App, type: string) =>
  state(app).graph.object(firstViewId(state(app).graph.project.id, type));

beforeAll(() => {
  completeBrowser();
  // Without a layout, no row would be in sight.
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(2000);
  // Where every place is 0, each click would hit the edges between the panels.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return this.hasAttribute('data-separator') ? new DOMRect(-100, -100, 1, 1) : new DOMRect();
  });
});
afterEach(() => {
  cleanup();
  for (const end of ends) end();
  ends = [];
});

describe('the columns', () => {
  it('are those of the module, and the rows the objects of the project', async () => {
    const { app, go } = await start();
    expect(heads()).toEqual(['Key', 'Title', 'Qty', 'Disciplines', 'Mass']);
    expect(rows()).toHaveLength(objects(app, 'element').length);
    expect(rows()[0]).toEqual([
      'EL-001',
      'Tangara',
      '',
      'ElectronicsMechanicalSoftware',
      '150 gTotal',
    ]);
    await go('Requirements');
    expect(rows()[0]).toEqual([
      'REQ-001',
      'Playback time of at least 20 hours',
      'Approved',
      'Must',
    ]);
    expect(rows()).toHaveLength(objects(app, 'requirement').length);
  });

  it('can be a field that only the schema knows', async () => {
    const { app, user } = await start({ page: 'Functions' });
    await user.click(button('Columns'));
    const box = await screen.findByRole('checkbox', { name: 'voltage' });
    await user.click(box);
    expect(heads()).toEqual(['Key', 'Title', 'Description', 'voltage']);
    await user.keyboard('{Escape}');
    await user.dblClick(cell('FN-001', 'voltage'));
    await user.keyboard('12{Enter}');
    await waitFor(() => {
      expect(column('voltage')[0]).toBe('12');
    });
    expect(propsOf(byKey(app, 'FN-001'))['voltage']).toBe(12);
  });

  it('are chosen and ordered in a list; the key and the title stay', async () => {
    const { app, user } = await start();
    await user.click(button('Columns'));
    const list = await screen.findByRole('dialog', { name: 'Columns' });
    const names = () =>
      within(list)
        .getAllByRole('checkbox')
        .map((box) => `${box.getAttribute('aria-checked') === 'true' ? '+' : '-'}${labelOf(box)}`);
    expect(names().slice(0, 7)).toEqual([
      ...['+Key', '+Title', '+Quantity', '+Disciplines', '+Mass'],
      '-Label',
      '-Phase',
    ]);
    for (const name of ['Key', 'Title']) {
      const box = within(list).getByRole<HTMLButtonElement>('checkbox', { name });
      expect(box.disabled).toBe(true);
    }
    await user.click(within(list).getByRole('checkbox', { name: 'Quantity' }));
    await user.click(within(list).getByRole('checkbox', { name: 'Phase' }));
    await waitFor(() => {
      expect(heads()).toEqual(['Key', 'Title', 'Disciplines', 'Mass', 'Phase']);
    });
    // The keyboard moves a column with its grip.
    within(list).getByRole('button', { name: 'Move Phase' }).focus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    await waitFor(() => {
      expect(heads()).toEqual(['Key', 'Title', 'Phase', 'Disciplines', 'Mass']);
    });
    within(list).getByRole('button', { name: 'Move Phase' }).focus();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => {
      expect(heads()).toEqual(['Key', 'Title', 'Disciplines', 'Phase', 'Mass']);
    });
    expect(propsOf(firstView(app, 'element') ?? { id: '', type: '' })['columns']).toEqual(
      ['key', 'title', 'props.disciplines', 'props.phase', 'props.metrics.mass'].map((field) => ({
        field,
      })),
    );
  });
});

const labelOf = (box: HTMLElement) =>
  document.querySelector(`label[for="${CSS.escape(box.id)}"]`)?.textContent ?? '';

describe('order, filter, groups and search', () => {
  it('sorts with the head: ascending, descending, not at all', async () => {
    const { app, user } = await start();
    const head = () => screen.getByRole('columnheader', { name: 'Title' });
    const titles = objects(app, 'element').map((object) => titleOf(object) ?? '');
    const sorted = titles.toSorted((a, b) =>
      a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }),
    );
    await user.click(head());
    await waitFor(() => {
      expect(head().getAttribute('aria-sort')).toBe('ascending');
    });
    expect(column('Title')).toEqual(sorted);
    await user.click(head());
    await waitFor(() => {
      expect(column('Title')).toEqual(sorted.toReversed());
    });
    expect(head().querySelector('[data-icon="sort-down"]')).toBeTruthy();
    await user.click(head());
    await waitFor(() => {
      expect(head().getAttribute('aria-sort')).toBeNull();
    });
    // Then they stand as they were made.
    expect(column('Title')).toEqual(titles);
  });

  it('keeps empty fields at the end in both directions', async () => {
    const { user } = await start();
    const head = () => screen.getByRole('columnheader', { name: 'Mass' });
    await user.click(head());
    await waitFor(() => {
      expect(column('Mass')[0]).toBe('150 gTotal');
    });
    await user.click(head());
    await waitFor(() => {
      expect(head().getAttribute('aria-sort')).toBe('descending');
    });
    expect(column('Mass')[0]).toBe('150 gTotal');
  });

  it('adds, changes and removes conditions, and says when nothing meets them', async () => {
    const { user } = await start({ page: 'Requirements' });
    const before = rows().length;
    await user.click(button('Add filter'));
    const form = await screen.findByRole('dialog', { name: 'Filter' });
    const add = within(form).getByRole<HTMLButtonElement>('button', { name: 'Add filter' });
    expect(add.disabled).toBe(true);
    await user.click(within(form).getByRole('combobox', { name: 'Field' }));
    await user.click(screen.getByRole('option', { name: 'Status' }));
    await user.click(within(form).getByRole('combobox', { name: 'Value' }));
    await user.click(screen.getByRole('option', { name: 'Draft' }));
    await user.click(add);
    await waitFor(() => {
      expect(button(/^Status\s*is\s*Draft$/)).toBeTruthy();
    });
    expect(new Set(column('Status'))).toEqual(new Set(['Draft']));
    expect(rows().length).toBeLessThan(before);

    // A click on the mark opens its form again.
    await user.click(button(/^Status\s*is\s*Draft$/));
    const again = await screen.findByRole('dialog', { name: 'Filter' });
    await user.click(within(again).getByRole('combobox', { name: 'Condition' }));
    await user.click(screen.getByRole('option', { name: 'is not' }));
    await user.click(within(again).getByRole('button', { name: 'Change filter' }));
    await waitFor(() => {
      expect(new Set(column('Status'))).toEqual(new Set(['Approved']));
    });

    // A second one on the same field: both have to be met.
    await user.click(button('Add filter'));
    const second = await screen.findByRole('dialog', { name: 'Filter' });
    await user.click(within(second).getByRole('combobox', { name: 'Field' }));
    await user.click(screen.getByRole('option', { name: 'Title' }));
    await user.click(within(second).getByRole('combobox', { name: 'Condition' }));
    await user.click(screen.getByRole('option', { name: 'contains' }));
    await user.type(within(second).getByRole('textbox', { name: 'Value' }), 'gyroscope{Enter}');
    expect(await screen.findByText('Nothing matches the filter')).toBeTruthy();
    expect(screen.getByText('No requirement meets all 2 conditions.')).toBeTruthy();
    expect(lastRow()).toBeTruthy();

    await user.click(button('Remove filter: Title'));
    await waitFor(() => {
      expect(rows().length).toBeGreaterThan(0);
    });
    await user.click(button('Remove filter: Status'));
    await waitFor(() => {
      expect(rows()).toHaveLength(before);
    });
  });

  it('two conditions on one field both count, and "Clear filter" ends them', async () => {
    const { app, user } = await start();
    const filter = [
      { field: 'title', op: 'contains', value: 'battery' },
      { field: 'title', op: 'contains', value: 'charger' },
    ];
    await run(app, 'object.create', {
      type: 'view',
      title: 'Batteries',
      props: { kind: 'table', target: 'element', columns: [{ field: 'key' }], filter },
    });
    await pickFromMenu(user, 'All elements', 'Batteries');
    await waitFor(() => {
      expect(column('Title')).toEqual(['Battery charger']);
    });
    await run(app, 'object.update', {
      id: byKey(app, 'EL-005').id,
      patch: { title: 'Charging circuit' },
    });
    await user.click(await screen.findByRole('button', { name: 'Clear filter' }));
    await waitFor(() => {
      expect(rows()).toHaveLength(objects(app, 'element').length);
    });
  });

  it('groups by a choice, with the empty groups, and closes them', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    const all = objects(app, 'requirement');
    const count = (priority: string) =>
      all.filter((object) => propsOf(object)['priority'] === priority).length;
    await pickFromMenu(user, 'Group', 'Priority');
    const texts = [
      `Priority: Must${String(count('must'))}`,
      `Priority: Should${String(count('should'))}`,
      `Priority: Could${String(count('could'))}`,
    ];
    await waitFor(() => {
      expect(groups()).toEqual(texts);
    });
    expect(rows()).toHaveLength(all.length);
    await user.click(screen.getByText('Priority: Must'));
    expect(rows()).toHaveLength(all.length - count('must'));
    expect(groups()).toEqual(texts);
    // An object that is selected elsewhere opens its group.
    const hidden = all.find((object) => propsOf(object)['priority'] === 'must');
    act(() => {
      session(app).select([hidden?.id ?? '']);
    });
    await waitFor(() => {
      expect(rows()).toHaveLength(all.length);
    });
    await pickFromMenu(user, 'Group', 'None');
    await waitFor(() => {
      expect(groups()).toEqual([]);
    });
  });

  it('remembers closed groups for each view while the project is open', async () => {
    const { app, user, go } = await start({ page: 'Requirements' });
    await pickFromMenu(user, 'Group', 'Priority');
    await waitFor(() => {
      expect(groups()).toHaveLength(3);
    });
    const all = rows().length;
    await user.click(screen.getByText('Priority: Must'));
    const less = rows().length;
    expect(less).toBeLessThan(all);
    act(() => {
      app.openPage('element');
    });
    await go('Engineering').catch(() => go('Requirements'));
    await waitFor(() => {
      expect(rows()).toHaveLength(less);
    });
    // Another view has its own.
    await pickFromMenu(user, 'All requirements', 'Requirements by priority');
    await waitFor(() => {
      expect(column('Key')).toContain('REQ-001');
    });
    await pickFromMenu(user, 'Requirements by priority', 'All requirements');
    await waitFor(() => {
      expect(rows()).toHaveLength(less);
    });
  });

  it('refuses a number and a date in a filter that could mean something else', async () => {
    const { user } = await start();
    await user.click(button('Add filter'));
    const form = await screen.findByRole('dialog', { name: 'Filter' });
    await user.click(within(form).getByRole('combobox', { name: 'Field' }));
    await user.click(screen.getByRole('option', { name: 'Mass' }));
    const value = () => within(form).getByRole('textbox', { name: 'Value' });
    await user.type(value(), '5,000 g{Enter}');
    expect(within(form).getByRole('alert').textContent).toBe(
      'Enter 5000 or 5.0. A comma counts as a decimal point.',
    );
    await user.clear(value());
    await user.type(value(), '150 g{Enter}');
    await waitFor(() => {
      expect(column('Key')).toEqual(['EL-001']);
    });
  });

  it('says that nothing meets the filter in a table with groups as well', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    await run(app, 'object.create', {
      type: 'view',
      title: 'Odd',
      props: {
        kind: 'table',
        target: 'requirement',
        columns: [{ field: 'key' }],
        filter: [{ field: 'title', op: 'contains', value: 'gyroscope' }],
        group: 'props.priority',
      },
    });
    await pickFromMenu(user, 'All requirements', 'Odd');
    expect(await screen.findByText('No requirement meets the condition.')).toBeTruthy();
    expect(groups()).toEqual([]);
  });

  it('groups by several values and puts what has none at the end', async () => {
    const { app, user } = await start();
    await run(app, 'object.update', {
      id: byKey(app, 'EL-005').id,
      patch: { props: { disciplines: null } },
    });
    await pickFromMenu(user, 'Group', 'Disciplines');
    await waitFor(() => {
      expect(groups().length).toBeGreaterThan(3);
    });
    expect(groups()[0]).toMatch(/^Disciplines: Electronics\d+$/);
    expect(groups()).toContainEqual(expect.stringMatching(/^Disciplines: Electronics, Mechanical/));
    expect(groups().at(-1)).toBe('Disciplines: None1');
  });

  it('finds what stands in the columns that are shown, and saves nothing of it', async () => {
    const { app, user } = await start();
    await user.keyboard('{Control>}f{/Control}');
    const field = await screen.findByRole('textbox', { name: 'Find in this table' });
    expect(document.activeElement).toBe(field);
    await user.type(field, 'BATTERY');
    expect(column('Title').every((title) => /battery/i.test(title ?? ''))).toBe(true);
    expect(rows().length).toBeGreaterThan(1);
    // "Espressif" is a manufacturer, and that column is not there.
    await user.clear(field);
    await user.type(field, 'Espressif');
    expect(screen.getByText('Nothing found')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(rows()).toHaveLength(objects(app, 'element').length);
    expect(screen.queryByRole('textbox', { name: 'Find in this table' })).toBeNull();
    expect(document.activeElement).toBe(grid());
    expect(views(app)).toHaveLength(1);
  });
});

describe('a number in a cell that looks like thousands (17.1, rule 10; Nr. 91)', () => {
  const type = async (
    user: Awaited<ReturnType<typeof start>>['user'],
    name: string,
    text: string,
  ) => {
    await user.dblClick(cell('EL-018', name));
    await user.keyboard(`${text}{Enter}`);
  };

  it.each<[string, string, string]>([
    ['Mass', '5.000', 'Enter 5000 or 5.0. “5.000” can be read both ways.'],
    ['Mass', '-5.000', 'Enter −5000 or −5.0. “−5.000” can be read both ways.'],
    ['Mass', '1.250.000', 'Enter 1250000.'],
    ['Quantity', '5.000', 'Enter 5000. “5.000” can be read both ways.'],
    ['Quantity', '1.250.000', 'Enter 1250000.'],
  ])('is refused there: %s %s', async (name, typed, sentence) => {
    const { app, user } = await start();
    const { rev } = state(app);
    await type(user, name, typed);
    expect(document.querySelector('.table__cell-message')?.textContent).toBe(sentence);
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe(typed);
    expect(state(app).rev).toBe(rev);
  });

  it.each<[string, string, JsonValue]>([
    ['Mass', '5.5', { unit: 'g', value: 5.5 }],
    ['Mass', '5,5', { unit: 'g', value: 5.5 }],
    ['Mass', '0.125', { unit: 'g', value: 0.125 }],
    ['Mass', '5.0000', { unit: 'g', value: 5 }],
    ['Mass', '5000', { unit: 'g', value: 5000 }],
    ['Quantity', '5000', 5000],
  ])('is something else: %s %s', async (name, typed, after) => {
    const { app, user } = await start();
    await type(user, name, typed);
    const path = name === 'Mass' ? 'props.metrics.mass' : 'props.quantity';
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), path)).toEqual(after);
    });
  });
});

describe('the saved view', () => {
  it('is there without being saved, and is saved with its first change', async () => {
    const { app, user } = await start();
    expect(button('All elements')).toBeTruthy();
    expect(firstView(app, 'element')).toBeUndefined();
    await user.click(screen.getByRole('columnheader', { name: 'Title' }));
    await waitFor(() => {
      expect(firstView(app, 'element')).toBeTruthy();
    });
    const view = firstView(app, 'element');
    expect(view?.title).toBe('All elements');
    expect(view?.props).toEqual({
      kind: 'table',
      target: 'element',
      columns: ['key', 'title', 'props.quantity', 'props.disciplines', 'props.metrics.mass'].map(
        (field) => ({ field }),
      ),
      sort: [{ field: 'title', dir: 'asc' }],
    });
    // For the user it is a change like every other.
    expect(state(app).undo.label).toEqual({
      key: 'command.object.update',
      params: { type: 'view' },
    });
    await act(() => session(app).undo());
    expect(firstView(app, 'element')).toBeUndefined();
    await waitFor(() => {
      expect(column('Key')[0]).toBe('EL-001');
    });
    // And once more after that.
    await user.click(screen.getByRole('columnheader', { name: 'Title' }));
    await waitFor(() => {
      expect(firstView(app, 'element')).toBeTruthy();
    });
  });

  it('is made once, even if two windows change it at the same moment', async () => {
    const service = createStandInService({ schema, projects: [{ files: loadSampleProject() }] });
    const one = await start({ service });
    const other = await start({ service });
    const release = service.hold('session.execute');
    const click = (container: HTMLElement, name: string) =>
      other.user.click(within(container).getByRole('columnheader', { name }));
    await click(one.container, 'Title');
    await click(other.container, 'Mass');
    act(release);
    await waitFor(() => {
      const [view, ...more] = views(one.app).filter(
        (each) => propsOf(each)['target'] === 'element',
      );
      expect(more).toEqual([]);
      expect(propsOf(view ?? { id: '', type: '' })['sort']).toEqual([
        { field: 'props.metrics.mass', dir: 'asc' },
      ]);
    });
    expect(views(other.app)).toEqual(views(one.app));
    // Nobody was told about it.
    expect(screen.queryByText(/already in use/)).toBeNull();
  });

  it('takes changes that come faster than the service answers, one after the other', async () => {
    const { app, service, user } = await start();
    const release = service.hold('session.execute');
    await user.click(screen.getByRole('columnheader', { name: 'Title' }));
    await user.click(screen.getByRole('columnheader', { name: 'Mass' }));
    act(release);
    await waitFor(() => {
      const view = firstView(app, 'element');
      expect(view && propsOf(view)['sort']).toEqual([{ field: 'props.metrics.mass', dir: 'asc' }]);
    });
    expect(views(app)).toHaveLength(2);
    await act(() => session(app).undo());
    const view = firstView(app, 'element');
    expect(view && propsOf(view)['sort']).toEqual([{ field: 'title', dir: 'asc' }]);

    // Each one begins where the one before has ended: twice on a head turns the order.
    const releaseAgain = service.hold('session.execute');
    await user.click(screen.getByRole('columnheader', { name: 'Quantity' }));
    await user.click(screen.getByRole('columnheader', { name: 'Quantity' }));
    act(releaseAgain);
    await waitFor(() => {
      const now = firstView(app, 'element');
      expect(now && propsOf(now)['sort']).toEqual([{ field: 'props.quantity', dir: 'desc' }]);
    });
  });

  it('every change of it is one command and one step to undo', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    const rev = () => state(app).rev;
    const expectStep = async (change: () => Promise<unknown>) => {
      const before = rev();
      await change();
      await waitFor(() => {
        expect(rev()).toBe(before + 1);
      });
      expect(state(app).undo.label).toMatchObject({ params: { type: 'view' } });
    };
    await expectStep(() => user.click(screen.getByRole('columnheader', { name: 'Title' })));
    await expectStep(() => pickFromMenu(user, 'Group', 'Priority'));
    await user.click(button('Columns'));
    await expectStep(async () =>
      user.click(await screen.findByRole('checkbox', { name: 'Verification' })),
    );
    await user.keyboard('{Escape}');
    await act(() => session(app).undo());
    await act(() => session(app).undo());
    await act(() => session(app).undo());
    expect(firstView(app, 'requirement')).toBeUndefined();
    await waitFor(() => {
      expect(groups()).toEqual([]);
    });
  });

  it('looks the same after the project was closed and opened again (point 1)', async () => {
    const { app, user, go } = await start({ page: 'Requirements' });
    await pickFromMenu(user, 'All requirements', 'Requirements by priority');
    await waitFor(() => {
      expect(groups().length).toBeGreaterThan(0);
    });
    await user.click(screen.getByRole('columnheader', { name: 'Title' }));
    await user.click(button('Columns'));
    await user.click(await screen.findByRole('checkbox', { name: 'Kind' }));
    await user.keyboard('{Escape}');
    const look = () => ({
      heads: heads(),
      groups: groups(),
      rows: rows(),
      name: document.querySelector('.view-bar__name')?.textContent,
      chips: [...document.querySelectorAll('.chip__main')].map(({ textContent }) => textContent),
      widths: grid().querySelector<HTMLElement>('.table__content')?.style.cssText,
    });
    await waitFor(() => {
      expect(heads()).toContain('Kind');
    });
    const before = look();
    expect(before.name).toBe('Requirements by priority');
    expect(before.chips).toEqual(['Kindis notGoal']);
    expect(before.widths).toContain('90px 380px');
    await act(() => app.closeProject());
    await open(app);
    await go('Engineering').catch(() => go('Requirements'));
    await waitFor(() => {
      expect(look()).toEqual(before);
    });
  });

  it('is made, renamed, chosen and deleted from its menu', async () => {
    const { app, user } = await start();
    await user.click(screen.getByRole('columnheader', { name: 'Title' }));
    await pickFromMenu(user, 'All elements', 'New view');
    const field = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Name' });
    // Marked, so that typing replaces it.
    expect(field.value).toBe('New view');
    await waitFor(() => {
      expect(document.activeElement).toBe(field);
    });
    expect(field.selectionEnd).toBe('New view'.length);
    await user.clear(field);
    await user.keyboard('{Enter}');
    expect(await screen.findByText('A name is required.')).toBeTruthy();
    await user.type(field, 'By title{Enter}');
    await screen.findByRole('button', { name: 'By title' });
    // It begins as the one before.
    expect(screen.getByRole('columnheader', { name: 'Title' }).getAttribute('aria-sort')).toBe(
      'ascending',
    );

    await pickFromMenu(user, 'By title', 'Rename');
    const renamed = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(renamed);
    await user.type(renamed, 'Sorted{Enter}');
    await screen.findByRole('button', { name: 'Sorted' });

    await pickFromMenu(user, 'Sorted', 'Delete view');
    const dialog = await screen.findByRole('dialog', { name: 'Delete this view?' });
    expect(dialog.textContent).toContain(
      'The view “Sorted” will be deleted. The objects it shows are not affected.',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Delete view' }));
    await screen.findByRole('button', { name: 'All elements' });
    expect(views(app).map((view) => view.title)).not.toContain('Sorted');
    // The first one stays.
    await user.click(button('All elements'));
    const entry = await screen.findByRole('menuitem', { name: 'Delete view' });
    expect(entry.getAttribute('aria-disabled')).toBe('true');
  });

  it('shows what fits of a view that was changed from outside', async () => {
    const { app, user } = await start();
    await run(app, 'object.create', {
      type: 'view',
      title: 'Odd',
      props: {
        kind: 'table',
        target: 'element',
        columns: [{ field: 'props.gone' }, { field: 'title' }, { field: 'title' }],
        sort: [{ field: 'props.gone', dir: 'asc' }],
        filter: [{ field: 'props.gone', op: 'empty' }],
        group: 'props.gone',
      },
    });
    await pickFromMenu(user, 'All elements', 'Odd');
    await waitFor(() => {
      expect(heads()).toEqual(['Key', 'gone', 'Title']);
    });
    expect(button(/^gone\s*is empty$/)).toBeTruthy();
    // The rows are drawn only after the head.
    await waitFor(() => {
      expect(rows()).toHaveLength(objects(app, 'element').length);
    });
  });
});

describe('a cell', () => {
  it('is edited with a double click, Enter, F2 or by typing, as one step', async () => {
    const { app, user } = await start();
    const expectTitle = async (key: string, title: string) => {
      await waitFor(() => {
        expect(byKey(app, key).title).toBe(title);
      });
      expect(undoLabel(app)).toBe('command.object.rename');
    };
    await user.dblClick(cell('EL-002', 'Title'));
    await user.keyboard('Board{Enter}');
    await expectTitle('EL-002', 'Board');
    // Enter goes on in the row below.
    expect(current()?.textContent).toBe(titleOf(byKey(app, 'EL-003')));
    expect(state(app).selection).toEqual([byKey(app, 'EL-003').id]);
    await user.keyboard('{Enter}{End} 2{Enter}');
    await expectTitle('EL-003', 'ESP32 module 2');
    await user.keyboard('{F2}Chip{Tab}');
    await expectTitle('EL-004', 'Chip');
    // Tab goes to the right.
    expect(current()).toBe(cell('EL-004', 'Quantity'));
    await user.keyboard('3{Enter}');
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-004'))['quantity']).toBe(3);
    });
    await act(() => session(app).undo());
    expect(propsOf(byKey(app, 'EL-004'))['quantity']).toBeUndefined();
    expect(byKey(app, 'EL-004').title).toBe('Chip');
  });

  it('keeps its value with Escape, and if nothing was changed', async () => {
    const { app, user } = await start();
    const { rev } = state(app);
    await user.dblClick(cell('EL-002', 'Title'));
    await user.keyboard('Board{Escape}');
    expect(document.activeElement).toBe(grid());
    await user.keyboard('{Enter}{Enter}');
    expect(state(app).rev).toBe(rev);
    expect(byKey(app, 'EL-002').title).toBe('Mainboard');
  });

  it('says why a value was refused, and lets it be corrected', async () => {
    const { app, user } = await start();
    await user.dblClick(cell('EL-002', 'Quantity'));
    await user.keyboard('0{Enter}');
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Enter a whole number of 1 or more.',
    );
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantity' });
    expect(field.value).toBe('0');
    expect(field.closest('.table__cell--error')).toBeTruthy();
    expect(propsOf(byKey(app, 'EL-002'))['quantity']).toBeUndefined();
    await user.clear(field);
    expect(screen.queryByRole('alert')).toBeNull();
    await user.keyboard('4{Enter}');
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-002'))['quantity']).toBe(4);
    });
    // The title cannot be emptied.
    await user.dblClick(cell('EL-002', 'Title'));
    await user.clear(screen.getByRole('textbox', { name: 'Title' }));
    await user.keyboard('{Enter}');
    expect((await screen.findByRole('alert')).textContent).toBe('A title is required.');
  });

  it('is not left when a click goes elsewhere with a value that does not fit', async () => {
    const { user } = await start();
    await user.dblClick(cell('EL-002', 'Quantity'));
    await user.keyboard('two');
    await user.click(cell('EL-005', 'Title'));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Enter a whole number of 1 or more.',
    );
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantity' }).value).toBe('two');
    // The cursor is where the click was, and Escape gives the value up.
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Quantity' })).toBeNull();
  });

  it('with several values is one change', async () => {
    const { app, user } = await start();
    const { rev } = state(app);
    await user.dblClick(cell('EL-002', 'Disciplines'));
    await user.keyboard('{ArrowDown}[Space]{ArrowDown}[Space]{Enter}');
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-002'))['disciplines']).toHaveLength(3);
    });
    expect(state(app).rev).toBe(rev + 1);
  });

  it('that is read-only stays closed', async () => {
    const { user } = await start();
    await user.dblClick(cell('EL-002', 'Key'));
    await user.keyboard('{Enter}x');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(cell('EL-002', 'Key').getAttribute('aria-readonly')).toBe('true');
  });

  it('shows a faulty value, replaces it and empties it', async () => {
    const files = { ...loadSampleProject() };
    const lines = (files['data/elements.jsonl'] ?? '').trimEnd().split('\n');
    const damaged = (index: number, quantity: unknown) => {
      const row = JSON.parse(lines[index] ?? '') as { props: JsonObject };
      lines[index] = JSON.stringify({ ...row, props: { ...row.props, quantity } });
    };
    damaged(1, 'two');
    damaged(2, 'three');
    files['data/elements.jsonl'] = `${lines.join('\n')}\n`;
    const { app, user } = await start({ files });
    expect(cell('EL-002', 'Quantity').querySelector('.field-raw--faulty')?.textContent).toBe('two');
    await user.dblClick(cell('EL-002', 'Quantity'));
    expect(within(grid()).getByText('This value is not a whole number.')).toBeTruthy();
    await user.keyboard('2{Enter}');
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-002'))['quantity']).toBe(2);
    });
    await user.dblClick(cell('EL-003', 'Quantity'));
    await user.click(within(grid()).getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-003'))['quantity']).toBeUndefined();
    });
  });
});

describe('what was typed is not lost when its field goes away', () => {
  type Started = Awaited<ReturnType<typeof start>>;
  const ways: Readonly<Record<string, (started: Started) => unknown>> = {
    'the tab is closed': ({ app }) => act(() => app.actions.run('tab.close')),
    'another view is opened': ({ app }) =>
      act(() => {
        app.openPage('function');
      }),
    'another area is opened with the keys': ({ user }) =>
      user.keyboard('{Control>}{Shift>}{Tab}{/Shift}{/Control}'),
    'the column is taken away': ({ app }) =>
      run(app, 'object.create', {
        id: firstViewId(state(app).graph.project.id, 'element'),
        type: 'view',
        title: 'All elements',
        props: { kind: 'table', target: 'element', columns: [{ field: 'key' }] },
      }),
  };
  const last = 'the column is taken away';

  it.each(Object.keys(ways))('in a cell: %s', async (way) => {
    const started = await start();
    const { app, user } = started;
    await user.dblClick(cell('EL-002', 'Quantity'));
    await user.keyboard('4');
    await ways[way]?.(started);
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-002'))['quantity']).toBe(4);
    });
    expect(state(app).undo.can).toBe(true);
  });

  it.each(Object.keys(ways).filter((way) => way !== last))('in a list: %s', async (way) => {
    const started = await start();
    const { app, user } = started;
    await user.dblClick(cell('EL-002', 'Disciplines'));
    await user.keyboard('{ArrowDown}[Space]');
    await ways[way]?.(started);
    await waitFor(() => {
      expect(propsOf(byKey(app, 'EL-002'))['disciplines']).toEqual(['electronics', 'mechanical']);
    });
  });

  it.each(Object.keys(ways).filter((way) => way !== last))('in the last row: %s', async (way) => {
    const started = await start();
    const { app, user } = started;
    await user.click(button('New element'));
    await user.keyboard('Motor');
    await ways[way]?.(started);
    await waitFor(() => {
      expect(objects(app, 'element').filter(({ title }) => title === 'Motor')).toHaveLength(1);
    });
  });

  it('but Escape gives it up, and nothing is saved twice', async () => {
    const { app, user } = await start();
    const { rev } = state(app);
    await user.dblClick(cell('EL-002', 'Title'));
    await user.keyboard('Board{Escape}');
    await user.dblClick(cell('EL-003', 'Title'));
    act(() => void app.actions.run('tab.close'));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(state(app).rev).toBe(rev);
  });

  it('and what does not fit is told', async () => {
    const { app, user } = await start();
    await user.dblClick(cell('EL-002', 'Quantity'));
    await user.keyboard('two');
    act(() => void app.actions.run('tab.close'));
    expect(
      await screen.findByText(
        'Can’t change “Quantity” of “Mainboard”: enter a whole number of 1 or more.',
      ),
    ).toBeTruthy();
    // The same if only the service finds it out, also for a new object.
    act(() => {
      app.openPage('element');
    });
    await screen.findByRole('grid');
    await user.dblClick(cell('EL-002', 'Quantity'));
    await user.keyboard('0');
    act(() => void app.actions.run('tab.close'));
    await waitFor(() => {
      expect(
        screen.getAllByText(/^Can’t change “Quantity” of “Mainboard”: enter a whole/).length,
      ).toBeGreaterThan(0);
    });
    act(() => {
      app.openPage('element');
    });
    await screen.findByRole('grid');
    await user.click(button('New element'));
    await user.paste('x'.repeat(201));
    act(() => void app.actions.run('tab.close'));
    expect(
      await screen.findByText('Can’t create the element: use 200 characters or fewer.'),
    ).toBeTruthy();
  });
});

describe('a new object', () => {
  it('is typed in the last row, and the next one follows at once', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    const before = objects(app, 'requirement').length;
    await user.click(lastRow());
    const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Title' });
    expect(document.activeElement).toBe(field());
    await user.keyboard('First{Enter}');
    await waitFor(() => {
      expect(objects(app, 'requirement')).toHaveLength(before + 1);
    });
    expect(document.activeElement).toBe(field());
    expect(field().value).toBe('');
    await user.keyboard('Second{Enter}');
    await waitFor(() => {
      expect(column('Title').slice(-3)).toEqual(['First', 'Second', '']);
    });
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(grid());
    expect(undoLabel(app)).toBe('command.object.create');
  });

  it.each(['button', 'menu', 'keys'])('can be begun with the %s', async (way) => {
    const { app, user } = await start();
    if (way === 'button') await user.click(button('New element'));
    else if (way === 'menu') act(() => void app.actions.run('object.new-element'));
    else await user.keyboard('{Control>}n{/Control}');
    await user.keyboard('Vibration motor{Tab}');
    await waitFor(() => {
      expect(objects(app, 'element').map(({ title }) => title)).toContain('Vibration motor');
    });
    // It goes on in the new row.
    const made = objects(app, 'element').find(({ title }) => title === 'Vibration motor');
    await waitFor(() => {
      expect(state(app).selection).toEqual([made?.id]);
    });
  });

  it('comes back with the reason if its title is refused', async () => {
    const { user } = await start();
    await user.click(button('New element'));
    await user.click(screen.getByRole('textbox', { name: 'Title' }));
    await user.paste('x'.repeat(201));
    await user.keyboard('{Enter}');
    expect((await screen.findByRole('alert')).textContent).toBe('Use 200 characters or fewer.');
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Title' }).value).toHaveLength(
      201,
    );
  });

  it('that a filter hides at once is told', async () => {
    const { app, user } = await start();
    await run(app, 'object.create', {
      type: 'view',
      title: 'Assemblies',
      props: {
        kind: 'table',
        target: 'element',
        columns: [{ field: 'key' }],
        filter: [{ field: 'props.label', op: 'eq', value: 'Assembly' }],
      },
    });
    await pickFromMenu(user, 'All elements', 'Assemblies');
    await user.click(button('New element'));
    await user.keyboard('Motor{Enter}');
    expect(await screen.findByText('Created “Motor”.')).toBeTruthy();
  });

  it('has an invitation where there is none yet', async () => {
    const files = { ...loadSampleProject() };
    files['data/functions.jsonl'] = '';
    files['data/links.jsonl'] = '';
    await start({ files, page: 'Functions' });
    expect(screen.getByText('No functions yet')).toBeTruthy();
    expect(screen.getByText('Type a title in the last row to add one.')).toBeTruthy();
    expect(lastRow()).toBeTruthy();
  });
});

describe('the selection', () => {
  const selectedKeys = (app: App) =>
    state(app).selection.map((id) => {
      const object = state(app).graph.object(id);
      return object && keyOf(object);
    });

  it('is one with the rest of the window', async () => {
    const { app, user } = await start();
    await user.click(cell('EL-003', 'Title'));
    expect(selectedKeys(app)).toEqual(['EL-003']);
    act(() => {
      session(app).select([byKey(app, 'EL-010').id]);
    });
    expect(cell('EL-010', 'Title').parentElement?.getAttribute('aria-selected')).toBe('true');
    expect(cell('EL-003', 'Title').parentElement?.getAttribute('aria-selected')).toBe('false');
    // The cursor has gone along.
    expect(current()?.parentElement).toBe(cell('EL-010', 'Key').parentElement);
  });

  it('grows with Shift and with Ctrl', async () => {
    const { app, user } = await start();
    await user.click(cell('EL-003', 'Title'));
    await user.keyboard('{Shift>}');
    await user.click(cell('EL-005', 'Title'));
    await user.keyboard('{/Shift}');
    expect(selectedKeys(app)).toEqual(['EL-003', 'EL-004', 'EL-005']);
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(selectedKeys(app)).toEqual(['EL-003', 'EL-004', 'EL-005', 'EL-006']);
    await user.keyboard('{Shift>}{ArrowUp}{ArrowUp}{/Shift}');
    expect(selectedKeys(app)).toEqual(['EL-003', 'EL-004']);
    await user.keyboard('{Control>}');
    await user.click(cell('EL-008', 'Title'));
    await user.click(cell('EL-003', 'Title'));
    await user.keyboard('{/Control}');
    expect(selectedKeys(app)).toEqual(['EL-004', 'EL-008']);
    await user.keyboard('{Control>}a{/Control}');
    expect(state(app).selection).toHaveLength(objects(app, 'element').length);
  });

  it('means no object in the head and in the last row, so that Delete finds none', async () => {
    const { app, user } = await start();
    const remove = vi.fn();
    app.actions.register('object.delete', { run: remove });
    await user.click(cell('EL-001', 'Title'));
    await user.keyboard('{ArrowUp}{Delete}');
    await user.keyboard('{Control>}{End}{/Control}{ArrowDown}{Delete}');
    expect(remove).not.toHaveBeenCalled();
    await user.keyboard('{ArrowUp}{Delete}');
    expect(remove).toHaveBeenCalledOnce();
  });

  it('means no object in the row of a group either', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    const remove = vi.fn();
    app.actions.register('object.delete', { run: remove });
    await pickFromMenu(user, 'Group', 'Priority');
    await waitFor(() => {
      expect(groups()).toHaveLength(3);
    });
    await user.click(cell('REQ-001', 'Title'));
    await user.keyboard('{ArrowUp}');
    expect(current()?.textContent).toMatch(/^Priority: Must/);
    // The requirement is still selected, and stays where it is.
    expect(state(app).selection).toEqual([byKey(app, 'REQ-001').id]);
    await user.keyboard('{Delete}');
    expect(remove).not.toHaveBeenCalled();
    await user.keyboard('{ArrowDown}{Delete}');
    expect(remove).toHaveBeenCalledOnce();
  });
});

describe('with the keyboard alone (point 4)', () => {
  it('goes from cell to cell, to both ends and through pages', async () => {
    const { app, user } = await start();
    expect(document.activeElement).toBe(grid());
    await user.keyboard('{ArrowDown}');
    expect(current()).toBe(cell('EL-001', 'Key'));
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(current()).toBe(cell('EL-002', 'Title'));
    await user.keyboard('{End}');
    expect(current()).toBe(cell('EL-002', 'Mass'));
    await user.keyboard('{Home}');
    expect(current()).toBe(cell('EL-002', 'Key'));
    await user.keyboard('{Control>}{End}{/Control}');
    expect(current()).toBe(cell('EL-022', 'Key'));
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(current()).toBe(cell('EL-001', 'Key'));
    await user.keyboard('{PageDown}');
    expect(current()?.textContent).toBe('New element');
    await user.keyboard('{PageUp}');
    expect(state(app).selection).toEqual([byKey(app, 'EL-001').id]);
  });

  it('uses the keys of a Mac there', async () => {
    const { user } = await start({ system: 'mac' });
    await user.keyboard('{ArrowDown}{Meta>}{ArrowDown}{/Meta}');
    expect(current()).toBe(cell('EL-022', 'Key'));
    await user.keyboard('{Meta>}{ArrowUp}{/Meta}');
    expect(current()).toBe(cell('EL-001', 'Key'));
  });

  it('sorts and changes the width in the head', async () => {
    const { app, user } = await start();
    await user.keyboard('{ArrowDown}{ArrowRight}{ArrowUp}');
    expect(current()).toBe(screen.getByRole('columnheader', { name: 'Title' }));
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(current()?.getAttribute('aria-sort')).toBe('ascending');
    });
    const { rev } = state(app);
    // Pressed for long, it is still one change.
    await user.keyboard('{Shift>}{ArrowRight>3/}{/Shift}');
    await waitFor(() => {
      expect(state(app).rev).toBe(rev + 1);
    });
    const view = firstView(app, 'element');
    expect(view && propsOf(view)['columns']).toContainEqual({
      field: 'title',
      width: tokens['size.table.column.title'] + 3 * tokens['space.4'],
    });
    await user.keyboard('{ArrowDown}');
    expect(current()?.getAttribute('role')).toBe('gridcell');
  });

  it('opens and closes groups', async () => {
    const { app, user } = await start({ page: 'Requirements' });
    await pickFromMenu(user, 'Group', 'Priority');
    await waitFor(() => {
      expect(groups()).toHaveLength(3);
    });
    const all = rows().length;
    act(() => {
      grid().focus();
    });
    await user.keyboard('{ArrowDown}');
    expect(current()?.textContent).toMatch(/^Priority: Must/);
    await user.keyboard('{ArrowLeft}');
    expect(rows().length).toBeLessThan(all);
    await user.keyboard('{ArrowRight}');
    expect(rows()).toHaveLength(all);
    await user.keyboard('{Enter}');
    expect(rows().length).toBeLessThan(all);
    expect(state(app).selection).toEqual([]);
  });

  it('makes objects in the last row', async () => {
    const { app, user } = await start();
    await user.keyboard('{ArrowDown}{Control>}{End}{/Control}{ArrowDown}Motor{Enter}{Escape}');
    await waitFor(() => {
      expect(objects(app, 'element').map(({ title }) => title)).toContain('Motor');
    });
  });

  it('goes on beside a row that was deleted', async () => {
    const { app, user } = await start();
    await user.click(cell('EL-020', 'Title'));
    await run(app, 'object.delete', { ids: [byKey(app, 'EL-020').id] });
    await user.keyboard('{ArrowDown}');
    expect(current()).toBe(cell('EL-021', 'Title'));
  });

  it('reaches every control of the bar with Tab', async () => {
    const { user } = await start();
    button('All elements').focus();
    const names: string[] = [];
    for (let step = 0; step < 6; step++) {
      await user.tab();
      const { activeElement } = document;
      names.push(activeElement?.getAttribute('aria-label') ?? activeElement?.textContent ?? '');
    }
    expect(names).toEqual([
      'Add filter',
      'Find in this table',
      'Group',
      'Columns',
      'New element',
      'All elements',
    ]);
    expect(document.activeElement).toBe(grid());
  });

  it('renames with the action of the menu, in the cell of the title', async () => {
    const { app, user } = await start();
    await user.click(cell('EL-002', 'Mass'));
    act(() => void app.actions.run('object.rename'));
    await user.keyboard('Board{Enter}');
    await waitFor(() => {
      expect(byKey(app, 'EL-002').title).toBe('Board');
    });
  });
});

describe('a hidden module (T9)', () => {
  it('takes its objects out of cells and leaves their number', async () => {
    const { app, user } = await start({ page: 'Functions' });
    await run(app, 'object.update', {
      id: byKey(app, 'FN-001').id,
      patch: { props: { source: byKey(app, 'REQ-001').id } },
    });
    await user.click(button('Columns'));
    await user.click(await screen.findByRole('checkbox', { name: 'source' }));
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(column('source')[0]).toBe('REQ-001Playback time of at least 20 hours');
    });
    await run(app, 'project.setModules', { hidden: ['requirements'] });
    await waitFor(() => {
      expect(column('source')[0]).toBe('1 hidden');
    });
    // It is no fault that the object cannot be seen.
    expect(document.querySelector('.field-raw--faulty')).toBeNull();
    await run(app, 'project.setModules', { hidden: [] });
    await waitFor(() => {
      expect(column('source')[0]).toContain('REQ-001');
    });
  });

  it('never names its objects: not in groups, not in the search, a condition or the order', async () => {
    const { app, user } = await start({ page: 'Functions' });
    const point = (key: string, to: string) =>
      run(app, 'object.update', {
        id: byKey(app, key).id,
        patch: { props: { source: byKey(app, to).id } },
      });
    // By title, REQ-001 "Playback …" stands behind REQ-002 "Battery …".
    await point('FN-001', 'REQ-001');
    await point('FN-002', 'REQ-002');
    const view = (title: string, more: JsonObject) =>
      run(app, 'object.create', {
        type: 'view',
        title,
        props: {
          kind: 'table',
          target: 'function',
          columns: [{ field: 'key' }, { field: 'title' }, { field: 'props.source' }],
          ...more,
        },
      });
    await view('Grouped', { group: 'props.source' });
    const filter = (value: string) => ({
      filter: [{ field: 'props.source', op: 'contains', value }],
    });
    await view('Named', filter('Playback'));
    await view('Counted', filter('hidden'));
    await view('Ordered', { sort: [{ field: 'props.source', dir: 'desc' }] });
    await run(app, 'project.setModules', { hidden: ['requirements'] });

    await pickFromMenu(user, 'All functions', 'Grouped');
    await waitFor(() => {
      // Both are the same for the user, so they stand together.
      expect(groups()).toEqual(['source: 1 hidden2', 'source: None5']);
    });
    await user.keyboard('{Control>}f{/Control}');
    const field = await screen.findByRole('textbox', { name: 'Find in this table' });
    for (const text of ['Playback', 'REQ-00']) {
      await user.clear(field);
      await user.type(field, text);
      expect(screen.getByText('Nothing found')).toBeTruthy();
    }
    await user.clear(field);
    await user.type(field, '1 hidden');
    expect(column('Key')).toEqual(['FN-001', 'FN-002']);
    await user.keyboard('{Escape}');

    await pickFromMenu(user, 'Grouped', 'Named');
    expect(await screen.findByText('Nothing matches the filter')).toBeTruthy();
    await pickFromMenu(user, 'Named', 'Counted');
    await waitFor(() => {
      expect(column('Key')).toEqual(['FN-001', 'FN-002']);
    });
    await pickFromMenu(user, 'Counted', 'Ordered');
    await waitFor(() => {
      // Nothing tells the two apart: they keep the order in which they were made.
      expect(column('Key').slice(0, 2)).toEqual(['FN-001', 'FN-002']);
    });
    expect(grid().textContent).not.toMatch(/REQ-|Playback time/);
  });
});
