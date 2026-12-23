import { expect } from 'vitest';

/**
 * Looks again and again until what is read fits. By itself, `expect.poll` gives
 * up after one second, which is too short for a computer under load. Nothing
 * waits longer than it has to.
 */
export const poll = <T>(
  read: () => T,
  options?: { readonly timeout?: number; readonly message?: string },
) => expect.poll(read, { timeout: 20_000, ...options });
