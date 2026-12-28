import { describe, expect, it, vi } from 'vitest';
import { showWindow } from './show-window.ts';

const createWindow = (isMinimized = false) => ({
  isMinimized: () => isMinimized,
  restore: vi.fn(),
  show: vi.fn(),
  focus: vi.fn(),
});

describe('something waits for the user', () => {
  it('and the window comes to the front', () => {
    const [open, onError] = [vi.fn(), vi.fn()];
    const window = createWindow();
    showWindow({ windows: () => [window], open, onError });
    expect([window.show, window.focus].map(({ mock }) => mock.calls.length)).toEqual([1, 1]);
    expect(window.restore).not.toHaveBeenCalled();
    const small = createWindow(true);
    showWindow({ windows: () => [small], open, onError });
    expect(small.restore).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
  });

  it('or it is opened, and the application goes on even if that fails', async () => {
    const onError = vi.fn();
    const error = new Error('net::ERR_ABORTED');
    showWindow({ windows: () => [], open: () => Promise.reject(error), onError });
    await vi.waitFor(() => {
      expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    });
  });
});
