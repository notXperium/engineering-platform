// Data files as text, without losing a byte. Decoding usually turns bytes that
// are no UTF-8 into a replacement character, and a damaged line would not come
// back word for word (01-datenschema.md, section 3).
//
// Here such a byte becomes NUL and a lone surrogate, U+DC80 to U+DCFF. Decoded
// text never contains a lone surrogate, so the pair is unmistakable. And JSON
// allows no bare NUL: the core sets the line aside and keeps it as it is.

import { constants } from 'node:buffer';

const strict = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const LINE_FEED = 0x0a;

export function decodeText(bytes: Uint8Array): string {
  if (bytes.length > constants.MAX_STRING_LENGTH) {
    throw Object.assign(new Error('ERR_STRING_TOO_LONG'), { code: 'ERR_STRING_TOO_LONG' });
  }
  const text = decodeStrictly(bytes);
  if (text !== undefined) return text;
  const lines: string[] = [];
  for (let start = 0; start < bytes.length;) {
    const end = bytes.indexOf(LINE_FEED, start);
    const line = bytes.subarray(start, end < 0 ? bytes.length : end + 1);
    lines.push(decodeStrictly(line) ?? decodeDamaged(line));
    start += line.length;
  }
  return lines.join('');
}

function decodeStrictly(bytes: Uint8Array): string | undefined {
  try {
    return strict.decode(bytes);
  } catch {
    return undefined;
  }
}

function decodeDamaged(bytes: Uint8Array): string {
  let text = '';
  for (let index = 0; index < bytes.length;) {
    const lead = bytes[index] ?? 0;
    const length = lead < 0x80 ? 1 : lead < 0xe0 ? 2 : lead < 0xf0 ? 3 : 4;
    const char = decodeStrictly(bytes.subarray(index, index + length));
    text += char ?? `\0${String.fromCharCode(0xdc00 + lead)}`;
    index += char === undefined ? 1 : length;
  }
  return text;
}

/** The bytes that decodeText was given. */
export function encodeText(text: string): Uint8Array {
  // Every second part is one of the surrogates.
  const parts = text.split(/\0([\udc80-\udcff])/);
  return Buffer.concat(
    parts.map((part, index) =>
      index % 2 === 0 ? Buffer.from(part, 'utf8') : Buffer.of(part.charCodeAt(0) - 0xdc00),
    ),
  );
}
