import { describe as group, expect, it } from 'vitest';

group.skip('a group', () => {
  it('is switched off with its group', () => {
    expect(1).toBe(2);
  });
});
