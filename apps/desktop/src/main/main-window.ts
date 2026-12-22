import path from 'node:path';
import { BrowserWindow, nativeTheme, screen, shell as system } from 'electron';
import type { WebContents } from 'electron';
import { pageOrigin } from './app-pages.ts';
import { isExternalAddress } from './page-address.ts';
import type { Shell } from './shell.ts';
import { windowOptions } from './window-options.ts';
import type { WindowSettingsFile } from './window-settings.ts';

export interface MainWindowOptions {
  readonly settings: WindowSettingsFile;
  readonly shell: Shell;
  /** Set only while developing. */
  readonly developmentServer?: string | undefined;
}

/** Opens the window, already with the appearance that the user has chosen. */
export async function openMainWindow(options: MainWindowOptions): Promise<BrowserWindow> {
  const { settings, shell, developmentServer } = options;
  const window = new BrowserWindow(
    windowOptions({
      platform: process.platform,
      settings: settings.current,
      workAreas: screen.getAllDisplays().map(({ workArea }) => workArea),
      primary: screen.getPrimaryDisplay().workArea,
      isDark: nativeTheme.shouldUseDarkColors,
      preload: path.join(import.meta.dirname, '../preload/index.cjs'),
    }),
  );
  lockDown(window.webContents);
  shell.attach(window);
  try {
    await window.loadURL(developmentServer ?? `${pageOrigin}/index.html`);
  } catch (error) {
    // An empty window would keep the next one from being opened.
    if (!window.isDestroyed()) window.destroy();
    throw error;
  }
  return window;
}

/** The window stays on its own page. */
function lockDown(contents: WebContents): void {
  contents.on('will-navigate', (event) => {
    event.preventDefault();
  });
  contents.setWindowOpenHandler(({ url }) => {
    if (isExternalAddress(url)) system.openExternal(url).catch(console.error);
    return { action: 'deny' };
  });
}
