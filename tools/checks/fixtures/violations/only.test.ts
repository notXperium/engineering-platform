import { describe, expect, it } from 'vitest';

describe.only('hides every other test of this file', () => {
  it('runs', () => {
    expect(1).toBe(1);
  });
});
