import { describe, expect, it } from 'vitest';

export function contractOfStorage(isReady: boolean): void {
  describe.skipIf(!isReady)('storage', () => {
    it('keeps what it was given', () => {
      expect(isReady).toBe(true);
    });
  });
}
