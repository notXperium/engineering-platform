import { tokens, windowColors } from '@platform/ui/tokens';
import type { BrowserWindowConstructorOptions, Rectangle, TitleBarOverlayOptions } from 'electron';
import type { WindowSettings } from './window-settings.ts';

/** Sizes in pixels of the page, from docs/design.md, section 2.1. */
const smallest = {
  width: tokens['size.window.min-width'],
  height: tokens['size.window.min-height'],
};
const usual = {
  width: tokens['size.window.default-width'],
  height: tokens['size.window.default-height'],
};
/** Height of the buttons that macOS draws. */
const TRAFFIC_LIGHTS = 14;

/** First start: the default size, at most the usable area of the screen, centred. */
export function initialBounds(workArea: Rectangle): Rectangle {
  const width = Math.min(usual.width, workArea.width);
  const height = Math.min(usual.height, workArea.height);
  return {
    x: workArea.x + Math.round((workArea.width - width) / 2),
    y: workArea.y + Math.round((workArea.height - height) / 2),
    width,
    height,
  };
}

/**
 * The size and place of the last time. If no screen shows the top bar any more,
 * for example because one was unplugged, the window opens as on the first start.
 */
export function restoredBounds(
  saved: Rectangle | undefined,
  workAreas: readonly Rectangle[],
  primary: Rectangle,
): Rectangle {
  const grip = tokens['size.topbar.height'];
  const isReachable =
    saved !== undefined &&
    workAreas.some(
      (area) =>
        saved.y >= area.y - grip / 2 &&
        saved.y + grip <= area.y + area.height &&
        Math.min(saved.x + saved.width, area.x + area.width) - Math.max(saved.x, area.x) >=
          smallest.width / 4,
    );
  return isReachable ? saved : initialBounds(primary);
}

/** The page never gets smaller than the design asks for, also when it is enlarged. */
export function smallestSize(
  interfaceSize: number,
  workArea: Rectangle,
): { readonly width: number; readonly height: number } {
  const zoom = interfaceSize / 100;
  return {
    width: Math.min(Math.round(smallest.width * zoom), workArea.width),
    height: Math.min(Math.round(smallest.height * zoom), workArea.height),
  };
}

/** The buttons of the window lie in the top bar and follow its height and colors. */
export function titleBar(interfaceSize: number, isDark: boolean) {
  const height = Math.round((tokens['size.topbar.height'] * interfaceSize) / 100);
  const { background, symbols } = windowColors[isDark ? 'dark' : 'light'];
  return {
    background,
    overlay: { color: background, symbolColor: symbols, height } satisfies TitleBarOverlayOptions,
    trafficLights: { x: tokens['space.5'], y: Math.round((height - TRAFFIC_LIGHTS) / 2) },
  };
}

export interface WindowSurroundings {
  readonly platform: typeof process.platform;
  readonly settings: WindowSettings;
  /** Usable areas of all screens, and of the main one. */
  readonly workAreas: readonly Rectangle[];
  readonly primary: Rectangle;
  readonly isDark: boolean;
  readonly preload: string;
}

/** Options of the window with the security settings of 04-code-aufbau.md, section 4. */
export function windowOptions(surroundings: WindowSurroundings): BrowserWindowConstructorOptions {
  const { platform, settings, workAreas, primary, isDark, preload } = surroundings;
  const { background, overlay, trafficLights } = titleBar(settings.interfaceSize, isDark);
  const bounds = restoredBounds(settings.bounds, workAreas, primary);
  const { width, height } = smallestSize(settings.interfaceSize, primary);
  return {
    ...bounds,
    minWidth: width,
    minHeight: height,
    backgroundColor: background,
    titleBarStyle: 'hidden',
    ...(platform === 'darwin'
      ? { trafficLightPosition: trafficLights }
      : { titleBarOverlay: overlay }),
    webPreferences: {
      preload,
      zoomFactor: settings.interfaceSize / 100,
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
