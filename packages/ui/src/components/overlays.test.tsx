// @vitest-environment jsdom
import type { ModelObject } from '@platform/core/model';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { completeBrowser } from '../test-browser.ts';
import { tokens } from '../tokens/values.ts';
import { Banner } from './banner.tsx';
import { Button } from './button.tsx';
import { Dialog, isDialogOpen, type DialogProps } from './dialog.tsx';
import { EmptyState } from './empty-state.tsx';
import { TextField } from './field.tsx';
import { ContextMenu, Menu, type MenuItem } from './menu.tsx';
import { HiddenObjects, ObjectRef } from './object-ref.tsx';
import { Popover } from './popover.tsx';
import { thumbOf } from './scroll-area.tsx';
import { Status } from './status.tsx';
import { Tag } from './tag.tsx';
import { Toasts, type ToastProps } from './toast.tsx';
import { TooltipProvider } from './tooltip.tsx';
import { Progress, Waiting } from './waiting.tsx';

beforeAll(completeBrowser);
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const show = (content: React.ReactNode) => {
  render(<TooltipProvider>{content}</TooltipProvider>);
  return userEvent.setup();
};

describe('Menu (8.10)', () => {
  const create = () => {
    const run = vi.fn();
    const entry = (label: string, more: object = {}): MenuItem => ({
      kind: 'action',
      label,
      run: () => {
        run(label, document.activeElement?.textContent);
      },
      ...more,
    });
    const items: readonly MenuItem[] = [
      entry('Open', { shortcut: '↵' }),
      entry('Rename', { disabled: true }),
      { kind: 'separator' },
      {
        kind: 'submenu',
        label: 'Theme',
        items: [entry('Light', { checked: true }), entry('Dark', { checked: false })],
      },
      entry('Delete', { danger: true }),
    ];
    return { run, items };
  };
  const marked = () => document.activeElement?.textContent;

  it('opens with Enter, moves with the arrows past what is off, and runs with Enter', async () => {
    const { run, items } = create();
    const user = show(
      <Menu items={items}>
        <Button label="More" />
      </Menu>,
    );
    await user.tab();
    await user.keyboard('{Enter}');
    expect(marked()).toBe('Open↵');
    await user.keyboard('{ArrowDown}');
    expect(marked()).toBe('Theme');
    await user.keyboard('{ArrowDown}{Enter}');
    // Only after the focus is back where it was.
    await waitFor(() => {
      expect(run).toHaveBeenCalledExactlyOnceWith('Delete', 'More');
    });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('shows what is off instead of hiding it', async () => {
    const { run, items } = create();
    const user = show(
      <Menu items={items}>
        <Button label="More" />
      </Menu>,
    );
    await user.click(screen.getByRole('button'));
    const rename = screen.getByRole('menuitem', { name: 'Rename' });
    expect(rename.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(rename);
    expect(run).not.toHaveBeenCalled();
  });

  it('opens a submenu with the right arrow and closes it with the left one', async () => {
    const { items } = create();
    const user = show(
      <Menu items={items}>
        <Button label="More" />
      </Menu>,
    );
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}{ArrowRight}');
    const light = await screen.findByRole('menuitemcheckbox', { name: 'Light', checked: true });
    expect(light.querySelector('[data-icon="check"]')).toBeTruthy();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Dark', checked: false })).toBeTruthy();
    await user.keyboard('{ArrowLeft}');
    expect(screen.queryByRole('menuitemcheckbox', { name: 'Light' })).toBeNull();
    expect(marked()).toBe('Theme');
  });

  it('jumps to what is typed and closes with Escape', async () => {
    const { run, items } = create();
    const user = show(
      <Menu items={items}>
        <Button label="More" />
      </Menu>,
    );
    await user.tab();
    await user.keyboard('{Enter}d');
    await waitFor(() => {
      expect(marked()).toBe('Delete');
    });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'More' }));
    expect(run).not.toHaveBeenCalled();
  });

  it('opens as a context menu with the right button', async () => {
    const { items } = create();
    show(
      <ContextMenu items={items}>
        <Button label="Row" />
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByRole('button', { name: 'Row' }));
    expect(await screen.findByRole('menuitem', { name: 'Delete' })).toBeTruthy();
  });

  it.each([
    ['MacIntel', 1],
    // Here the browser itself makes the event; a second one would close the menu again.
    ['Win32', 0],
    ['Linux x86_64', 0],
  ])(
    'opens a context menu with Shift+F10 where the browser does not: %s',
    async (platform, count) => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);
      const { items } = create();
      const user = show(
        <ContextMenu items={items}>
          <Button label="Row" />
        </ContextMenu>,
      );
      await user.tab();
      await user.keyboard('{F10}');
      expect(screen.queryAllByRole('menu')).toHaveLength(0);
      await user.keyboard('{Shift>}{F10}{/Shift}');
      expect(screen.queryAllByRole('menu')).toHaveLength(count);
      if (count === 0) return;
      await user.keyboard('{Escape}');
      await waitFor(() => {
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Row' }));
      });
    },
  );

  it('writes no style block into the page, which the content policy would block', async () => {
    const { items } = create();
    const user = show(
      <Menu items={items}>
        <Button label="More" />
      </Menu>,
    );
    await user.click(screen.getByRole('button'));
    expect(document.querySelectorAll('style')).toHaveLength(0);
  });
});

