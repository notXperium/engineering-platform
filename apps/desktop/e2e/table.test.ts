// Tables and the structure tree in the real window: sizes, real keys, the
// pointer (AP9). Pictures of them land in dist/pictures.

import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

let showcase: Showcase;
const box = async (place: Locator) => {
  const found = await place.boundingBox();
  if (!found) throw new Error('Nothing to measure');
  return found;
};

describe('a table', () => {
  beforeAll(async () => {
    showcase = await openShowcase();
  });
  afterAll(() => showcase.close());

  it('has the heights of the design', async () => {
    const { page } = showcase;
    await page.getByRole('button', { name: 'Elements' }).click();
    const grid = page.getByRole('grid');
    await grid.waitFor();
    await showcase.picture('table-elements-light');
    expect((await box(grid.getByRole('row').first())).height).toBe(
      tokens['size.table.header-height'],
    );
    expect((await box(grid.getByRole('row').nth(1))).height).toBe(tokens['size.table.row-height']);
    expect(showcase.complaints).toEqual([]);
  });
});
