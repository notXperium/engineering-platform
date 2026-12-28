import { appendFileSync, mkdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { LogFile, PackedFile } from '@platform/host';

/** At most so many files of this size (04-code-aufbau.md, section 8). */
const FILES = 5;
const MAX_BYTES = 1_000_000;

/** "service.log" is the present one, "service.1.log" the one before it, and so on. */
const nameOf = (age: number): string => (age === 0 ? 'service.log' : `service.${String(age)}.log`);

/**
 * The log of the service. Each line is on its way to the disk before the work
 * goes on, so that the last ones are there after a crash.
 */
export function openLogFile(folder: string, maxBytes: number = MAX_BYTES): LogFile {
  const place = (age: number) => path.join(folder, nameOf(age));

  const makeRoom = (bytes: number): void => {
    const size = statSync(place(0), { throwIfNoEntry: false })?.size ?? 0;
    if (size === 0 || size + bytes <= maxBytes) return;
    rmSync(place(FILES - 1), { force: true });
    for (let age = FILES - 2; age >= 0; age--) {
      if (statSync(place(age), { throwIfNoEntry: false })) renameSync(place(age), place(age + 1));
    }
  };

  return {
    add(line) {
      const text = `${line}\n`;
      try {
        mkdirSync(folder, { recursive: true });
        makeRoom(Buffer.byteLength(text));
        appendFileSync(place(0), text);
      } catch {
        // Nobody could be told but the log itself. The work goes on without it.
      }
    },
    async read() {
      const ages = Array.from({ length: FILES }, (_, index) => FILES - 1 - index);
      const files = ages.map(async (age): Promise<PackedFile[]> => {
        const content = await readFile(place(age)).catch(() => undefined);
        return content ? [{ name: nameOf(age), content }] : [];
      });
      return (await Promise.all(files)).flat();
    },
  };
}
