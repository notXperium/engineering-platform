import { defineConfig } from 'vitest/config';
import { everyTestRuns } from './tools/checks/every-test-runs.ts';

export default defineConfig({
  test: {
    // With "test:app" these are all files that tsconfig/test.json checks.
    include: ['{packages,apps,tools}/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', 'apps/desktop/e2e/**', 'tools/checks/fixtures/**'],
    reporters: ['default', everyTestRuns],
    setupFiles: ['tools/checks/test-setup.ts'],
    allowOnly: false,
  },
});
