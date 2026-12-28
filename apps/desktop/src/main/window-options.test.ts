import { windowColors } from '@platform/ui/tokens';
import { describe, expect, it } from 'vitest';
import {
  initialBounds,
  restoredBounds,
  smallestSize,
  titleBar,
  windowOptions,
  type WindowSurroundings,
} from './window-options.ts';

const workArea = { x: 0, y: 25, width: 1920, height: 1055 };
const surroundings: WindowSurroundings = {
  platform: 'win32',
  settings: { theme: 'system', interfaceSize: 100, bounds: undefined, isMaximized: false },
  workAreas: [workArea],
  primary: workArea,
  isDark: false,
  preload: 'preload.cjs',
};

describe('the window', () => {
  it('opens at 1440 x 900 in the middle of the usable area', () => {
    expect(initialBounds(workArea)).toEqual({ x: 240, y: 103, width: 1440, height: 900 });
  });

  it('is never larger than the usable area', () => {
    const small = { x: 10, y: 20, width: 1280, height: 700 };
    expect(initialBounds(small)).toEqual(small);
  });

  it('cannot be made smaller than 1024 x 640', () => {
    expect(windowOptions(surroundings)).toMatchObject({ minWidth: 1024, minHeight: 640 });
  });

  it('has the security settings', () => {
    expect(windowOptions(surroundings).webPreferences).toMatchObject({
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
    });
  });
});

describe('size and place of the last time', () => {
  const second = { x: 1920, y: 0, width: 1280, height: 1024 };

  it('come back, also on another screen', () => {
    const saved = { x: 2000, y: 60, width: 1100, height: 700 };
    expect(restoredBounds(saved, [workArea, second], workArea)).toEqual(saved);
  });

  it.each([
    ['was never saved', undefined],
    ['is on a screen that is gone', { x: 2000, y: 60, width: 1100, height: 700 }],
    ['is below the screen', { x: 100, y: 1200, width: 1100, height: 700 }],
    [
      'is above the screen, where nobody can take it',
      { x: 100, y: -300, width: 1100, height: 700 },
    ],
    ['shows only a narrow strip', { x: 1900, y: 60, width: 1100, height: 700 }],
  ])('are those of the first start if the place %s', (_case, saved) => {
    expect(restoredBounds(saved, [workArea], workArea)).toEqual(initialBounds(workArea));
  });
});

describe('the interface size', () => {
  it('enlarges the page from the first picture on', () => {
    const settings = { ...surroundings.settings, interfaceSize: 125 as const };
    expect(windowOptions({ ...surroundings, settings })).toMatchObject({
      minWidth: 1280,
      minHeight: 800,
      titleBarOverlay: { height: 50 },
      webPreferences: { zoomFactor: 1.25 },
    });
  });

  it('never asks for a window larger than the screen', () => {
    expect(smallestSize(150, { x: 0, y: 0, width: 1440, height: 875 })).toEqual({
      width: 1440,
      height: 875,
    });
  });
});

describe('the title bar', () => {
  it('is drawn by the application, with the buttons of the system in it', () => {
    expect(windowOptions(surroundings)).toMatchObject({
      titleBarStyle: 'hidden',
      titleBarOverlay: {
        color: windowColors.light.background,
        symbolColor: windowColors.light.symbols,
        height: 40,
      },
    });
    const onMac = windowOptions({ ...surroundings, platform: 'darwin' });
    expect(onMac).toMatchObject({
      titleBarStyle: 'hidden',
      trafficLightPosition: { x: 12, y: 13 },
    });
    expect(onMac).not.toHaveProperty('titleBarOverlay');
  });

  it('has the colors of the dark look before the page has loaded', () => {
    expect(windowOptions({ ...surroundings, isDark: true }).backgroundColor).toBe(
      windowColors.dark.background,
    );
    expect(titleBar(100, true).overlay.symbolColor).toBe(windowColors.dark.symbols);
  });
});
