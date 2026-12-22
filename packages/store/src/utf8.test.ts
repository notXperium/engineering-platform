import { constants } from 'node:buffer';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { decodeText, encodeText } from './utf8.ts';

const text = (value: string): Uint8Array => new TextEncoder().encode(value);

describe('data files as text', () => {
  it('reads sound files like everybody else', () => {
    const sample = '\uFEFF{"a":"Größe – ½ 🙂"}\r\n\u0000 Größe\n';
    expect(decodeText(text(sample))).toBe(sample);
    expect(encodeText(sample)).toEqual(Buffer.from(sample));
  });

  it('refuses at once what would not fit into a text', () => {
    // Nothing is written into these bytes, so they take no memory.
    const bytes = new Uint8Array(constants.MAX_STRING_LENGTH + 1);
    expect(() => decodeText(bytes)).toThrow('ERR_STRING_TOO_LONG');
  });

  it('marks bytes that are no UTF-8, and nothing else', () => {
    // "Prüfung" as an old Windows program writes it, between two sound lines.
    const bytes = Buffer.concat([
      text('ä\n"Pr'),
      Buffer.of(0xfc),
      text('fung"\nß 🙂'),
      Buffer.of(0xc3),
    ]);
    expect(decodeText(bytes)).toBe('ä\n"Pr\0\udcfcfung"\nß 🙂\0\udcc3');
    expect(encodeText(decodeText(bytes))).toEqual(bytes);
  });

  it('gives back the same bytes, whatever they are', { timeout: 60_000 }, async () => {
    const piece = fc.oneof(
      fc.uint8Array({ maxLength: 6 }),
      fc.string({ unit: 'binary', maxLength: 6 }).map(text),
      // The marks themselves, the start of longer characters, and what is too long or too large.
      fc.constantFrom([0], [0x0a], [0xed, 0xb3, 0xbc], [0xf0, 0x9f], [0xc0, 0x80], [0xf5], [0xef]),
    );
    await fc.assert(
      fc.property(fc.array(piece, { maxLength: 12 }), (pieces) => {
        const bytes = Buffer.concat(pieces.map((part) => Buffer.from(part)));
        expect(Buffer.compare(encodeText(decodeText(bytes)), bytes)).toBe(0);
      }),
      { numRuns: 2000 },
    );
  });
});
