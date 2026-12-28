import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: import.meta.dirname,
    include: ['failing-property.test.ts'],
    setupFiles: ['../test-setup.ts'],
  },
});
