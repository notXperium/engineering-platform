// @vitest-environment jsdom
// The table for a list, without a project, a session or an object of the model.

import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { completeBrowser } from '../test-browser.ts';
import { ListTable, type ListColumn, type ListTableProps } from './list-table.tsx';

interface Project {
  readonly name: string;
  readonly opened?: string;
  readonly objects?: number;
}
const projects: readonly Project[] = [
  { name: 'Cyberdeck', opened: '2026-12-12 20:31', objects: 23 },
  { name: 'Tangara', opened: '2026-12-21 14:05', objects: 60 },
  { name: 'Weather station' },
];
const open = vi.fn<(project: Project) => void>();
const columns: readonly ListColumn<Project>[] = [
  {
    id: 'name',
    label: 'Name',
    width: 'rest',
    content: (one) => one.name,
    sortBy: (one) => one.name,
  },
  { id: 'opened', label: 'Last opened', content: (one) => one.opened, sortBy: (one) => one.opened },
  {
    id: 'objects',
    label: 'Objects',
    align: 'end',
    width: 90,
    content: (one) => one.objects,
    sortBy: (one) => one.objects,
  },
  {
    id: 'actions',
    onlyActive: true,
    content: (one) => (
      <button
        type="button"
        onClick={() => {
          open(one);
        }}
      >
        {'Open'}
      </button>
    ),
  },
];

function show(more: Partial<ListTableProps<Project>> = {}) {
  const onOpen = vi.fn<(project: Project) => void>();
  open.mockClear();
  render(
    <TooltipProvider>
      <ListTable
        label="Projects"
        items={projects}
        idOf={({ name }) => name}
        columns={columns}
        sort={{ column: 'opened', dir: 'desc' }}
        onOpen={onOpen}
        {...more}
      />
    </TooltipProvider>,
  );
  return { user: userEvent.setup(), onOpen };
}
const grid = () => screen.getByRole('grid');
const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.firstElementChild?.textContent);
const head = (name: string) => screen.getByRole('columnheader', { name });
const selected = () =>
  screen.queryByRole('row', { selected: true })?.firstElementChild?.textContent;

beforeAll(completeBrowser);
afterEach(cleanup);

describe('a list as a table', () => {
  it('shows its rows in the order it is given at the start, empty ones last', () => {
    show();
    expect(names()).toEqual(['Tangara', 'Cyberdeck', 'Weather station']);
    expect(head('Last opened').getAttribute('aria-sort')).toBe('descending');
    expect(head('Objects').className).toContain('table__cell--number');
  });

  it('is sorted with a click on a head: ascending, descending, as the rows came', async () => {
    const { user } = show();
    await user.click(head('Objects'));
    expect(names()).toEqual(['Cyberdeck', 'Tangara', 'Weather station']);
    await user.click(head('Objects'));
    expect(names()).toEqual(['Tangara', 'Cyberdeck', 'Weather station']);
    await user.click(head('Objects'));
    expect(head('Objects').getAttribute('aria-sort')).toBeNull();
    expect(names()).toEqual(projects.map(({ name }) => name));
  });

  it('is gone through and opened with the keys', async () => {
    const { user, onOpen } = show();
    await user.tab();
    expect(document.activeElement).toBe(grid());
    expect(selected()).toBeUndefined();
    await user.keyboard('{ArrowDown}');
    expect(selected()).toBe('Tangara');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(selected()).toBe('Weather station');
    await user.keyboard('{Home}{ArrowDown}{Enter}');
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(projects[0]);
    // The head: from column to column, and Enter sorts.
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowRight}{ArrowRight}{Enter}');
    expect(head('Objects').getAttribute('aria-sort')).toBe('ascending');
    expect(onOpen).toHaveBeenCalledOnce();
    const active = grid().getAttribute('aria-activedescendant') ?? '';
    expect(document.getElementById(active)).toBe(head('Objects'));
    await user.keyboard('{ArrowDown}');
    expect(selected()).toBe('Cyberdeck');
  });

  it('is opened with a double click, but not with one on a button', async () => {
    const { user, onOpen } = show();
    await user.dblClick(screen.getByText('Cyberdeck'));
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(projects[0]);
    const [button] = screen.getAllByRole('button', { name: 'Open' });
    if (!button) throw new Error('No button');
    await user.dblClick(button);
    expect(onOpen).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledWith(projects[1]);
    // Enter on the button is the button, not the row.
    act(() => {
      button.focus();
    });
    open.mockClear();
    await user.keyboard('{Enter}');
    expect(open).toHaveBeenCalledOnce();
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('has the menu of the row, with the pointer and with the keys', async () => {
    const remove = vi.fn<(name: string) => void>();
    const { user } = show({
      menuFor: ({ name }) => [
        {
          kind: 'action',
          label: `Remove ${name}`,
          run: () => {
            remove(name);
          },
        },
      ],
    });
    await user.pointer({ keys: '[MouseRight]', target: screen.getByText('Cyberdeck') });
    await user.click(await screen.findByRole('menuitem', { name: 'Remove Cyberdeck' }));
    await waitFor(() => {
      expect(remove).toHaveBeenCalledExactlyOnceWith('Cyberdeck');
    });
    expect(selected()).toBe('Cyberdeck');
    // Beside the rows there is none.
    await user.pointer({ keys: '[MouseRight]', target: head('Name') });
    expect(screen.queryByRole('menu')).toBeNull();
    act(() => {
      grid().focus();
      grid().dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    });
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem').textContent).toBe('Remove Cyberdeck');
  });

  it('says why it is empty', () => {
    show({ items: [], empty: <p>{'No projects yet'}</p> });
    expect(screen.getByText('No projects yet')).toBeTruthy();
    expect(screen.getAllByRole('row')).toHaveLength(1);
  });
});
