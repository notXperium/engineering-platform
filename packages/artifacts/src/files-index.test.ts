// "local/files-index.json" (01-datenschema.md, section 10).

import * as fs from 'node:fs/promises';
import path from 'node:path';
import { filesValueOf } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import { emptyIndex, formatIndex, parseIndex } from './files-index.ts';
import { createWorkFiles } from './index.ts';

const newFolder = temporaryFolders();

/** The one of the document, with whole hashes and with a file under another name. */
const example = `{
  "artifacts": {
    "01MA82GVV8E0EFM5SV2ZTCZ3FA": {"fileId":"4301873-1766945000123456789","lost":true,"seen":41}
  },
  "files": {
    "files/Ger\u00e4t.step": {"first":40,"mtimeNs":"1766945000123456790","name":"Gera\u0308t.step","size":1},
    "files/mechanical/case-front.step": {"fileId":"4301873","first":12,"hash":"sha256:5b0c","mtimeNs":"1766945000123456789","size":2516582}
  },
  "rejected": {
    "01MA82GVV8E0EFM5SV2ZTCZ3FA": [{"fileId":"4301999","hash":"sha256:77aa","path":"files/mechanical/old/holder.step"}]
  },
  "scan": 41,
  "version": 1
}
`;

describe('the index', () => {
  it('has the form of the document, and comes back to the byte', () => {
    expect(formatIndex(parseIndex(example))).toBe(example);
  });

  it.each([
    ['nothing', ''],
    ['half of it', example.slice(0, 300)],
    ['a list', '[]'],
    ['another version', example.replace('"version": 1', '"version": 2')],
    ['a time that is no number', example.replace('"1766945000123456789"', '"yesterday"')],
    ['a size that is no number', example.replace('2516582', '"large"')],
    ['a file that is none', example.replace(/"files\/mech.*/, '"files/a": 1')],
  ])('begins anew if there is %s in the file', (_, text) => {
    expect(parseIndex(text)).toEqual(emptyIndex);
  });
});

describe('the index on the disk', ON_REAL_DISK, () => {
  const begin = async () => {
    const hands = handsOn(await newFolder());
    const folder = filesValueOf(await createWorkFiles().open(hands.locate('')));
    return { hands, folder, place: hands.locate('.platform/local') };
  };
  const memory = { scan: 1, artifacts: {}, rejected: {} };

  it('is written beside the old one first, also if something was left there', async () => {
    const { folder, place } = await begin();
    filesValueOf(await folder.remember(memory));
    await fs.writeFile(path.join(place, 'files-index.json.next'), 'half of');
    filesValueOf(await folder.remember({ ...memory, scan: 2 }));
    expect(await fs.readdir(place)).toEqual(['files-index.json']);
    expect(filesValueOf(await folder.remembered()).scan).toBe(2);
  });

  it('keeps how the disk writes a name, and what it knows while nothing was read', async () => {
    const { hands, folder, place } = await begin();
    await hands.write('files/Gera\u0308t.step', 'a');
    const text = async () => fs.readFile(path.join(place, 'files-index.json'), 'utf8');
    filesValueOf(await folder.read());
    filesValueOf(await folder.remember(memory));
    const [onDisk = ''] = await hands.list();
    const first = await text();
    expect(first).toContain('"files/Ger\u00e4t.step"');
    expect(first.includes(`"name":"${path.basename(onDisk)}"`)).toBe(
      onDisk !== onDisk.normalize('NFC'),
    );
    await folder.close();
    const next = filesValueOf(await createWorkFiles().open(hands.locate('')));
    filesValueOf(await next.remember(memory));
    expect(await text()).toBe(first);
  });
});
