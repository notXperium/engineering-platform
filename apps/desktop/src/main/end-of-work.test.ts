import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { endOnlyWhenSaved, type EndOfWork } from './end-of-work.ts';

/** An application as far as its end is concerned: quit() goes the way Electron goes. */
class TestApplication extends EventEmitter {
  readonly windows: EventEmitter[] = [];
  hasEnded = false;

  quit(): void {
    if (!this.#isAllowed(this, 'before-quit')) return;
    if ([...this.windows].every((window) => this.closeWindow(window))) this.hasEnded = true;
  }

  openWindow(): EventEmitter {
    const window = new EventEmitter();
    this.windows.push(window);
    this.emit('browser-window-created', {}, window);
    return window;
  }

  closeWindow(window: EventEmitter): boolean {
    if (!this.#isAllowed(window, 'close')) return false;
    this.windows.splice(this.windows.indexOf(window), 1);
    return true;
  }

  #isAllowed(target: EventEmitter, event: string): boolean {
    let isAllowed = true;
    const prevent = { preventDefault: () => (isAllowed = false) };
    target.emit(event, prevent);
    return isAllowed;
  }
}

function begin(goesOnWithoutWindow: boolean, askWindow?: EndOfWork['askWindow']) {
  const app = new TestApplication();
  const finishing: ((isSaved: boolean) => void)[] = [];
  let stays = 0;
  endOnlyWhenSaved({
    app: app as unknown as EndOfWork['app'],
    goesOnWithoutWindow,
    windows: () => app.windows,
    ...(askWindow && { askWindow }),
    finish: () => new Promise((resolve) => finishing.push(resolve)),
    onStay: () => stays++,
  });
  const finish = async (isSaved: boolean) => {
    finishing.shift()?.(isSaved);
    await new Promise((resolve) => setImmediate(resolve));
  };
  return { app, finishing, finish, stays: () => stays };
}

describe('the application', () => {
  it('ends only after everything is written', async () => {
    const { app, finishing, finish } = begin(true);
    app.openWindow();
    app.quit();
    app.quit();
    expect(finishing).toHaveLength(1);
    expect([app.hasEnded, app.windows.length]).toEqual([false, 1]);
    await finish(true);
    expect([app.hasEnded, app.windows.length]).toEqual([true, 0]);
  });

  it('stays with its window if that fails, and can be ended later', async () => {
    const { app, finish, stays } = begin(true);
    app.openWindow();
    app.quit();
    await finish(false);
    expect([app.hasEnded, app.windows.length, stays()]).toEqual([false, 1, 1]);
    app.quit();
    await finish(true);
    expect(app.hasEnded).toBe(true);
  });

  it('keeps its last window until then where that window ends it', async () => {
    const { app, finish } = begin(false);
    const [first, last] = [app.openWindow(), app.openWindow()];
    expect(app.closeWindow(first)).toBe(true);
    expect(app.closeWindow(last)).toBe(false);
    await finish(false);
    expect(app.windows).toEqual([last]);
    expect(app.closeWindow(last)).toBe(false);
    await finish(true);
    expect([app.hasEnded, app.windows.length]).toEqual([true, 0]);
  });

  it.each([true, false])(
    'writes only after the window has handed over what was typed (goes on without it: %s)',
    async (goesOnWithoutWindow) => {
      const ready: (() => void)[] = [];
      const { app, finishing, finish } = begin(goesOnWithoutWindow, (then) => ready.push(then) > 0);
      const window = app.openWindow();
      if (goesOnWithoutWindow) app.quit();
      else expect(app.closeWindow(window)).toBe(false);
      expect([ready.length, finishing.length]).toEqual([1, 0]);
      // The window does not answer: something was refused, or the user said "Cancel".
      app.quit();
      expect([ready.length, finishing.length, app.hasEnded]).toEqual([2, 0, false]);
      // Every answer counts once.
      for (const then of ready) then();
      expect(finishing).toHaveLength(1);
      await finish(true);
      expect([app.hasEnded, app.windows.length]).toEqual([true, 0]);
    },
  );

  it('ends without an answer if there is no window to ask', async () => {
    const { app, finish } = begin(true, () => false);
    app.quit();
    await finish(true);
    expect(app.hasEnded).toBe(true);
  });

  it('lets the window go where it goes on without one, as on a Mac', () => {
    const { app, finishing } = begin(true);
    expect(app.closeWindow(app.openWindow())).toBe(true);
    expect(finishing).toEqual([]);
  });
});
