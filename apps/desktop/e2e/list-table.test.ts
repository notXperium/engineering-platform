// The table for a list, outside of any project (docs/design.md, 7.7 and 10).
// It has a page of its own: the window shows no such list before AP7b.

import path from 'node:path';
import { tokens } from '@platform/ui/tokens';
import react from '@vitejs/plugin-react';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { build } from 'vite';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

let showcase: Showcase;
beforeAll(async () => {
  // The first one builds the pages of the showcase; ours joins them, and only
  // what is there when a showcase opens is served.
  await (await openShowcase({ view: 'start' })).close();
  const root = path.join(import.meta.dirname, 'showcase/pages');
  await build({
    configFile: false,
    logLevel: 'warn',
    root,
    plugins: [react()],
    build: {
      outDir: path.resolve(import.meta.dirname, '../dist/showcase'),
      emptyOutDir: false,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: Infinity,
      rolldownOptions: { input: [path.join(root, 'list-table.html')] },
    },
  });
  showcase = await openShowcase({ view: 'start', size: { width: 1100, height: 260 } });
  await showcase.page.goto('app://window/list-table.html');
  await showcase.page.locator('[data-ready]').waitFor();
});
afterAll(() => showcase.close());

it('a list looks like every table, light and dark', async () => {
  const { page } = showcase;
  const rows = page.getByRole('row');
  await rows.filter({ hasText: 'Tangara' }).click();
  await showcase.picture('list-table-light');
  await showcase.setTheme('dark');
  await showcase.picture('list-table-dark');
  await showcase.setTheme('light');
  const heights = await rows.evaluateAll((all) =>
    all.map((row) => row.getBoundingClientRect().height),
  );
  const row = tokens['size.table.row-height'];
  expect(heights).toEqual([tokens['size.table.header-height'], row, row, row]);
  // The actions belong to the selected row and to the one under the pointer.
  const open = page.getByRole('button', { name: 'Open' });
  expect(await open.count()).toBe(1);
  await rows.filter({ hasText: 'Cyberdeck' }).hover();
  expect(await open.count()).toBe(2);
  // Nothing has to be scrolled sideways: the name takes what is left over.
  const grid = page.getByRole('grid');
  expect(await grid.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  await grid.focus();
  await page.keyboard.press('ArrowDown');
  expect(await page.getByRole('row', { selected: true }).textContent()).toContain('Cyberdeck');
  expect(showcase.complaints).toEqual([]);
});
