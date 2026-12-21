import { defineConfig } from 'vitest/config';

// Tests of the built application (T8). They need "pnpm app:build" first and are
// not part of "pnpm test".
export default defineConfig({
  test: {
    root: import.meta.dirname,
    include: ['*.test.ts'],
    allowOnly: false,
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
