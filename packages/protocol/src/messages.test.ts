import { describe, expect, it } from 'vitest';
import { isMessage, messageId } from './messages.ts';

const error = { code: 'internal', message: { key: 'error.internal' } };

describe('isMessage', () => {
  it.each([
    { v: 1, kind: 'request', id: 1, method: 'app.info', params: null },
    { v: 1, kind: 'response', id: 1, ok: true, result: null },
    { v: 1, kind: 'response', id: 1, ok: false, error },
    { v: 1, kind: 'event', topic: 'session.changed', payload: {} },
  ])('accepts a well-formed message: $kind', (message) => {
    expect(isMessage(message)).toBe(true);
  });

  it.each([
    ['nothing', undefined],
    ['null', null],
    ['a list', []],
    ['another protocol version', { v: 2, kind: 'event', topic: 'x', payload: null }],
    ['an unknown kind', { v: 1, kind: 'other', id: 1 }],
    ['a request without id', { v: 1, kind: 'request', method: 'app.info', params: null }],
    ['a request without params', { v: 1, kind: 'request', id: 1, method: 'app.info' }],
    ['a success without result', { v: 1, kind: 'response', id: 1, ok: true }],
    ['a failure without error', { v: 1, kind: 'response', id: 1, ok: false }],
    [
      'a failure with an unknown code',
      { v: 1, kind: 'response', id: 1, ok: false, error: { ...error, code: 'other' } },
    ],
    ['an event without topic', { v: 1, kind: 'event', payload: null }],
  ])('rejects %s', (_, message) => {
    expect(isMessage(message)).toBe(false);
  });
});

describe('messageId', () => {
  it('finds the id of a malformed message', () => {
    expect(messageId({ id: 7 })).toBe(7);
    expect(messageId({ id: '7' })).toBeUndefined();
    expect(messageId('text')).toBeUndefined();
  });
});
