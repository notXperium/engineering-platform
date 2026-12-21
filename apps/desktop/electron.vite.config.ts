import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';

export default defineConfig({
  main: {
    build: {
      // The packaged application has no node_modules; everything is bundled.
      externalizeDeps: false,
      rolldownOptions: {
        input: { index: 'src/main/index.ts', service: 'src/service/index.ts' },
      },
    },
  },
  preload: {
    build: {
      externalizeDeps: false,
      rolldownOptions: {
        input: { index: 'src/preload/index.ts' },
        // A preload script in the sandbox must be CommonJS.
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: 'src/renderer',
    // Inlined assets would be "data:" addresses, which the content policy forbids.
    build: { assetsInlineLimit: 0, rolldownOptions: { input: 'src/renderer/index.html' } },
    plugins: [react()],
  },
});
