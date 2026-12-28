// @vitest-environment jsdom
// The context menu of an object against the stand-in service. That it is the
// same in the real graph, table and tree: apps/desktop/e2e/context-menu.test.ts.

import { keyOf, modelFindings, titleOf } from '@platform/core/model';
import type { ModuleUi } from '@platform/extension-api/ui';
import {
  createChannelPair,
  createStandInService,
  loadBrokenProject,
  loadSampleProject,
  referenceContributions,
  type StandInProject,
} from '@platform/testing';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createApp, type App } from '../state/app.ts';
import { useGraph, useSession } from '../state/context.ts';
import { completeBrowser } from '../test-browser.ts';
import { AppWindow } from '../window/app-window.tsx';
import { ObjectMenu } from './object-menu.tsx';
import { useObjectMenu } from './own-entries.ts';

const own = vi.fn<(ids: readonly string[]) => void>();

/** A view with every element, a field, and a place without an object. */
function View() {
  const session = useSession();
  const elements = useGraph().objects('element');
  const functions = useGraph().objects('function');
  const notes = useGraph().objects('note');
  useObjectMenu((ids) =>
    ids.length === 1
      ? [
          {
            kind: 'action',
            label: 'Of this view',
            run: () => {
              own(ids);
            },
          },
        ]
      : [],
  );
  return (
    <ObjectMenu isObject={(target) => target.closest('[data-object]') !== null}>
      <div data-testid="view" tabIndex={0} aria-activedescendant="second">
        <span>Nothing here</span>
        {[...elements, ...functions, ...notes].map((object, index) => (
          <div
            key={object.id}
            data-object=""
            {...(index === 1 && { id: 'second' })}
            onContextMenu={() => {
              if (!session.store.getState().selection.includes(object.id)) {
                session.select([object.id]);
              }
            }}
          >
            {keyOf(object) ?? titleOf(object)}
            {index === 0 && <input aria-label="A field" />}
          </div>
        ))}
      </div>
    </ObjectMenu>
  );
}

const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    navigation: [
      { id: 'n1', area: 'system', title: { key: 'page.system-graph' }, page: 'view', order: 1 },
      { id: 'n2', area: 'system', title: { key: 'page.elements' }, page: 'elements', order: 2 },
    ],
    pages: [
      {
        id: 'view',
        title: { key: 'page.structure' },
        icon: 'view-tree',
        shows: [],
        content: View,
      },
      {
        id: 'elements',
        title: { key: 'page.elements' },
        icon: 'view-table',
        shows: ['element'],
        tableOf: 'element',
      },
    ],
  },
];

let cut: (() => void) | undefined;
beforeAll(completeBrowser);
afterEach(() => {
  cleanup();
  cut?.();
  own.mockClear();
});

async function start(projects: readonly StandInProject[] = [{ files: loadSampleProject() }]) {
  const service = createStandInService({
    projects,
    rules: [{ id: 'kernel', evaluate: modelFindings }],
  });
  const pair = createChannelPair();
  cut = () => {
    pair.close();
  };
  service.serve(pair.service);
  const copyKey = vi.fn();
  const app = createApp({
    channel: pair.client,
    shell: {
      setAppearance: vi.fn(),
      reportMenu: vi.fn(),
      run: vi.fn(),
      copyKey,
      onAppearance: vi.fn(),
      onAction: vi.fn(),
    },
    system: 'windows',
    moduleUis,
    moduleModels: referenceContributions,
  });
  const user = userEvent.setup();
  render(<AppWindow app={app} />);
  await act(async () => {
    const list = await app.client.call('projects.list', null);
    await app.openProject((list.ok && list.result[0]?.id) || '');
  });
  return { app, user, copyKey };
}

const session = (app: App) => {
  const { session: opened } = app.store.getState();
  if (!opened) throw new Error('No project is open');
  return opened;
};
const selection = (app: App) => session(app).store.getState().selection;
const withKey = (app: App, key: string) =>
  session(app).store.getState().graph.objectsWithKey(key)[0]?.id ?? '';
const rightClick = (element: Element) =>
  userEvent.pointer({ keys: '[MouseRight]', target: element });
/** What stands in the menu; "-" is a line, and what is off stands in brackets. */
const entries = () =>
  [...screen.getByRole('menu').children].map((one) => {
    if (one.getAttribute('role') === 'separator') return '-';
    const text = one.querySelector('.menu__text')?.textContent ?? '';
    return one.hasAttribute('data-disabled') ? `(${text})` : text;
  });
const pick = (user: ReturnType<typeof userEvent.setup>, name: string | RegExp) =>
  user.click(within(screen.getByRole('menu')).getByRole('menuitem', { name }));

