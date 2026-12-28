// Tab in a field that is opened and left as it is, with the real keys of the
// browser: only there it is seen where the focus goes (docs/design.md, 14.4).

import type { Locator } from 'playwright';
import { afterEach, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

let showcase: Showcase;
afterEach(async () => {
  const { complaints } = showcase;
  await showcase.close();
  expect(complaints).toEqual([]);
});

const press = (keys: string) => showcase.page.keyboard.press(keys);
const open = async (view: string) => {
  showcase = await openShowcase();
  await showcase.page
    .getByRole('navigation')
    .getByRole('button', { name: view, exact: true })
    .click();
  await showcase.page.getByRole('grid').waitFor();
};
const cell = (row: string, field: string) =>
  showcase.page.locator('[data-row]', { hasText: row }).locator(`[data-field="${field}"]`);
/** The cell with the cursor, as long as the table has the focus; otherwise what has it. */
const place = () =>
  showcase.page.evaluate(() => {
    const { activeElement } = document;
    const id =
      activeElement?.getAttribute('role') === 'grid' &&
      activeElement.getAttribute('aria-activedescendant');
    const field = id ? document.getElementById(id)?.dataset['field'] : undefined;
    return field ?? activeElement?.outerHTML.slice(0, 80);
  });
const edit = async (target: Locator) => {
  await target.click();
  await press('F2');
  await target.locator('input, [contenteditable]').first().waitFor();
};

describe('Tab in a cell whose value stays as it is', () => {
  it.each([
    ['Tab', 'props.label'],
    ['Shift+Tab', 'key'],
  ])('goes to the next cell, from a field with one line: %s', async (keys, expected) => {
    await open('Elements');
    await edit(cell('EL-003', 'title'));
    await press(keys);
    await poll(place).toBe(expected);
  });

  it.each([
    // It is the last column.
    ['Tab', 'description'],
    ['Shift+Tab', 'title'],
  ])('goes to the next cell, from a field with several lines: %s', async (keys, expected) => {
    await open('Functions');
    await edit(cell('FN-004', 'description'));
    await press(keys);
    await poll(place).toBe(expected);
  });
});

describe('Tab in a value of the inspector that stays as it is', () => {
  const value = (name: string) =>
    showcase.page
      .locator('.insp .prop')
      .filter({ has: showcase.page.locator('.prop__label', { hasText: new RegExp(`^${name}$`) }) })
      .locator('.prop__value');
  const label = () =>
    showcase.page.evaluate(
      () =>
        document.activeElement?.closest('.prop')?.querySelector('.prop__label')?.textContent ??
        document.activeElement?.textContent,
    );

  it.each([
    ['Elements', 'EL-003', 'Model', 'Tab', 'Part number'],
    ['Elements', 'EL-003', 'Model', 'Shift+Tab', 'Manufacturer'],
    ['Elements', 'EL-003', 'Description', 'Shift+Tab', 'Cost'],
    ['Elements', 'EL-003', 'Description', 'Tab', 'Links 10'],
  ])('goes to the next field: %s %s, %s, %s', async (view, key, name, keys, expected) => {
    await open(view);
    await cell(key, 'title').click();
    await value(name).click();
    await value(name).locator('input, [contenteditable]').first().waitFor();
    await press(keys);
    await poll(label).toBe(expected);
  });
});
