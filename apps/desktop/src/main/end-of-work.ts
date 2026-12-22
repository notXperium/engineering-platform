import type { App, BrowserWindow } from 'electron';
import type { EndTarget } from '../shared/shell-messages.ts';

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
  readonly askWindow?: (target: EndTarget, answer: (isReady: boolean) => void) => boolean;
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
  let timer: NodeJS.Timeout | undefined;
  /**
   * The window has not answered whether the application can end. It may show
   * "Close without saving?", also long after the service has tried to write.
   */
  let isAnswerOpen = false;
  let lastNo = -Infinity;

  /** false if there is nobody to ask. */
  const ask = (): boolean => {
    const isAsked =
      askWindow?.('application', (isReady) => {
        const isAgain = Date.now() - lastNo < AGAIN_MS;
        clearTimeout(timer);
        timer = undefined;
        isAnswerOpen = false;
        lastNo = isReady || isAgain ? -Infinity : Date.now();
        if (isReady || isAgain) end();
      }) ?? false;
    isAnswerOpen = isAsked;
    if (!isAsked) return false;
    // Whoever tries again meanwhile does not have to wait longer.
    timer ??= setTimeout(() => {
      timer = undefined;
      end();
    }, PATIENCE_MS);
    return true;
  };

  const holdBack = (event: { preventDefault(): void }) => {
    if (state === 'finished') return;
    event.preventDefault();
    if (state === 'working' && !ask()) end();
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
    if (goesOnWithoutWindow) closeWhenHandedOver(window);
    else {
      window.on('close', (event) => {
        if (windows().length === 1) holdBack(event);
      });
    }
  });

  /**
   * On a Mac only the window goes, and the service goes on with everything that
   * is not written yet. So nothing has to be written and nothing is given up
   * here; the window only hands over what is being typed. It never goes while a
   * question to the user is open in it.
   */
  const closeWhenHandedOver = (window: BrowserWindow) => {
    let mayClose = false;
    let patience: NodeJS.Timeout | undefined;
    const close = () => {
      if (isAnswerOpen || window.isDestroyed()) return;
      mayClose = true;
      window.close();
    };
    window.on('close', (event) => {
      if (isAnswerOpen) {
        event.preventDefault();
        return;
      }
      if (mayClose || state !== 'working') return;
      const isAsked = askWindow?.('window', (isReady) => {
        clearTimeout(patience);
        if (isReady) close();
      });
      if (!isAsked) return;
      event.preventDefault();
      clearTimeout(patience);
      patience = setTimeout(close, PATIENCE_MS);
    });
    window.on('closed', () => {
      clearTimeout(patience);
      isAnswerOpen = false;
    });
  };
}
