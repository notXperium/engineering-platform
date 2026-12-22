import { homedir } from 'node:os';
import path from 'node:path';
import { appName } from '@platform/texts';
import { app, BrowserWindow, ipcMain, session } from 'electron';
import { servicePortMessage } from '../shared/bridge.ts';
import { pageOrigin, registerPageScheme, servePages } from './app-pages.ts';
import { dataFolder } from './data-folder.ts';
import { openMainWindow } from './main-window.ts';
import { runSelfTest, selfTestFolder } from './self-test.ts';
import { restrictSession } from './session-rules.ts';
import { startService } from './service-process.ts';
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

  const service = startService();
  ipcMain.on(servicePortMessage, (event) => {
    if (event.senderFrame?.origin !== trustedOrigin) return;
    event.sender.postMessage(servicePortMessage, null, [service.connect()]);
  });

  const settings = openWindowSettings(
    dataFolder({
      platform: process.platform,
      home: homedir(),
      environment: process.env,
      appName,
      // Tests start the application with a folder of their own.
      instead:
        testFolder !== undefined || app.commandLine.hasSwitch('user-data-dir')
          ? app.getPath('userData')
          : undefined,
    }),
    console.error,
  );
  const shell = startShell(settings, (origin) => origin === trustedOrigin);
  const windowOptions = { settings, shell, developmentServer };
  const window = await openMainWindow(windowOptions);
  if (testFolder) {
    app.exit((await runSelfTest(window, testFolder)) ? 0 : 1);
    return;
  }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      openMainWindow(windowOptions).catch(stop);
    }
  });
}

function stop(error: unknown): void {
  console.error(error);
  app.exit(2);
}

start().catch(stop);
