import { createHash } from 'node:crypto';
import { encodeText } from './utf8.ts';

/** The content of a file with its checksum. */
export interface Content {
  readonly bytes: Uint8Array;
  readonly hash: string;
}

export function contentOf(bytes: Uint8Array): Content {
  return { bytes, hash: createHash('sha256').update(bytes).digest('hex') };
}

export function contentOfText(text: string): Content {
  return contentOf(encodeText(text));
}
