import type { BrowserWindow } from 'electron';

export interface ShowWindowOptions {
  readonly windows: () => readonly Pick<
    BrowserWindow,
    'isMinimized' | 'restore' | 'show' | 'focus'
  >[];
  readonly open: () => Promise<unknown>;
  readonly onError: (error: unknown) => void;
}

/** Something waits for the user: brings the window to the front, or opens it. */
export function showWindow({ windows, open, onError }: ShowWindowOptions): void {
  const [window] = windows();
  if (!window) {
    // The service may hold changes that are not written yet, so this is no reason to end.
    open().catch(onError);
    return;
  }
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}
