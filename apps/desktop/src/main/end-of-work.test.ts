import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AGAIN_MS, endOnlyWhenSaved, PATIENCE_MS, type EndOfWork } from './end-of-work.ts';

/** An application as far as its end is concerned: quit() goes the way Electron goes. */
class TestApplication extends EventEmitter {
  readonly windows: EventEmitter[] = [];
  hasEnded = false;

  quit(): void {
    if (!this.#isAllowed(this, 'before-quit')) return;
    if ([...this.windows].every((window) => this.closeWindow(window))) this.hasEnded = true;
  }

  openWindow() {
    const window = Object.assign(new EventEmitter(), {
      close: () => this.closeWindow(window),
      isDestroyed: () => !this.windows.includes(window),
    });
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
    for (let count = 0; count < 5; count++) await Promise.resolve();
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

describe('the window is asked first', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  /** `isMac`: the application goes on without a window. */
  const beginAsking = (isMac: boolean) => {
    const answers: ((isReady: boolean) => void)[] = [];
    /** What the window was asked about, and its answers to the question about itself. */
    const asked: string[] = [];
    const ofWindow: ((isReady: boolean) => void)[] = [];
    const all = begin(isMac, (target, answer) => {
      asked.push(target);
      return (target === 'window' ? ofWindow : answers).push(answer) > 0;
    });
    const window = all.app.openWindow();
    return {
      ...all,
      window,
      asked,
      answers,
      answer: (isReady: boolean) => answers.at(-1)?.(isReady),
      answerOfWindow: (isReady: boolean) => ofWindow.at(-1)?.(isReady),
    };
  };

  it.each([true, false])('and nothing is written before it is ready (Mac: %s)', async (isMac) => {
    const { app, window, finishing, finish, answers, answer } = beginAsking(isMac);
    if (isMac) app.quit();
    else expect(app.closeWindow(window)).toBe(false);
    expect([answers.length, finishing.length]).toEqual([1, 0]);
    answer(true);
    // Every answer counts once.
    answer(true);
    expect(finishing).toHaveLength(1);
    await finish(true);
    expect([app.hasEnded, app.windows.length]).toEqual([true, 0]);
  });

  it('but not for ever: without an answer the application goes on after a while', async () => {
    const { app, finishing, finish } = beginAsking(false);
    app.quit();
    vi.advanceTimersByTime(PATIENCE_MS - 1);
    // Asking again does not make it wait longer.
    app.quit();
    expect(finishing).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(finishing).toHaveLength(1);
    await finish(true);
    expect(app.hasEnded).toBe(true);
  });

  it('an answer that comes later still counts, if nothing could be written until then', async () => {
    const { app, finishing, finish, answer, stays } = beginAsking(false);
    app.quit();
    vi.advanceTimersByTime(PATIENCE_MS);
    // The user reads the question meanwhile. Then he gives the changes up.
    answer(true);
    await finish(false);
    expect([finishing.length, stays()]).toEqual([1, 0]);
    await finish(true);
    expect(app.hasEnded).toBe(true);
  });

  it('"no" keeps the application open, and the waiting is over', async () => {
    const { app, finishing, answer } = beginAsking(false);
    app.quit();
    answer(false);
    vi.advanceTimersByTime(10 * PATIENCE_MS);
    expect([finishing.length, app.hasEnded]).toEqual([0, false]);
    // Much later it is a new "no": the user has not seen its reason yet.
    app.quit();
    answer(false);
    expect(finishing).toHaveLength(0);
    await Promise.resolve();
  });

  it('a second "no" shortly after the first does not hold it any more', async () => {
    const { app, finishing, finish, answer, stays } = beginAsking(false);
    app.quit();
    answer(false);
    vi.advanceTimersByTime(AGAIN_MS - 1);
    app.quit();
    answer(false);
    // It only writes. If that fails, the application stays all the same.
    expect(finishing).toHaveLength(1);
    await finish(false);
    expect([app.hasEnded, stays()]).toEqual([false, 1]);
  });

  describe('on a Mac, when only the window is closed', () => {
    it('it is asked about itself, closes once it is ready, and the application goes on', () => {
      const { app, window, finishing, asked, answerOfWindow } = beginAsking(true);
      expect(app.closeWindow(window)).toBe(false);
      expect(asked).toEqual(['window']);
      answerOfWindow(true);
      expect([app.windows.length, finishing.length, app.hasEnded]).toEqual([0, 0, false]);
    });

    it('it closes after a while if it hangs', () => {
      const { app, window } = beginAsking(true);
      app.closeWindow(window);
      vi.advanceTimersByTime(PATIENCE_MS);
      expect(app.windows).toHaveLength(0);
    });

    it('it stays with every "no", also with a second one: a question may be open', () => {
      const { app, window, answerOfWindow } = beginAsking(true);
      for (let count = 0; count < 3; count++) {
        expect(app.closeWindow(window)).toBe(false);
        answerOfWindow(false);
        vi.advanceTimersByTime(PATIENCE_MS);
      }
      expect(app.windows).toHaveLength(1);
    });

    it('it is not closed under the question whether the application ends', async () => {
      const { app, window, asked, answer, finish, stays } = beginAsking(true);
      app.quit();
      vi.advanceTimersByTime(PATIENCE_MS);
      await finish(false);
      expect(stays()).toBe(1);
      // The user still reads "Close without saving?".
      expect(app.closeWindow(window)).toBe(false);
      vi.advanceTimersByTime(10 * PATIENCE_MS);
      expect([app.windows.length, asked]).toEqual([1, ['application']]);
      // After "Cancel", the window can be closed like any other.
      answer(false);
      app.closeWindow(window);
      expect(asked).toEqual(['application', 'window']);
    });

    it('it is not closed either if that question comes just after the click', () => {
      const { app, window, answerOfWindow } = beginAsking(true);
      app.closeWindow(window);
      app.quit();
      answerOfWindow(true);
      vi.advanceTimersByTime(PATIENCE_MS);
      expect(app.windows).toHaveLength(1);
    });
  });
});
