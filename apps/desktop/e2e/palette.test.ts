import { afterEach, expect, it } from 'vitest';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

let showcase: Showcase;
afterEach(() => showcase.close());

it('probe', async () => {
  showcase = await openShowcase();
  const { page } = showcase;
  await page.keyboard.press('Meta+k');
  await page.getByRole('dialog').waitFor();
  await showcase.picture('palette-light');
  await page.keyboard.type('batt');
  await page.waitForTimeout(500);
  await showcase.picture('palette-found-light');
  await page.keyboard.press('Control+a');
  await page.keyboard.type('gyroscope');
  await page.waitForTimeout(500);
  await showcase.picture('palette-nothing-light');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  expect(showcase.complaints).toEqual([]);
});
