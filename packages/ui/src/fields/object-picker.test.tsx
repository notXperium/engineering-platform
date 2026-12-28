// @vitest-environment jsdom
// What the keys do in the choice of an object (docs/design.md, 8.9). Where it is
// used: the graph and the inspector.

import type { ModelObject } from '@platform/core/model';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { SessionProvider } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { completeBrowser } from '../test-browser.ts';
import { ObjectPicker } from './object-picker.tsx';

const objects = ['Mainboard', 'Faceplate', 'Battery'].map((title, index): ModelObject => ({
  id: String(index),
  type: 'element',
  title,
}));
const onPick = vi.fn<(id: string) => void>();
const onClear = vi.fn<() => void>();
const onOpenChange = vi.fn<(open: boolean) => void>();

beforeAll(() => {
  completeBrowser();
  // Without a layout, no row would be drawn.
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(260);
});
beforeEach(() => {
  for (const mock of [onPick, onClear, onOpenChange]) mock.mockClear();
});
afterEach(cleanup);

function start(isClearable: boolean) {
  render(
    <TooltipProvider>
      <SessionProvider value={{} as Session}>
        <ObjectPicker
          open
          onOpenChange={onOpenChange}
          placeholder="Elements"
          objects={objects}
          onPick={onPick}
          {...(isClearable && { onClear })}
        >
          <button type="button">Here</button>
        </ObjectPicker>
      </SessionProvider>
    </TooltipProvider>,
  );
  return userEvent.setup();
}
const input = () => screen.getByRole('combobox');
const marked = () => {
  const [selected, ...others] = screen
    .getAllByRole('option')
    .filter((option) => option.getAttribute('aria-selected') === 'true');
  expect(others).toEqual([]);
  // What screen readers are told is the same.
  expect(input().getAttribute('aria-activedescendant')).toBe(selected?.id ?? null);
  return selected?.textContent;
};

describe('with "None"', () => {
  it('begins with nothing marked, so Enter alone changes nothing and closes', async () => {
    const user = start(true);
    expect(screen.getAllByRole('option')[0]?.textContent).toBe('None');
    expect(marked()).toBeUndefined();
    await user.type(input(), '{Enter}');
    expect(onPick).not.toHaveBeenCalled();
    expect(onClear).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('goes to the first entry with the arrow down, and to the last one with the arrow up', async () => {
    const user = start(true);
    await user.type(input(), '{ArrowDown}');
    expect(marked()).toBe('None');
    await user.type(input(), '{ArrowDown}');
    expect(marked()).toBe('Mainboard');
    await user.type(input(), '{ArrowUp}{Enter}');
    expect(onClear).toHaveBeenCalledOnce();
    cleanup();
    await start(true).type(input(), '{ArrowUp}');
    expect(marked()).toBe('Battery');
  });

  it('marks the first one that was found, and nothing again without a text', async () => {
    const user = start(true);
    await user.type(input(), 'a');
    expect(marked()).toBe('Mainboard');
    await user.clear(input());
    expect(marked()).toBeUndefined();
    await user.type(input(), 'batt{Enter}');
    expect(onPick).toHaveBeenCalledExactlyOnceWith('2');
  });
});

it('without "None" the first entry is marked, and Enter picks it', async () => {
  const user = start(false);
  expect(marked()).toBe('Mainboard');
  await user.type(input(), '{Enter}');
  expect(onPick).toHaveBeenCalledExactlyOnceWith('0');
});
