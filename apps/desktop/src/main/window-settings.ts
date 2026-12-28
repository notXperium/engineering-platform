// "window.json": what the main process has to know before the first picture
// (06-speicher.md, section 1). Only the main process reads and writes it.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from '@platform/core/model';
import { appearance, type Appearance } from '../shared/shell-messages.ts';

const bounds = z.object({
  x: z.int(),
  y: z.int(),
  width: z.int().min(1),
  height: z.int().min(1),
});

const defaults: Appearance = { theme: 'system', interfaceSize: 100 };

/** Every part falls back on its own: one that does not fit takes no other with it. */
const windowSettings = z.object({
  theme: appearance.shape.theme.catch(defaults.theme),
  interfaceSize: appearance.shape.interfaceSize.catch(defaults.interfaceSize),
  /** Place and size of the window while it is not maximized. */
  bounds: bounds.optional().catch(undefined),
  isMaximized: z.boolean().catch(false),
});

export type WindowSettings = z.infer<typeof windowSettings>;

export interface WindowSettingsFile {
  readonly current: WindowSettings;
  /** Writes at once. A failure is left to `onError`; the window goes on. */
  change(part: Partial<WindowSettings>): void;
}

export function openWindowSettings(
  folder: string,
  onError: (cause: unknown) => void,
): WindowSettingsFile {
  const file = path.join(folder, 'window.json');
  let current = read(file);
  return {
    get current() {
      return current;
    },
    change: (part) => {
      const next = { ...current, ...part };
      if (JSON.stringify(next) === JSON.stringify(current)) return;
      current = next;
      try {
        write(file, current);
      } catch (cause) {
        onError(cause);
      }
    },
  };
}

function read(file: string): WindowSettings {
  let content: unknown;
  try {
    content = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    // Missing or damaged: the defaults hold, and the next change writes it anew.
    content = {};
  }
  const read = windowSettings.safeParse(content);
  return read.success ? read.data : windowSettings.parse({});
}

/** In one step: nobody ever finds half a file. */
function write(file: string, settings: WindowSettings): void {
  mkdirSync(path.dirname(file), { recursive: true });
  const next = `${file}.next`;
  writeFileSync(next, `${JSON.stringify(settings, null, 2)}\n`, { flush: true });
  renameSync(next, file);
}
