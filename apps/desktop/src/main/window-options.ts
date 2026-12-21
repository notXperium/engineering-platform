import type { BrowserWindowConstructorOptions, Rectangle } from 'electron';

/** Sizes in logical pixels, from docs/design.md, section 2.1. */
export const windowSize = {
  minWidth: 1024,
  minHeight: 640,
  defaultWidth: 1440,
  defaultHeight: 900,
} as const;

/** First start: the default size, at most the usable area of the screen, centred. */
export function initialBounds(workArea: Rectangle): Rectangle {
  const width = Math.min(windowSize.defaultWidth, workArea.width);
  const height = Math.min(windowSize.defaultHeight, workArea.height);
  return {
    x: workArea.x + Math.round((workArea.width - width) / 2),
    y: workArea.y + Math.round((workArea.height - height) / 2),
    width,
    height,
  };
}

/** Options of the window with the security settings of 04-code-aufbau.md, section 4. */
export function windowOptions(
  workArea: Rectangle,
  preload: string,
): BrowserWindowConstructorOptions {
  return {
    ...initialBounds(workArea),
    minWidth: windowSize.minWidth,
    minHeight: windowSize.minHeight,
    webPreferences: {
      preload,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      nodeIntegrationInSubFrames: false,
      webSecurity: true,
      webviewTag: false,
    },
  };
}
