// Who may talk to the main process, and what it does then. Electron itself is
// replaced; the real one is tested at the built application (e2e/app.test.ts).

import { EventEmitter } from 'node:events';
import type { BrowserWindow } from 'electron';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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
    const webContents = Object.assign(new EventEmitter(), {
      send: vi.fn(),
      setZoomFactor: vi.fn(),
    });
    const window = Object.assign(new EventEmitter(), {
      webContents,
      isDestroyed: () => false,
      setBackgroundColor: vi.fn(),
      setTitleBarOverlay: vi.fn(),
      setWindowButtonPosition: vi.fn(),
    });
    return { webContents, window: window as unknown as BrowserWindow & EventEmitter };
  };
  const { window, webContents } = createWindow();
  const shell = startShell({ current: settings, change }, (origin) => origin === own);
  shell.attach(window);
  const receive = electron.listeners.get(shellMessage) as Receive;
  /** A message from the page of the application in its own window. */
  const say = (message: unknown) => {
    receive({ sender: webContents, senderFrame: { origin: own } }, message);
  };
  return { change, receive, say, shell, window, webContents, other: createWindow().webContents };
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

describe('before the end of the application', () => {
  it('asks a window that listens, and hands its answer on once', () => {
    const { shell, say, webContents } = connect();
    const answer = vi.fn();
    expect(shell.askToEnd('application', answer)).toBe(false);
    say({ kind: 'ready' });
    webContents.send.mockClear();
    expect(shell.askToEnd('application', answer)).toBe(true);
    expect(webContents.send).toHaveBeenCalledExactlyOnceWith(shellMessage, {
      kind: 'end',
      target: 'application',
    });
    say({ kind: 'end', target: 'application', isReady: false });
    say({ kind: 'end', target: 'application', isReady: true });
    expect(answer).toHaveBeenCalledExactlyOnceWith(false);
    shell.askToEnd('application', answer);
    say({ kind: 'end', target: 'application', isReady: true });
    expect(answer).toHaveBeenLastCalledWith(true);
  });

  it('hands each answer on to the question it belongs to', () => {
    const { shell, say } = connect();
    say({ kind: 'ready' });
    const [ofWindow, ofApplication] = [vi.fn(), vi.fn()];
    shell.askToEnd('window', ofWindow);
    shell.askToEnd('application', ofApplication);
    // The answer to the later question comes first.
    say({ kind: 'end', target: 'application', isReady: false });
    expect(ofApplication).toHaveBeenCalledExactlyOnceWith(false);
    expect(ofWindow).not.toHaveBeenCalled();
    say({ kind: 'end', target: 'window', isReady: true });
    expect(ofWindow).toHaveBeenCalledExactlyOnceWith(true);
    expect(ofApplication).toHaveBeenCalledOnce();
  });

  it('does not ask a page that has gone, or one that does not listen yet', () => {
    const { shell, say, webContents } = connect();
    say({ kind: 'ready' });
    webContents.emit('did-start-navigation', { isMainFrame: true, isSameDocument: true });
    expect(shell.askToEnd('application', vi.fn())).toBe(true);
    webContents.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false });
    expect(shell.askToEnd('application', vi.fn())).toBe(false);
  });

  it('takes a page that crashes before it has answered as ready', () => {
    const { shell, say, webContents } = connect();
    say({ kind: 'ready' });
    const answer = vi.fn();
    shell.askToEnd('application', answer);
    webContents.emit('render-process-gone');
    expect(answer).toHaveBeenCalledExactlyOnceWith(true);
    expect(shell.askToEnd('application', answer)).toBe(false);
  });
});
