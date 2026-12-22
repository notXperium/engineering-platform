// The small files the store keeps for itself. Whatever stands in them is taken
// with care: anybody can change them.

import { encodeText } from './utf8.ts';

/** An empty object if the content is none. */
export function parseRecord(bytes: Uint8Array | undefined): Readonly<Record<string, unknown>> {
  try {
    return recordOf(JSON.parse(Buffer.from(bytes ?? []).toString('utf8')));
  } catch {
    return {};
  }
}

export function recordOf(value: unknown): Readonly<Record<string, unknown>> {
  const isRecord = typeof value === 'object' && value !== null && !Array.isArray(value);
  return isRecord ? (value as Readonly<Record<string, unknown>>) : {};
}

export function jsonFile(value: unknown): Uint8Array {
  return encodeText(`${JSON.stringify(value, undefined, 2)}\n`);
}
