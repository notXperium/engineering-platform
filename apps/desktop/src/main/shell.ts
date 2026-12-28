// The main process's end of the channel for the shell (04-code-aufbau.md,
// section 4): menu, appearance, window. It knows nothing of projects.

import { appName } from '@platform/texts';
import { app, clipboard, ipcMain, Menu, nativeTheme, screen, type BrowserWindow } from 'electron';
import { shellMessage } from '../shared/bridge.ts';
import {
  readFromWindow,
  type Appearance,
  type EndTarget,
  type MenuItems,
  type ShellTask,
  type ToWindow,
} from '../shared/shell-messages.ts';
import { menuTemplate } from './app-menu.ts';
import { smallestSize, titleBar } from './window-options.ts';
import type { WindowSettingsFile } from './window-settings.ts';

export interface Shell {
  /** Connects a new window: its appearance, its size and place, its menu. */
  attach(window: BrowserWindow): void;
  /**
   * Tells the window that the application is about to end, or that the window is
   * about to close, and hands on whether everything typed there is handed over.
   * If not, the window has said why. A page that hangs never answers. false:
   * there is no window that could.
   */
  askToEnd(target: EndTarget, answer: (isReady: boolean) => void): boolean;
}

/** `isTrusted` says whether a message comes from the page of the application. */
export function startShell(
  settings: WindowSettingsFile,
  isTrusted: (origin: string | undefined) => boolean,
): Shell {
  let window: BrowserWindow | undefined;
  /** The page in the window has said that it listens. */
  let isListening = false;
  const awaited = new Map<EndTarget, (isReady: boolean) => void>();
  nativeTheme.themeSource = settings.current.theme;
  app.setAboutPanelOptions({ applicationName: appName, applicationVersion: app.getVersion() });

  const send = (message: ToWindow) => {
    if (window && !window.isDestroyed()) window.webContents.send(shellMessage, message);
  };
  const answerEnd = (target: EndTarget, isReady: boolean) => {
    const answer = awaited.get(target);
    awaited.delete(target);
    answer?.(isReady);
  };
  const showMenu = (items: MenuItems) => {
    // Elsewhere the window draws the menu itself, and carries out all shortcuts.
    Menu.setApplicationMenu(
      process.platform === 'darwin'
        ? Menu.buildFromTemplate(
            menuTemplate(items, (id) => {
              send({ kind: 'action', id });
            }),
          )
        : null,
    );
  };
  showMenu({});

  const setAppearance = ({ theme, interfaceSize }: Appearance) => {
    const before = settings.current.interfaceSize;
    settings.change({ theme, interfaceSize });
    nativeTheme.themeSource = theme;
    if (window && interfaceSize !== before) setZoom(window, interfaceSize);
    dress();
  };

  /** Colors and height of what the system draws in the top bar. */
  const dress = () => {
    if (!window || window.isDestroyed()) return;
    const look = titleBar(settings.current.interfaceSize, nativeTheme.shouldUseDarkColors);
    window.setBackgroundColor(look.background);
    if (process.platform === 'darwin') window.setWindowButtonPosition(look.trafficLights);
    else window.setTitleBarOverlay(look.overlay);
  };
  nativeTheme.on('updated', dress);

  ipcMain.on(shellMessage, (event, received: unknown) => {
    if (!isTrusted(event.senderFrame?.origin) || event.sender !== window?.webContents) return;
    const message = readFromWindow(received);
    switch (message?.kind) {
      case 'ready': {
        isListening = true;
        const { theme, interfaceSize } = settings.current;
        send({ kind: 'appearance', appearance: { theme, interfaceSize } });
        break;
      }
      case 'appearance':
        setAppearance(message.appearance);
        break;
      case 'menu':
        showMenu(message.items);
        break;
      case 'run':
        run(message.task, window);
        break;
      case 'copy-key':
        clipboard.writeText(message.key).catch(console.error);
        break;
      case 'end':
        answerEnd(message.target, message.isReady);
        break;
      case undefined:
        console.error('The window has sent something that is no message of the shell');
    }
  });

  return {
    attach: (next) => {
      window = next;
      isListening = false;
      next.webContents.on('did-start-navigation', ({ isMainFrame, isSameDocument }) => {
        if (isMainFrame && !isSameDocument) isListening = false;
      });
      // From a page that has crashed, no answer comes any more.
      next.webContents.on('render-process-gone', () => {
        isListening = false;
        for (const target of [...awaited.keys()]) answerEnd(target, true);
      });
      if (settings.current.isMaximized) next.maximize();
      // Chromium keeps a zoom of its own for each page, which would win after a reload.
      next.webContents.on('did-finish-load', () => {
        next.webContents.setZoomFactor(settings.current.interfaceSize / 100);
      });
      rememberPlace(next, settings);
      dress();
      next.on('closed', () => {
        if (window === next) {
          window = undefined;
          isListening = false;
          awaited.clear();
        }
        showMenu({});
      });
    },
    askToEnd: (target, answer) => {
      if (!window || window.isDestroyed() || !isListening) return false;
      awaited.set(target, answer);
      send({ kind: 'end', target });
      return true;
    },
  };
}

function setZoom(window: BrowserWindow, interfaceSize: number): void {
  window.webContents.setZoomFactor(interfaceSize / 100);
  const { workArea } = screen.getDisplayMatching(window.getBounds());
  const { width, height } = smallestSize(interfaceSize, workArea);
  window.setMinimumSize(width, height);
  const [nowWidth = width, nowHeight = height] = window.getSize();
  if (nowWidth < width || nowHeight < height) {
    window.setSize(Math.max(nowWidth, width), Math.max(nowHeight, height));
  }
}

/** Keeps size and place for the next start. */
function rememberPlace(window: BrowserWindow, settings: WindowSettingsFile): void {
  let timer: NodeJS.Timeout | undefined;
  const save = () => {
    clearTimeout(timer);
    if (window.isDestroyed() || window.isMinimized() || window.isFullScreen()) return;
    settings.change({ bounds: window.getNormalBounds(), isMaximized: window.isMaximized() });
  };
  // While the user pulls, these come many times a second.
  const saveSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 500);
  };
  window.on('resize', saveSoon);
  window.on('move', saveSoon);
  window.on('maximize', save);
  window.on('unmaximize', save);
  window.on('close', save);
}

function run(task: ShellTask, window: BrowserWindow): void {
  const { webContents } = window;
  const tasks: Readonly<Record<ShellTask, () => void>> = {
    about: () => {
      app.showAboutPanel();
    },
    quit: () => {
      app.quit();
    },
    cut: () => {
      webContents.cut();
    },
    copy: () => {
      webContents.copy();
    },
    paste: () => {
      webContents.paste();
    },
    selectAll: () => {
      webContents.selectAll();
    },
    fullScreen: () => {
      window.setFullScreen(!window.isFullScreen());
    },
  };
  tasks[task]();
}
