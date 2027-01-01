// Nothing on the list of exceptions ever comes out (06-speicher.md, section 8).
// files-contract.ts has a case for every line of the list; here are names by chance.

import { readFileSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import { filesProblemOf, filesValueOf, quietCopy } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createWorkFiles } from './index.ts';
import { isLeftOut } from './left-out.ts';

const newFolder = temporaryFolders();

/** The lines of the document, without those about the files of the application itself. */
const lines = (
  /^### Ausnahmeliste\n[^]*?```gitignore\n([^]*?)```/m.exec(
    readFileSync(
      new URL('../../../docs/architecture/06-speicher.md', import.meta.url),
      'utf8',
    ).replaceAll('\r\n', '\n'),
  )?.[1] ?? ''
)
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#') && !line.startsWith('.platform/'));

/** What a line of the document means, written down a second time: in the way of Git. */
function matches(line: string, name: string, isFolder: boolean): boolean {
  if (line.endsWith('/') && !isFolder) return false;
  const pattern = line
    .replace(/\/$/, '')
    .replace(/[.$^+(){}|\\]/g, '\\$&')
    .replaceAll('*', '[^/]*');
  return new RegExp(`^${pattern}$`, 'is').test(name);
}

/** Parts of names, so that many of them come close to a line of the list. */
const pieces = [
  ...['.DS_Store', '.AppleDouble', '._', '.Spotlight-V100', '.fseventsd', '.Trashes'],
  ...['Thumbs.db', 'ehthumbs.db', 'desktop.ini', '$RECYCLE.BIN', '~$', '.~lock.', '#', '~'],
  ...['.lck', '.kicad_prl', 'fp-info-cache', '-backups', '-bak', '_autosave-', '.FCStd', '1'],
  ...['2', '.FCBak', '.pio', '.bak', '.tmp', '.swp', '.platform-part', 'case', 'board', '.step'],
];
/** One that some line matches, in any capital letters. */
const onTheList = fc
  .tuple(
    fc.constantFrom(...lines),
    fc.stringMatching(/^[a-z0-9 ._-]{1,6}$/),
    fc.constantFrom('as it is', 'small', 'large'),
  )
  .map(([line, text, letters]) => {
    const name = line
      .replace(/\/$/, '')
      .replace('[Dd]', 'D')
      .replaceAll('[0-9]', '7')
      .replaceAll('*', text);
    if (letters === 'small') return name.toLowerCase();
    return letters === 'large' ? name.toUpperCase() : name;
  });
const closeToTheList = fc
  .array(fc.constantFrom(...pieces), { minLength: 1, maxLength: 3 })
  .map((some) => some.join(''));
/** Windows keeps no such name. */
const isPossible = (name: string): boolean => !/[. ]$|^ /.test(name) && name.length < 100;
const names = fc.oneof(onTheList, closeToTheList).filter(isPossible);

describe('the list of exceptions', ON_REAL_DISK, () => {
  it('says the same as the document, for names by chance', async () => {
    expect(lines).toHaveLength(27);
    const hits = new Map(lines.map((line) => [line, 0]));
    let others = 0;
    await fc.assert(
      fc.property(names, fc.boolean(), (name, isFolder) => {
        const matching = lines.filter((line) => matches(line, name, isFolder));
        for (const line of matching) hits.set(line, (hits.get(line) ?? 0) + 1);
        if (matching.length === 0) others += 1;
        expect([name, isFolder, isLeftOut(name, isFolder)]).toEqual([
          name,
          isFolder,
          matching.length > 0,
        ]);
      }),
      { numRuns: 10_000, seed: 20_270_101 },
    );
    const counts = [...hits].map(([line, count]) => `${line} ${String(count)}`);
    console.log(`[left out] not on the list ${String(others)}; ${counts.join(', ')}`);
    expect(Math.min(others, ...hits.values())).toBeGreaterThan(50);
  });

  it('keeps such files out of everything that is read or chosen', async () => {
    let [kept, left] = [0, 0];
    await fc.assert(
      fc.asyncProperty(
        fc.uniqueArray(fc.tuple(names, names, fc.boolean()), {
          minLength: 1,
          maxLength: 12,
          // No disk tells names apart only by their capital letters here.
          selector: ([folder, name]) => `${folder}/${name}`.toLowerCase(),
        }),
        async (some) => {
          const hands = handsOn(await newFolder());
          const written: string[] = [];
          for (const [folder, name, isDeep] of some) {
            const path = isDeep ? `files/${folder}-x/${name}` : `files/${name}`;
            const isThere = await fs.stat(hands.locate(path)).catch(() => undefined);
            if (isThere) continue;
            await hands.write(path, 'x');
            written.push(path);
          }
          const isShown = (path: string) =>
            path
              .split('/')
              .every((name, index, all) =>
                lines.every((line) => !matches(line, name, index < all.length - 1)),
              );
          const expected = written.filter(isShown).sort();
          kept += expected.length;
          left += written.length - expected.length;
          const folder = filesValueOf(await createWorkFiles().open(hands.locate('')));
          // Chosen first: the first reading removes the copies that were left behind.
          const chosen = filesValueOf(await folder.select([hands.locate('files')]));
          expect(chosen.files.map(({ name }) => name).sort()).toEqual(expected);
          const found = filesValueOf(await folder.read());
          expect(found.files.map(({ path }) => path)).toEqual(expected);
          expect(found.folders.filter((path) => !isShown(`${path}/x`))).toEqual([]);
          const folders = [...new Set(written.map((path) => path.slice(0, path.lastIndexOf('/'))))];
          const again = filesValueOf(await folder.read(folders));
          expect(again.files.map(({ path }) => path)).toEqual(expected);
        },
      ),
      { numRuns: 60, seed: 20_270_101 },
    );
    console.log(`[left out] on the disk: ${String(left)} files left out, ${String(kept)} shown`);
    expect(Math.min(kept, left)).toBeGreaterThan(50);
  });

  it('is no name for anything new, and nobody reads such a file', async () => {
    const hands = handsOn(await newFolder());
    const folder = filesValueOf(await createWorkFiles().open(hands.locate('')));
    await hands.write('files/a.step', 'a');
    await hands.write('files/a.bak', 'a');
    await hands.write('files/.pio/b.step', 'b');
    const selection = filesValueOf(await folder.select([hands.locate('files/a.step')]));
    for (const path of ['files/new.tmp', 'files/.pio/new.step', 'files/A-backups/new.step']) {
      const problem = { code: 'name-not-possible', path };
      expect(filesProblemOf(await folder.createFile(path))).toEqual(problem);
      expect(filesProblemOf(await folder.move([{ from: 'files/a.step', to: path }]))).toEqual(
        problem,
      );
      const copies = await folder.prepareCopies(selection, [{ file: 0, to: path }], quietCopy);
      expect(filesProblemOf(copies)).toEqual(problem);
    }
    const problem = { code: 'name-not-possible', path: 'files/board-backups' };
    expect(filesProblemOf(await folder.createFolder(problem.path))).toEqual(problem);
    for (const path of ['files/a.bak', 'files/.pio/b.step']) {
      const gone = { code: 'not-found', path };
      const part = { offset: 0, length: 1 };
      expect(filesProblemOf(await folder.readPart(path, part))).toEqual(gone);
      expect(filesProblemOf(await folder.pathOnDisk(path))).toEqual(gone);
    }
    // Something lies there, although nobody sees it.
    await hands.write('files/notes~', 'n');
    expect(await hands.list()).toHaveLength(4);
  });
});
