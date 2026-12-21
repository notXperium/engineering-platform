import path from 'node:path';
import { BrowserWindow, screen, shell } from 'electron';
import type { WebContents } from 'electron';
import { pageOrigin } from './app-pages.ts';
import { isExternalAddress } from './page-address.ts';
import { windowOptions } from './window-options.ts';

/** Opens the window. `developmentServer` is set only while developing. */
export async function openMainWindow(developmentServer?: string): Promise<BrowserWindow> {
  const preload = path.join(import.meta.dirname, '../preload/index.cjs');
  const window = new BrowserWindow(windowOptions(screen.getPrimaryDisplay().workArea, preload));
  lockDown(window.webContents);
  await window.loadURL(developmentServer ?? `${pageOrigin}/index.html`);
  return window;
}

/** The window stays on its own page. */
function lockDown(contents: WebContents): void {
  contents.on('will-navigate', (event) => {
    event.preventDefault();
  });
  contents.setWindowOpenHandler(({ url }) => {
    if (isExternalAddress(url)) shell.openExternal(url).catch(console.error);
    return { action: 'deny' };
  });
}
