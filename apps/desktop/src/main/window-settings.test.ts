import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { openWindowSettings } from './window-settings.ts';

const defaults = {
  theme: 'system',
  interfaceSize: 100,
  bounds: undefined,
  isMaximized: false,
};
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'window-settings-'));
});
afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

const noError = (cause: unknown) => {
  throw cause;
};
const open = () => openWindowSettings(folder, noError);

it('remembers what was changed, and leaves no half-written file behind', () => {
  const bounds = { x: 10, y: 20, width: 1200, height: 800 };
  open().change({ theme: 'dark', interfaceSize: 125 });
  open().change({ bounds, isMaximized: true });
  expect(open().current).toEqual({ theme: 'dark', interfaceSize: 125, bounds, isMaximized: true });
  expect(readdirSync(folder)).toEqual(['window.json']);
});

it('has the defaults without a file, in a folder that does not exist yet', () => {
  const settings = openWindowSettings(path.join(folder, 'new'), noError);
  expect(settings.current).toEqual(defaults);
  settings.change({ theme: 'light' });
  expect(readdirSync(folder)).toEqual(['new']);
});

it.each(['', '{"theme": "da', 'null', '[]', '7', '{"theme": 3, "interfaceSize": 101}'])(
  'has the defaults for a damaged file: %s',
  (content) => {
    writeFileSync(path.join(folder, 'window.json'), content);
    expect(open().current).toEqual(defaults);
  },
);

it('keeps the parts that are fine', () => {
  const content = { theme: 'dark', interfaceSize: 'huge', bounds: { x: 1 } };
  writeFileSync(path.join(folder, 'window.json'), JSON.stringify(content));
  expect(open().current).toEqual({ ...defaults, theme: 'dark' });
});

it('writes only what is new', () => {
  const settings = open();
  settings.change({ theme: 'system' });
  expect(readdirSync(folder)).toEqual([]);
});

it('goes on if the file cannot be written', () => {
  const onError = vi.fn();
  const inTheWay = path.join(folder, 'file');
  writeFileSync(inTheWay, '');
  const settings = openWindowSettings(inTheWay, onError);
  settings.change({ theme: 'dark' });
  expect(onError).toHaveBeenCalledOnce();
  expect(settings.current.theme).toBe('dark');
  expect(readFileSync(inTheWay, 'utf8')).toBe('');
});
