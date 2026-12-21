import { describe, expect, it } from 'vitest';
import { initialBounds, windowOptions } from './window-options.ts';

const workArea = { x: 0, y: 25, width: 1920, height: 1055 };

describe('the window', () => {
  it('opens at 1440 x 900 in the middle of the usable area', () => {
    expect(initialBounds(workArea)).toEqual({ x: 240, y: 103, width: 1440, height: 900 });
  });

  it('is never larger than the usable area', () => {
    const small = { x: 10, y: 20, width: 1280, height: 700 };
    expect(initialBounds(small)).toEqual(small);
  });

  it('cannot be made smaller than 1024 x 640', () => {
    expect(windowOptions(workArea, 'preload.cjs')).toMatchObject({
      minWidth: 1024,
      minHeight: 640,
    });
  });

  it('has the security settings', () => {
    expect(windowOptions(workArea, 'preload.cjs').webPreferences).toMatchObject({
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
    });
  });
});
