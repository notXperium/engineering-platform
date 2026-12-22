import path from 'node:path';
import { appName } from '@platform/texts';
import { app, BrowserWindow, ipcMain, session } from 'electron';
import { servicePortMessage } from '../shared/bridge.ts';
import { pageOrigin, registerPageScheme, servePages } from './app-pages.ts';
import { currentDataFolder } from './data-folder.ts';
import { endOnlyWhenSaved } from './end-of-work.ts';
import { openMainWindow } from './main-window.ts';
import { runSelfTest, selfTestFolder } from './self-test.ts';
import { restrictSession } from './session-rules.ts';
import { startService } from './service-process.ts';
import { showWindow } from './show-window.ts';
import { startShell } from './shell.ts';
import { openWindowSettings } from './window-settings.ts';

const developmentServer = app.isPackaged ? undefined : process.env['ELECTRON_RENDERER_URL'];
const trustedOrigin = developmentServer ? new URL(developmentServer).origin : pageOrigin;
const testFolder = selfTestFolder(process.argv);

app.setName(appName);
// The self-test must not touch the data of the user.
if (testFolder) app.setPath('userData', path.join(testFolder, 'user-data'));
registerPageScheme();

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

async function start(): Promise<void> {
  await app.whenReady();
  servePages(session.defaultSession);
  restrictSession(session.defaultSession);

  const dataFolder = currentDataFolder(app, testFolder !== undefined);
  const service = startService(dataFolder);
  app.on('browser-window-focus', () => {
    service.windowFocused();
  });
  ipcMain.on(servicePortMessage, (event) => {
    if (event.senderFrame?.origin !== trustedOrigin) return;
    event.sender.postMessage(servicePortMessage, null, [service.connect()]);
  });

  const settings = openWindowSettings(dataFolder, console.error);
  const shell = startShell(settings, (origin) => origin === trustedOrigin);
  const windowOptions = { settings, shell, developmentServer };
  const show = () => {
    showWindow({
      windows: () => BrowserWindow.getAllWindows(),
      open: () => openMainWindow(windowOptions),
      onError: console.error,
    });
  };
  endOnlyWhenSaved({
    app,
    goesOnWithoutWindow: process.platform === 'darwin',
    windows: () => BrowserWindow.getAllWindows(),
    askWindow: (target, answer) => shell.askToEnd(target, answer),
    finish: () => service.finish(),
    onStay: show,
  });
  const window = await openMainWindow(windowOptions);
  if (testFolder) {
    app.exit((await runSelfTest(window, testFolder)) ? 0 : 1);
    return;
  }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) show();
  });
}

function stop(error: unknown): void {
  console.error(error);
  app.exit(2);
}

start().catch(stop);
