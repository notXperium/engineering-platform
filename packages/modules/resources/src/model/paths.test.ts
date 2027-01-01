import { describe, expect, it } from 'vitest';
import { folderOfPath, nameOfPath, pathFault } from './index.ts';

describe('the path of a file', () => {
  it.each([
    'files/a',
    'files/case-front.step',
    'files/mechanical/Größe M/Gehäuse ×2.step',
    'files/.hidden',
    'files/a..b/c. d/...e',
    'files/con-rod.step',
    'files/COM10.txt',
    'files/lpt0',
    'files/auxiliary/null.txt',
    'files/files/files',
    'files/😀.png',
    `files/${'a'.repeat(255)}`,
    `files/${'ä'.repeat(127)}a`,
    `files/${'very long/'.repeat(60)}a`,
  ])('can be %j', (path) => {
    expect(pathFault(path)).toBeUndefined();
  });

  it.each([
    ['', 'path-outside'],
    ['files', 'path-outside'],
    ['files/', 'path-outside'],
    ['a.step', 'path-outside'],
    ['/files/a.step', 'path-outside'],
    ['./files/a.step', 'path-outside'],
    ['Files/a.step', 'path-outside'],
    ['filesystem/a.step', 'path-outside'],
    ['C:\\files\\a.step', 'path-outside'],
    ['files\\a.step', 'path-outside'],
    ['files/a\u0308.step', 'path-not-normal'],
    ['files//a.step', 'path-empty-name'],
    ['files/a/', 'path-empty-name'],
    ['files/./a.step', 'path-relative'],
    ['files/../a.step', 'path-relative'],
    ['files/a/..', 'path-relative'],
    ['files/ a.step', 'path-space-at-edge'],
    ['files/a.step ', 'path-space-at-edge'],
    ['files/a /b.step', 'path-space-at-edge'],
    // No title may have one at its edge, so no file name either.
    ['files/a.step\u00a0', 'path-space-at-edge'],
    ['files/a.', 'path-dot-at-end'],
    ['files/a./b.step', 'path-dot-at-end'],
    ['files/con', 'path-reserved-name'],
    ['files/Con.txt', 'path-reserved-name'],
    ['files/aux.tar.gz', 'path-reserved-name'],
    ['files/NUL/a.step', 'path-reserved-name'],
    ['files/prn.h', 'path-reserved-name'],
    ['files/com1', 'path-reserved-name'],
    ['files/COM9.txt', 'path-reserved-name'],
    ['files/lpt1.a', 'path-reserved-name'],
    ['files/LPT9', 'path-reserved-name'],
    [`files/${'a'.repeat(256)}`, 'path-name-too-long'],
    [`files/${'ä'.repeat(128)}`, 'path-name-too-long'],
    [`files/${'😀'.repeat(64)}/a`, 'path-name-too-long'],
  ])('cannot be %j: %s', (path, code) => {
    expect(pathFault(path)).toMatchObject({ code });
  });

  it.each([...'<>:"|?*\\', '\u0000', '\n', '\u001f', '\u007f'])('cannot have %j in it', (one) => {
    const fault = { code: 'path-forbidden-character', name: `a${one}b.step`, character: one };
    expect(pathFault(`files/a${one}b.step`)).toEqual(fault);
    expect(pathFault(`files/a${one}b.step/c`)).toEqual(fault);
  });

  it('has a name and a folder', () => {
    expect(nameOfPath('files/a/b.step')).toBe('b.step');
    expect(folderOfPath('files/a/b.step')).toBe('files/a');
    expect(folderOfPath('files/b.step')).toBe('files');
  });
});
