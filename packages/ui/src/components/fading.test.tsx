// @vitest-environment jsdom
// Whether a menu or a popover is open, and what is told about it. The steps are
// those in which the library behind them differs from the simplest way to do it.

import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useOpen } from './fading.tsx';

afterEach(cleanup);

/** Calls these one after the other before anything is drawn anew. */
function run(open: boolean | undefined, ...steps: readonly boolean[]) {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  const { result } = renderHook(() => useOpen(open, onOpenChange));
  const call = (...now: readonly boolean[]) => {
    act(() => {
      const [, setOpen] = result.current;
      for (const step of now) setOpen(step);
    });
  };
  call(...steps);
  return { result, call, told: () => onOpenChange.mock.calls.map(([isOpen]) => isOpen) };
}

describe('without anybody outside who keeps it', () => {
  it.each<[string, readonly boolean[], readonly boolean[], boolean]>([
    ['open', [true], [true], true],
    ['closed, as it was', [false], [], false],
    ['open twice', [true, true], [true], true],
    ['open and closed at once', [true, false], [], false],
    ['open, closed, open', [true, false, true], [true], true],
  ])('tells only what has become of it: %s', (_, steps, told, isOpen) => {
    const { result, told: heard } = run(undefined, ...steps);
    expect(heard()).toEqual(told);
    expect(result.current[0]).toBe(isOpen);
  });

  it('tells every change after the next picture', () => {
    const { result, call, told } = run(undefined, true);
    call(false, false);
    call(true, false);
    call(true);
    expect(told()).toEqual([true, false, true]);
    expect(result.current[0]).toBe(true);
  });
});

describe('with somebody outside who keeps it', () => {
  it('asks him for every other state, and changes nothing by itself', () => {
    const { result, told } = run(true, false, true);
    expect(told()).toEqual([false]);
    expect(result.current[0]).toBe(true);
  });
});
