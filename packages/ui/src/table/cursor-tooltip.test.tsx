// @vitest-environment jsdom
// All of a shortened text while the keys rest on it (docs/design.md, 8.11).

import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { completeBrowser } from '../test-browser.ts';
import { tokens } from '../tokens/values.ts';
import { CursorTooltip } from './cursor-tooltip.tsx';

const DELAY = tokens['motion.delay.tooltip'];
const texts: Readonly<Record<string, string>> = {
  a: 'A long text that does not fit',
  b: 'Another one that is too long',
  short: 'Short',
};

completeBrowser();
beforeEach(() => {
  vi.useFakeTimers();
  // There is no layout here: what is longer than 10 letters does not fit.
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(10);
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.textContent.length;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function Table({ cursor, isOn = true }: { readonly cursor: string; readonly isOn?: boolean }) {
  return (
    <TooltipProvider>
      <div role="grid" tabIndex={0} aria-activedescendant={cursor} aria-label="Table">
        {Object.entries(texts).map(([id, text]) => (
          <div key={id} id={id} role="gridcell">
            <span className="shortened">{text}</span>
          </div>
        ))}
      </div>
      <CursorTooltip target={cursor} isOn={isOn} />
    </TooltipProvider>
  );
}
const start = (cursor: string) => {
  const view = render(<Table cursor={cursor} />);
  view.getByRole('grid').focus();
  /** An arrow key: it closes the tooltip, and the cursor goes on. */
  const go = (to: string) => {
    act(() => {
      view.getByRole('grid').dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
    });
    view.rerender(<Table cursor={to} />);
  };
  return { ...view, go };
};
const wait = (time: number) => {
  act(() => {
    vi.advanceTimersByTime(time);
  });
};
/** The library repeats the text in a hidden place, to be read aloud. */
const shown = () => {
  const [node] = document.querySelector('.tooltip[data-state$="open"]')?.childNodes ?? [];
  return node?.textContent;
};

describe('the tooltip of the cell with the cursor', () => {
  it('comes after a rest, and only for a text that does not fit', () => {
    const { go } = start('a');
    wait(DELAY - 1);
    expect(shown()).toBeUndefined();
    wait(1);
    expect(shown()).toBe(texts['a']);
    go('short');
    expect(shown()).toBeUndefined();
    wait(2 * DELAY);
    expect(shown()).toBeUndefined();
  });

  it('comes at once in the next cell if one was open just before', () => {
    const { go } = start('a');
    wait(DELAY);
    go('b');
    wait(0);
    expect(shown()).toBe(texts['b']);
    // Not any more after a while without one.
    go('short');
    wait(DELAY);
    go('a');
    wait(DELAY - 1);
    expect(shown()).toBeUndefined();
    wait(1);
    expect(shown()).toBe(texts['a']);
  });

  it('goes with a key, a click, scrolling, and when the focus goes', () => {
    for (const end of ['keydown', 'pointerdown', 'scroll', 'focusout']) {
      const { unmount } = start('a');
      wait(DELAY);
      expect(shown(), end).toBe(texts['a']);
      act(() => {
        document.body.dispatchEvent(new Event(end, { bubbles: true }));
      });
      expect(shown(), end).toBeUndefined();
      // It does not come back by itself.
      wait(2 * DELAY);
      expect(shown(), end).toBeUndefined();
      unmount();
    }
  });

  it('is only for the keys', () => {
    render(<Table cursor="a" isOn={false} />);
    wait(2 * DELAY);
    expect(shown()).toBeUndefined();
  });
});
