import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { everyTestRuns } from './every-test-runs.ts';

// Tests of the built application (T8). They need "pnpm app:build" first and are
// not part of "pnpm test".
export default defineConfig({
  test: {
    root: path.resolve(import.meta.dirname, '../../apps/desktop/e2e'),
    include: ['**/*.test.{ts,tsx}'],
    reporters: ['default', everyTestRuns],
    allowOnly: false,
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
