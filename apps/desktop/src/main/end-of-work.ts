import type { App, BrowserWindow } from 'electron';

export interface EndOfWork {
  readonly app: Pick<App, 'on' | 'quit'>;
  /** Whether the application goes on without a window, as on a Mac. */
  readonly goesOnWithoutWindow: boolean;
  readonly windows: () => readonly unknown[];
  /**
   * Asks the window whether everything typed there is handed over, and calls
   * `then` once it is. If not, the window tells the user, and the application
   * goes on. false: there is no window to ask.
   */
  readonly askWindow?: (then: () => void) => boolean;
  /** Has everything written. false if that failed. */
  readonly finish: () => Promise<boolean>;
  /** Called if it failed: the application stays as it is, and so does its window. */
  readonly onStay?: () => void;
}

/**
 * The application ends only when everything is on the disk (06-speicher.md,
 * section 3). Where the last window ends it, that window waits as well.
 */
export function endOnlyWhenSaved(work: EndOfWork): void {
  const { app, goesOnWithoutWindow, windows, askWindow, finish, onStay } = work;
  let state: 'working' | 'finishing' | 'finished' = 'working';

  const holdBack = (event: { preventDefault(): void }) => {
    if (state === 'finished') return;
    event.preventDefault();
    if (state === 'finishing') return;
    if (!askWindow?.(end)) end();
  };
  const end = () => {
    if (state !== 'working') return;
    state = 'finishing';
    finish()
      .then((isSaved) => {
        state = isSaved ? 'finished' : 'working';
        if (isSaved) app.quit();
        else onStay?.();
      })
      .catch((error: unknown) => {
        state = 'working';
        console.error(error);
      });
  };

  app.on('before-quit', holdBack);
  app.on('browser-window-created', (_event, window: BrowserWindow) => {
    window.on('close', (event) => {
      if (!goesOnWithoutWindow && windows().length === 1) holdBack(event);
    });
  });
}
