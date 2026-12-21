import { describe, expect, it } from 'vitest';
import { isMethod, methods } from './methods.ts';

const info = {
  appVersion: '0.1.0',
  formatVersion: 1,
  protocolVersion: 1,
  os: { platform: 'darwin', version: '15.0', arch: 'arm64' },
};

describe('app.info', () => {
  it('takes no input', () => {
    expect(methods['app.info'].isParams(null)).toBe(true);
    expect(methods['app.info'].isParams({})).toBe(false);
  });

  it('accepts a complete result and rejects an incomplete one', () => {
    expect(methods['app.info'].isResult(info)).toBe(true);
    expect(methods['app.info'].isResult({ ...info, os: undefined })).toBe(false);
    expect(methods['app.info'].isResult({ ...info, formatVersion: '1' })).toBe(false);
  });
});

it('knows its methods, and nothing an object inherits', () => {
  expect(isMethod('app.info')).toBe(true);
  expect(isMethod('app.unknown')).toBe(false);
  expect(isMethod('toString')).toBe(false);
});
