import type { App, BrowserWindow } from 'electron';

/** How long the window may take to answer. A page that hangs never does. */
export const PATIENCE_MS = 5_000;
/** A second "no" within this time after the first one does not count any more. */
export const AGAIN_MS = 10_000;

export interface EndOfWork {
  readonly app: Pick<App, 'on' | 'quit'>;
  /** Whether the application goes on without a window, as on a Mac. */
  readonly goesOnWithoutWindow: boolean;
  readonly windows: () => readonly unknown[];
  /**
   * Asks the window whether everything typed there is handed over. If not, the
   * window tells the user why. false: there is no window to ask.
   */
  readonly askWindow?: (answer: (isReady: boolean) => void) => boolean;
  /** Has everything written. false if that failed. */
  readonly finish: () => Promise<boolean>;
  /** Called if it failed: the application stays as it is, and so does its window. */
  readonly onStay?: () => void;
}

/**
 * The application ends only when everything is on the disk (06-speicher.md,
 * section 3). Where the last window ends it, that window waits as well. The
 * window is asked before, but it cannot keep the application open: without an
 * answer, or after a second "no" in a row, the service writes what it has, and
 * only if that fails the application stays.
 */
export function endOnlyWhenSaved(work: EndOfWork): void {
  const { app, goesOnWithoutWindow, windows, askWindow, finish, onStay } = work;
  let state: 'working' | 'finishing' | 'finished' = 'working';
  /** The window has said "ready" while the service was writing. */
  let isReadyMeanwhile = false;
  /** What comes after the answer that is awaited. */
  let waiting: { readonly timer: NodeJS.Timeout; goOn: () => void } | undefined;
  let lastNo = -Infinity;

  /** false if there is nobody to ask. */
  const ask = (goOn: () => void): boolean => {
    const isAsked =
      askWindow?.((isReady) => {
        const isAgain = Date.now() - lastNo < AGAIN_MS;
        clearTimeout(waiting?.timer);
        waiting = undefined;
        lastNo = isReady || isAgain ? -Infinity : Date.now();
        if (isReady || isAgain) goOn();
      }) ?? false;
    if (!isAsked) return false;
    // Whoever tries again meanwhile does not have to wait longer.
    if (waiting) waiting.goOn = goOn;
    else {
      const timer = setTimeout(() => {
        const last = waiting;
        waiting = undefined;
        last?.goOn();
      }, PATIENCE_MS);
      waiting = { timer, goOn };
    }
    return true;
  };

  const holdBack = (event: { preventDefault(): void }) => {
    if (state === 'finished') return;
    event.preventDefault();
    if (state === 'working' && !ask(end)) end();
  };
  const end = () => {
    if (state !== 'working') {
      isReadyMeanwhile = true;
      return;
    }
    state = 'finishing';
    isReadyMeanwhile = false;
    finish()
      .then((isSaved) => {
        state = isSaved ? 'finished' : 'working';
        if (isSaved) app.quit();
        else if (isReadyMeanwhile) end();
        else onStay?.();
      })
      .catch((error: unknown) => {
        state = 'working';
        console.error(error);
      });
  };

  app.on('before-quit', holdBack);
  app.on('browser-window-created', (_event, window: BrowserWindow) => {
    let mayClose = false;
    window.on('close', (event) => {
      if (!goesOnWithoutWindow) {
        if (windows().length === 1) holdBack(event);
        return;
      }
      if (mayClose || state !== 'working') return;
      const isAsked = ask(() => {
        mayClose = true;
        if (!window.isDestroyed()) window.close();
      });
      if (isAsked) event.preventDefault();
    });
  });
}
