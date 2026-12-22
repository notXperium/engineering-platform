import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import { openLogFile } from './log-file.ts';

const newFolder = temporaryFolders();

describe('the log file', ON_REAL_DISK, () => {
  it('keeps the lines, also over a new start', async () => {
    const folder = path.join(await newFolder(), 'logs');
    openLogFile(folder).add('one');
    const log = openLogFile(folder);
    log.add('two ä');
    const [file, ...others] = await log.read();
    expect(others).toEqual([]);
    expect(file?.name).toBe('service.log');
    expect(new TextDecoder().decode(file?.content)).toBe('one\ntwo ä\n');
  });

  it('has at most five files of the size that is allowed, and gives the oldest first', async () => {
    const folder = path.join(await newFolder(), 'logs');
    const log = openLogFile(folder, 100);
    for (let line = 0; line < 200; line++) log.add(`line ${String(line)} äöü`);
    const names = readdirSync(folder);
    expect(names).toHaveLength(5);
    for (const name of names) expect(statSync(path.join(folder, name)).size).toBeLessThan(101);
    const files = await log.read();
    const lines = files.flatMap(({ content }) =>
      new TextDecoder().decode(content).trimEnd().split('\n'),
    );
    expect(lines.at(-1)).toBe('line 199 äöü');
    const numbers = lines.map((line) => Number(line.split(' ')[1]));
    expect(numbers).toEqual(numbers.map((_, index) => 200 - numbers.length + index));
  });

  it('is limited to one megabyte each if nothing else is said', async () => {
    const folder = path.join(await newFolder(), 'logs');
    mkdirSync(folder);
    writeFileSync(path.join(folder, 'service.log'), 'x'.repeat(999_990));
    const log = openLogFile(folder);
    log.add('12345');
    expect(readdirSync(folder)).toEqual(['service.log']);
    log.add('123456');
    expect(readdirSync(folder).sort()).toEqual(['service.1.log', 'service.log']);
  });

  it('stops nobody if it cannot be written', async () => {
    const file = path.join(await newFolder(), 'logs');
    writeFileSync(file, 'no folder');
    const log = openLogFile(file);
    expect(() => {
      log.add('one');
    }).not.toThrow();
    expect(await log.read()).toEqual([]);
  });
});
