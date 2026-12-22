// Who may talk to the main process, and what it does then. Electron itself is
// replaced; the real one is tested at the built application (e2e/app.test.ts).

import type { BrowserWindow } from 'electron';
import { beforeEach, expect, it, vi } from 'vitest';
import { shellMessage } from '../shared/bridge.ts';
import { startShell } from './shell.ts';
import type { WindowSettings } from './window-settings.ts';

type Receive = (event: { sender: unknown; senderFrame: unknown }, message: unknown) => void;

const electron = vi.hoisted(() => ({
  listeners: new Map<string, unknown>(),
  writeText: vi.fn(() => Promise.resolve()),
  nativeTheme: { themeSource: 'system', shouldUseDarkColors: false, on: () => undefined },
}));
vi.mock('electron', () => ({
  app: { getVersion: () => '1', setAboutPanelOptions: vi.fn(), quit: vi.fn() },
  clipboard: { writeText: electron.writeText },
  ipcMain: { on: (name: string, listener: unknown) => electron.listeners.set(name, listener) },
  Menu: { setApplicationMenu: vi.fn(), buildFromTemplate: vi.fn() },
  nativeTheme: electron.nativeTheme,
  screen: {},
}));

const own = 'app://window';

function connect() {
  const change = vi.fn();
  const settings: WindowSettings = {
    theme: 'system',
    interfaceSize: 100,
    bounds: undefined,
    isMaximized: false,
  };
  const createWindow = () => {
    const webContents = { on: vi.fn(), send: vi.fn(), setZoomFactor: vi.fn() };
    const window = {
      webContents,
      on: vi.fn(),
      isDestroyed: () => false,
      setBackgroundColor: vi.fn(),
      setTitleBarOverlay: vi.fn(),
      setWindowButtonPosition: vi.fn(),
    };
    return { webContents, window: window as unknown as BrowserWindow };
  };
  const { window, webContents } = createWindow();
  const shell = startShell({ current: settings, change }, (origin) => origin === own);
  shell.attach(window);
  const receive = electron.listeners.get(shellMessage) as Receive;
  return { change, receive, webContents, other: createWindow().webContents };
}

beforeEach(() => {
  electron.nativeTheme.themeSource = 'system';
  electron.writeText.mockClear();
});

const message = { kind: 'appearance', appearance: { theme: 'dark', interfaceSize: 100 } };

it('does what its own page in its own window asks for', () => {
  const { change, receive, webContents } = connect();
  receive({ sender: webContents, senderFrame: { origin: own } }, message);
  expect(change).toHaveBeenCalledExactlyOnceWith({ theme: 'dark', interfaceSize: 100 });
  expect(electron.nativeTheme.themeSource).toBe('dark');
});

it.each([
  ['another page in its window', { origin: 'https://example.com' }],
  ['a frame that is gone', null],
])('does nothing for %s', (_who, senderFrame) => {
  const { change, receive, webContents } = connect();
  receive({ sender: webContents, senderFrame }, message);
  receive({ sender: webContents, senderFrame }, { kind: 'ready' });
  expect(change).not.toHaveBeenCalled();
  expect(webContents.send).not.toHaveBeenCalled();
  expect(electron.nativeTheme.themeSource).toBe('system');
});

it('does nothing for another window, whatever page it shows', () => {
  const { change, receive, webContents, other } = connect();
  receive({ sender: other, senderFrame: { origin: own } }, message);
  receive({ sender: other, senderFrame: { origin: own } }, { kind: 'ready' });
  expect(change).not.toHaveBeenCalled();
  expect(webContents.send).not.toHaveBeenCalled();
});

it('puts a key into the clipboard, for its own page only', () => {
  const { receive, webContents, other } = connect();
  const copy = { kind: 'copy-key', key: 'EL-007' };
  receive({ sender: webContents, senderFrame: { origin: 'https://example.com' } }, copy);
  receive({ sender: other, senderFrame: { origin: own } }, copy);
  expect(electron.writeText).not.toHaveBeenCalled();
  receive({ sender: webContents, senderFrame: { origin: own } }, copy);
  expect(electron.writeText).toHaveBeenCalledExactlyOnceWith('EL-007');
});

it('puts nothing else into the clipboard', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { receive, webContents } = connect();
  for (const key of ['Battery charger', 'EL-007 ', 'C:\\EL-007', undefined]) {
    receive({ sender: webContents, senderFrame: { origin: own } }, { kind: 'copy-key', key });
  }
  expect(electron.writeText).not.toHaveBeenCalled();
  log.mockRestore();
});

it('does nothing for something that is no message', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { change, receive, webContents } = connect();
  receive({ sender: webContents, senderFrame: { origin: own } }, { ...message, more: 1 });
  expect(change).not.toHaveBeenCalled();
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});