it('has the entries of the design in its order, those of the view, and "Delete" last', async () => {
  const { app } = await start();
  await rightClick(screen.getByText('EL-005'));
  expect(selection(app)).toEqual([withKey(app, 'EL-005')]);
  expect(entries()).toEqual([
    'Open',
    'Link to',
    '(Show in graph)',
    '-',
    '(Rename)',
    'Copy key',
    '-',
    'Of this view',
    '-',
    '(Delete)',
  ]);
  expect(screen.getByRole('menuitem', { name: /^Open/ }).textContent).toBe('OpenEnter');
});

it('copies the key of one object, and says so', async () => {
  const { user, copyKey } = await start();
  await rightClick(screen.getByText('EL-005'));
  await pick(user, 'Copy key');
  await screen.findByText('Key copied.');
  expect(copyKey).toHaveBeenCalledExactlyOnceWith('EL-005');
});

// A key like these can only come from a file that was changed by hand.
it.each([
  [32, 'Copy key'],
  [33, '(Copy key)'],
])('offers a key of %i characters only if the main process takes it', async (length, entry) => {
  const { app } = await start();
  const key = 'EL-'.padEnd(length, '9');
  const { graph, visible } = session(app).store.getState();
  const object = graph.object(withKey(app, 'EL-005'));
  const changed = graph.with({ putObjects: object ? [{ ...object, key }] : [] });
  act(() => {
    session(app).store.setState({ graph: changed, visible: { ...visible, graph: changed } });
  });
  await rightClick(screen.getByText(key));
  expect(entries()).toContain(entry);
});

it('has no key to copy for a note, and none for several objects', async () => {
  const { app, user } = await start();
  await rightClick(screen.getByText('Case.FCStd needs FreeCAD 0.21'));
  expect(entries()).toContain('(Copy key)');
  await user.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('menu')).toBeNull();
  });
  const several = [withKey(app, 'EL-005'), withKey(app, 'EL-006')];
  act(() => {
    session(app).select(several);
  });
  await rightClick(screen.getByText('EL-006'));
  expect(selection(app)).toEqual(several);
  expect(entries()).toEqual(expect.arrayContaining(['Open', '(Copy key)']));
  expect(entries()).not.toContain('Of this view');
});

it('opens what is on the screen without going to another view', async () => {
  const { app, user } = await start();
  act(() => {
    session(app).frame.setState({ inspector: false });
  });
  await rightClick(screen.getByText('EL-005'));
  await pick(user, /^Open/);
  await waitFor(() => {
    expect(document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone')).toBe(
      'inspector',
    );
  });
  expect(session(app).frame.getState()).toMatchObject({ activeTab: 'view', inspector: true });
});

it('runs an entry of the view with what is selected', async () => {
  const { app, user } = await start();
  await rightClick(screen.getByText('EL-007'));
  await pick(user, 'Of this view');
  await waitFor(() => {
    expect(own).toHaveBeenCalledExactlyOnceWith([withKey(app, 'EL-007')]);
  });
});

it('does not open where no object is, and not over a field', async () => {
  await start();
  await rightClick(screen.getByText('Nothing here'));
  expect(screen.queryByRole('menu')).toBeNull();
  await rightClick(screen.getByRole('textbox', { name: 'A field' }));
  expect(screen.queryByRole('menu')).toBeNull();
});

it('is about the row that the keys are at, when it is asked for with them', async () => {
  const { app } = await start();
  const view = screen.getByTestId('view');
  act(() => {
    view.focus();
  });
  // What the browser makes of Shift+F10 and of the key for menus.
  fireEvent.keyDown(view, { key: 'F10', shiftKey: true });
  fireEvent.contextMenu(view);
  expect(selection(app)).toEqual([withKey(app, 'EL-002')]);
  expect(entries()).toContain('Copy key');
});

it('is the same at a finding, without the entries of the view', async () => {
  const { app, user } = await start([{ files: loadBrokenProject('unknown-field') }]);
  act(() => {
    session(app).frame.setState({ review: true });
  });
  const list = await screen.findByRole('list', { name: 'Review' });
  const [row] = within(list).getAllByRole('listitem');
  if (!row) throw new Error('No finding');
  await rightClick(row);
  expect(selection(app)).toHaveLength(1);
  expect(entries()).toEqual([
    'Open',
    'Link to',
    '(Show in graph)',
    '-',
    '(Rename)',
    'Copy key',
    '-',
    '(Delete)',
  ]);
  // Here "Open" goes to a view that shows the object.
  await pick(user, /^Open/);
  await waitFor(() => {
    expect(session(app).frame.getState().activeTab).toBe('elements');
  });
});