it('Popover takes the focus, closes with Escape and gives it back (8.11)', async () => {
  const user = show(
    <Popover
      title="Add filter"
      trigger={<Button label="Filter" />}
      actions={<Button label="Add" />}
    >
      <TextField label="Value" value="" onCommit={vi.fn()} />
    </Popover>,
  );
  await user.click(screen.getByRole('button', { name: 'Filter' }));
  expect(screen.getByRole('dialog', { name: 'Add filter' })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Value' }));
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filter' }));
  expect(document.querySelectorAll('style')).toHaveLength(0);
});

/** Gives up a sign that is put together from several keys. The key means nothing else then. */
const composeAndEscape = (field: HTMLElement) => {
  const init = { key: 'Escape', isComposing: true, bubbles: true, cancelable: true };
  act(() => {
    field.dispatchEvent(new KeyboardEvent('keydown', init));
  });
};

it('Popover stays when Escape only gives up a sign that is being put together', async () => {
  const onOpenChange = vi.fn();
  const user = show(
    <Popover title="Add filter" trigger={<Button label="Filter" />} {...{ onOpenChange }}>
      <TextField label="Value" value="" onCommit={vi.fn()} />
    </Popover>,
  );
  await user.click(screen.getByRole('button', { name: 'Filter' }));
  onOpenChange.mockClear();
  composeAndEscape(screen.getByRole('textbox', { name: 'Value' }));
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(screen.getByRole('dialog', { name: 'Add filter' })).toBeTruthy();
  await user.keyboard('{Escape}');
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  expect(screen.queryByRole('dialog')).toBeNull();
});

describe('Dialog (8.12)', () => {
  function Example({ children, ...props }: Partial<DialogProps>) {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          {'Behind'}
        </button>
        <Dialog
          title="Delete “Mainboard”?"
          {...props}
          open={isOpen}
          onClose={() => {
            props.onClose?.();
            setIsOpen(false);
          }}
        >
          {children ?? <p>{'Text'}</p>}
        </Dialog>
      </>
    );
  }
  /** Its action leads somewhere else. It goes away as a whole, without fading. */
  function ClosesItself() {
    const [isThere, setIsThere] = useState(false);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setIsThere(true);
          }}
        >
          {'Behind'}
        </button>
        {isThere && (
          <Dialog
            open
            onClose={vi.fn()}
            title="Go there?"
            action={{
              label: 'Go',
              run: () => {
                flushSync(() => {
                  setIsThere(false);
                });
                document.querySelector<HTMLElement>('[aria-label="Other"]')?.focus();
              },
            }}
          >
            <p>{'Text'}</p>
          </Dialog>
        )}
      </>
    );
  }
  const open = async (content: React.ReactNode) => {
    const user = show(content);
    await user.click(screen.getByRole('button', { name: 'Behind' }));
    return user;
  };
  const focused = () => document.activeElement?.textContent;

  it('begins in the first field', async () => {
    await open(
      <Example action={{ label: 'Create project', run: vi.fn() }}>
        <TextField label="Name" value="" onCommit={vi.fn()} />
      </Example>,
    );
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' }));
  });

  it('begins on "Cancel" if it deletes, otherwise on the button that acts', async () => {
    await open(<Example action={{ label: 'Delete element', danger: true, run: vi.fn() }} />);
    expect(focused()).toBe('Cancel');
    cleanup();
    await open(<Example action={{ label: 'Restore backup', run: vi.fn() }} />);
    expect(focused()).toBe('Restore backup');
  });

  it('keeps the focus inside', async () => {
    const user = await open(<Example action={{ label: 'Restore backup', run: vi.fn() }} />);
    const seen = new Set<string | null | undefined>();
    for (let count = 0; count < 7; count++) {
      await user.tab();
      seen.add(document.activeElement?.getAttribute('aria-label') ?? focused());
    }
    expect(seen).toEqual(new Set(['Cancel', 'Restore backup']));
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
  });

  it('shuts off what lies behind it, for the pointer and for screen readers', async () => {
    await open(<Example />);
    expect(document.body.style.pointerEvents).toBe('none');
    const behind = screen.getByText('Behind');
    expect(behind.closest('[aria-hidden="true"]')).toBeTruthy();
    expect(document.querySelector('.scrim')).toBeTruthy();
    expect(document.querySelectorAll('style')).toHaveLength(0);
  });

  it('closes with Escape and with the cross, and gives the focus back', async () => {
    const onClose = vi.fn();
    const user = await open(<Example onClose={onClose} />);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Behind' }));
    });
    await user.keyboard('{Enter}');
    await user.click(screen.getAllByRole('button', { name: 'Close' })[0] as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('stays when Escape only gives up a sign that is being put together', async () => {
    const onClose = vi.fn();
    await open(
      <Example onClose={onClose}>
        <TextField label="Name" value="" onCommit={vi.fn()} />
      </Example>,
    );
    composeAndEscape(screen.getByRole('textbox', { name: 'Name' }));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  describe('while it fades away', () => {
    // The browser of these tests knows no animation, but the name of one is
    // all that the library asks for.
    let style: HTMLStyleElement;
    beforeEach(() => {
      style = document.head.appendChild(document.createElement('style'));
      style.textContent = `
        .dialog, .scrim { animation-name: come }
        .dialog[data-state='closed'], .scrim[data-state='closed'] { animation-name: go }`;
    });
    afterEach(() => {
      style.remove();
    });
    const isFading = () => document.querySelector('.dialog[data-state="closed"]') !== null;
    const endFading = async () => {
      for (const element of document.querySelectorAll('.dialog, .scrim')) {
        const end = new Event('animationend', { bubbles: true });
        fireEvent(element, Object.assign(end, { animationName: 'go' }));
      }
      expect(document.querySelector('.dialog, .scrim')).toBeNull();
      // The library has a timer of its own for the focus.
      await act(() => new Promise((resolve) => setTimeout(resolve)));
    };

    it('no longer counts as open, and the focus is back already', async () => {
      const user = await open(<Example />);
      expect(isDialogOpen()).toBe(true);
      await user.keyboard('{Escape}');
      expect(isFading()).toBe(true);
      expect(isDialogOpen()).toBe(false);
      expect(focused()).toBe('Behind');
    });

    it('does not take the focus from where the user has gone since', async () => {
      const user = await open(
        <>
          <Example />
          <input aria-label="Other" />
        </>,
      );
      await user.keyboard('{Escape}');
      const other = document.querySelector<HTMLElement>('[aria-label="Other"]');
      act(() => {
        other?.focus();
      });
      await endFading();
      expect(document.activeElement).toBe(other);
    });

    it('asks to be closed only once', async () => {
      const onClose = vi.fn();
      const user = await open(<Example onClose={onClose} />);
      await user.keyboard('{Escape}{Escape}');
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('has the focus and counts once more if it opens again', async () => {
      const user = await open(<Example />);
      await user.keyboard('{Escape}');
      expect(isFading()).toBe(true);
      await user.keyboard('{Enter}');
      expect(isFading()).toBe(false);
      expect(isDialogOpen()).toBe(true);
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
      await user.keyboard('{Escape}');
      expect(isDialogOpen()).toBe(false);
      expect(focused()).toBe('Behind');
    });

    it('keeps the keys away as long as another one is open', () => {
      const two = (first: boolean, second: boolean) => (
        <TooltipProvider>
          <Dialog open={first} onClose={vi.fn()} title="First">
            <p>{'Text'}</p>
          </Dialog>
          <Dialog open={second} onClose={vi.fn()} title="Second">
            <p>{'Text'}</p>
          </Dialog>
        </TooltipProvider>
      );
      const { rerender, unmount } = render(two(true, false));
      const seen = [isDialogOpen()];
      for (const [first, second] of [
        [true, true],
        [true, false],
        [true, true],
        [false, true],
        [false, false],
        [false, true],
      ] as const) {
        rerender(two(first, second));
        seen.push(isDialogOpen());
      }
      expect(isFading()).toBe(true);
      unmount();
      seen.push(isDialogOpen());
      expect(seen).toEqual([true, true, true, true, true, false, true, false]);
    });
  });

  it('leaves the focus where the action has put it', async () => {
    const user = await open(
      <>
        <input aria-label="Other" />
        <ClosesItself />
      </>,
    );
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(document.activeElement).toBe(screen.getByLabelText('Other'));
  });

  it('does not close with a click next to it', async () => {
    const onClose = vi.fn();
    await open(<Example onClose={onClose} />);
    fireEvent.pointerDown(document.querySelector('.scrim') as Element);
    fireEvent.click(document.querySelector('.scrim') as Element);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('acts with the main key and Enter from anywhere, unless the action is off', async () => {
    const run = vi.fn();
    const field = <TextField label="Name" value="" onCommit={vi.fn()} />;
    const user = await open(<Example action={{ label: 'Create', run }}>{field}</Example>);
    await user.keyboard('{Meta>}{Enter}{/Meta}');
    expect(run).toHaveBeenCalledOnce();
    cleanup();
    const again = await open(
      <Example action={{ label: 'Create', run, disabled: true }}>{field}</Example>,
    );
    await again.keyboard('{Control>}{Enter}{/Control}');
    expect(run).toHaveBeenCalledOnce();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Create' }).disabled).toBe(true);
  });
});

describe('Toasts (8.13)', () => {
  function Example({ toasts }: { readonly toasts: readonly ToastProps[] }) {
    const [shown, setShown] = useState(toasts);
    return (
      <Toasts
        toasts={shown}
        onClose={(id) => {
          setShown((now) => now.filter((toast) => toast.id !== id));
        }}
      />
    );
  }
  const deleted = (run = vi.fn()): ToastProps => ({
    id: 1,
    kind: 'success',
    text: 'Deleted “Faceplate”.',
    action: { label: 'Undo', run },
  });
  const isShown = () => document.querySelector('.toast') !== null;

  it('goes away by itself', () => {
    vi.useFakeTimers();
    render(
      <TooltipProvider>
        <Example toasts={[deleted()]} />
      </TooltipProvider>,
    );
    act(() => {
      vi.advanceTimersByTime(tokens['motion.duration.toast'] - 100);
    });
    expect(isShown()).toBe(true);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(isShown()).toBe(false);
  });

  it('stays while the pointer is on it', () => {
    vi.useFakeTimers();
    render(
      <TooltipProvider>
        <Example toasts={[deleted()]} />
      </TooltipProvider>,
    );
    fireEvent.pointerMove(document.querySelector('.toast') as Element);
    act(() => {
      vi.advanceTimersByTime(3 * tokens['motion.duration.toast']);
    });
    expect(isShown()).toBe(true);
  });

  it('has a sign for each kind, an action and a cross, and leaves the focus alone', async () => {
    const run = vi.fn();
    const user = show(<Example toasts={[deleted(run), { id: 2, kind: 'refusal', text: 'No.' }]} />);
    expect(document.activeElement).toBe(document.body);
    expect(document.querySelector('.toast--success [data-icon="ok"]')).toBeTruthy();
    expect(document.querySelector('.toast--refusal [data-icon="problem"]')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(run).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(isShown()).toBe(false);
  });
});

it('Banner stays, with the sign of its kind and its actions (8.13)', () => {
  show(
    <Banner kind="problem" text="Not written.">
      <Button label="Try again" />
    </Banner>,
  );
  const banner = screen.getByRole('status');
  expect(banner.className).toBe('banner banner--problem');
  expect(banner.querySelector('[data-icon="problem"]')).toBeTruthy();
  expect(banner.textContent).toBe('Not written.Try again');
});

describe('Waiting (8.20)', () => {
  it('shows nothing until it has taken a while, and then always a word', () => {
    vi.useFakeTimers();
    render(<Waiting word="Opening…" />);
    act(() => {
      vi.advanceTimersByTime(tokens['motion.delay.waiting'] - 1);
    });
    expect(screen.queryByText('Opening…')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('status').textContent).toBe('Opening…');
  });

  it('shows how far something is if that is known', () => {
    render(<Progress text="Reading 120 of 400 objects" value={120} max={400} />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('120');
    expect(document.querySelector<HTMLElement>('.progress__bar')?.style.width).toBe('30%');
  });
});

it('EmptyState has a full form for views and a short one for panels (8.21)', () => {
  render(<EmptyState icon="projects" title="No projects yet" text="Begin." action={<b />} />);
  expect(document.querySelector('.empty--full .icon--lg')).toBeTruthy();
  cleanup();
  render(<EmptyState title="Nothing selected" />);
  expect(document.querySelector('.empty--full, .icon')).toBeNull();
});

describe('Status, Tag and ObjectRef (8.6 to 8.8)', () => {
  const object = { id: 'x', type: 'element', key: 'EL-003', title: 'Mainboard' };
  const element = object as unknown as ModelObject;

  it('Status always has a sign and a word', () => {
    show(<Status tone="attention" icon="warning" word="Incomplete" />);
    const status = document.querySelector('.status--attention');
    expect(status?.textContent).toBe('Incomplete');
    expect(status?.querySelector('svg')).toBeTruthy();
    cleanup();
    show(<Status tone="attention" icon="warning" word="Incomplete" iconOnly />);
    expect(screen.getByRole('img', { name: 'Incomplete' })).toBeTruthy();
  });

  it('Tag has a cross only if it can go', async () => {
    const onRemove = vi.fn();
    const user = show(
      <>
        <Tag text="Software" />
        <Tag text="Mechanical" onRemove={onRemove} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Remove Mechanical' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('ObjectRef shows icon, key and title, and is reached and used by keyboard as a link', async () => {
    const [onSelect, onOpen] = [vi.fn(), vi.fn()];
    const user = show(<ObjectRef object={element} onSelect={onSelect} onOpen={onOpen} />);
    const link = screen.getByRole('button');
    expect(link.textContent).toBe('EL-003Mainboard');
    expect(link.querySelector('[data-icon="element"]')).toBeTruthy();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledOnce();
    await user.dblClick(link);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it.each([
    [{ ...object, props: { disciplines: ['software'] } }, 'software'],
    [{ ...object, props: { disciplines: ['software', 'electronics'] } }, 'element'],
    [{ ...object, type: 'note' }, 'note'],
  ])('ObjectRef of %j has the icon "%s"', (one, icon) => {
    show(<ObjectRef object={one} />);
    expect(document.querySelector(`[data-icon="${icon}"]`)).toBeTruthy();
  });

  it('leaves out a key that is not there, and counts hidden objects', () => {
    show(<ObjectRef object={{ id: 'x', type: 'note', title: 'Idea' }} />);
    expect(document.querySelector('.key')).toBeNull();
    show(<HiddenObjects count={2} />);
    expect(screen.getByText('2 hidden')).toBeTruthy();
  });
});

describe('the grip of the scrollbar (8.16)', () => {
  it('is not there if everything can be seen', () => {
    expect(thumbOf({ seen: 100, whole: 100, offset: 0 })).toBeUndefined();
    expect(thumbOf({ seen: 0, whole: 0, offset: 0 })).toBeUndefined();
  });

  it('is as long as the part that can be seen, but never shorter than its smallest length', () => {
    expect(thumbOf({ seen: 100, whole: 200, offset: 0 })).toEqual({ start: 0, length: 50 });
    expect(thumbOf({ seen: 100, whole: 100_000, offset: 0 })?.length).toBe(
      tokens['size.scrollbar.thumb-min-length'],
    );
  });

  it('reaches the end of its track exactly at the end of the content', () => {
    expect(thumbOf({ seen: 100, whole: 200, offset: 100 })).toEqual({ start: 50, length: 50 });
    const end = thumbOf({ seen: 100, whole: 100_000, offset: 99_900 });
    expect((end?.start ?? 0) + (end?.length ?? 0)).toBe(100);
  });
});
