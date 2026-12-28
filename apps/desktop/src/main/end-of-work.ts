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
 *
 * Every try goes the same way from the beginning:
 *
 *   working -> (the window is asked) -> writing -> leaving -> the end
 *      ^------------- "no" -------------|            |
 *      ^------------- not written ------|            |
 *      ^------------- stopped by something else -----|
 *
 * The service closes its projects when it has written everything, so from
 * "leaving" nothing in here leads back: also a window that hangs, or that still
 * shows a question, closes then.
 */
export function endOnlyWhenSaved(work: EndOfWork): void {
  const { app, goesOnWithoutWindow, windows, askWindow, finish, onStay } = work;
  let phase: 'working' | 'writing' | 'leaving' = 'working';
  /** The next "before-quit" comes from here. Every other one is a new try. */
  let isOwnQuit = false;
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
        if (isReady || isAgain) write();
      }) ?? false;
    isAnswerOpen = isAsked;
    if (!isAsked) return false;
    // Whoever tries again meanwhile does not have to wait longer.
    timer ??= setTimeout(() => {
      timer = undefined;
      write();
    }, PATIENCE_MS);
    return true;
  };

  const write = () => {
    if (phase !== 'working') {
      isReadyMeanwhile = true;
      return;
    }
    phase = 'writing';
    isReadyMeanwhile = false;
    finish()
      .then((isSaved) => {
        phase = isSaved ? 'leaving' : 'working';
        if (isSaved) {
          isOwnQuit = true;
          app.quit();
        } else if (isReadyMeanwhile) write();
        else onStay?.();
      })
      .catch((error: unknown) => {
        phase = 'working';
        console.error(error);
      });
  };

  const holdBack = (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (phase === 'working' && !ask()) write();
  };

  app.on('before-quit', (event) => {
    if (isOwnQuit) {
      isOwnQuit = false;
      return;
    }
    // Something has stopped the end before. What was written then says nothing
    // about what has been done since.
    if (phase === 'leaving') phase = 'working';
    holdBack(event);
  });
  app.on('browser-window-created', (_event, window: BrowserWindow) => {
    if (goesOnWithoutWindow) closeWhenHandedOver(window);
    else {
      window.on('close', (event) => {
        if (phase !== 'leaving' && windows().length === 1) holdBack(event);
      });
    }
  });

  /**
   * On a Mac only the window goes, and the service goes on with everything that
   * is not written yet. So nothing has to be written and nothing is given up
   * here; the window only hands over what is being typed. While the application
   * is about to end, the window waits for that: a question to the user may be
   * open in it.
   */
  const closeWhenHandedOver = (window: BrowserWindow) => {
    /** The next "close" comes from here. */
    let isOwnClose = false;
    let patience: NodeJS.Timeout | undefined;
    const isEnding = () => isAnswerOpen || phase === 'writing';
    const close = () => {
      if (isEnding() || window.isDestroyed()) return;
      isOwnClose = true;
      window.close();
    };
    window.on('close', (event) => {
      if (phase === 'leaving') return;
      if (isEnding()) {
        event.preventDefault();
        return;
      }
      if (isOwnClose) {
        isOwnClose = false;
        return;
      }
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
