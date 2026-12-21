import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/**/*.test.{ts,tsx}',
      'apps/*/{src,scripts}/**/*.test.ts',
      'tools/**/*.test.ts',
    ],
    exclude: ['**/node_modules/**', 'tools/checks/fixtures/**'],
    setupFiles: ['tools/checks/test-setup.ts'],
    allowOnly: false,
  },
});
