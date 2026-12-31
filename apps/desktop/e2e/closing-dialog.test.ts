// A dialog that has been answered fades away. The window behind it is in use
// again from the answer on, not only once the last of the dialog is gone.

import { afterAll, beforeAll, expect, it } from 'vitest';
import { RealWindow } from './real-window.ts';

const window = new RealWindow();
const palette = () => window.page.getByRole('dialog', { name: 'Search or run a command' });
/** Without this, the tests would show nothing. Gives how long ago it was answered, in milliseconds. */
const stillFades = async (): Promise<number> => {
  const closed = window.page.locator('.dialog[data-state="closed"]');
  expect(await closed.count()).toBe(1);
  return closed.evaluate((element) => Number(element.getAnimations().at(-1)?.currentTime));
};
const create = async (name: string) => {
  const form = await window.dialog('Create project');
  await form.getByRole('textbox', { name: 'Name' }).fill(name);
  await window.button('Create project', form).click();
  await window.box('EL-001').waitFor();
};

beforeAll(async () => {
  await window.start();
  const motion = await window.page.evaluate(() => {
    const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style = getComputedStyle(document.documentElement);
    const slow = style.getPropertyValue('--motion-duration-slow');
    // Long enough that no computer is too slow to press a key in the meantime.
    document.documentElement.style.setProperty('--motion-duration-slow', '3s');
    return `[motion] ${isReduced ? 'reduced' : 'not reduced'}, a dialog fades for ${slow}`;
  });
  console.log(`${motion}, ${process.platform}`);
});
afterAll(() => window.cleanUp());

it('the space bar selects a box right after "Create project"', async () => {
  await window.button('Create project').click();
  await create('One');
  await window.box('EL-001').focus();
  await window.press('Space');
  await stillFades();
  await window.shows('EL-001');
});

it('a table has its focus back at once, so that the next key means its object', async () => {
  // Without a child, it would be deleted without a question.
  for (const [name, key] of [
    ['Two', 'EL-002'],
    ['Three', 'EL-003'],
  ] as const) {
    await window.press('Main+n');
    await window.nameIt(name);
    await window.box(key).waitFor();
    await window.shows(key);
  }
  await window.go('System', 'Elements');
  await window.selectRow('EL-002');
  const remove = process.platform === 'darwin' ? 'Backspace' : 'Delete';
  await window.press(remove);
  await window.dialog('Delete “Two”?');
  // In the page itself, because the focus came back only a moment too late.
  // It has to look before the key comes, so this is waited for on its own.
  await window.page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('.dialog')) return;
      observer.disconnect();
      const isBack = document.activeElement?.closest('[role="grid"]');
      document.documentElement.dataset['focusAfter'] = isBack ? 'in the table' : 'elsewhere';
    });
    observer.observe(document.body, { subtree: true, childList: true });
  });
  await window.press('Escape');
  await window.press(remove);
  await window.dialog('Delete “Two”?');
  expect(await window.page.locator('html').getAttribute('data-focus-after')).toBe('in the table');
  await window.press('Escape');
  await window.page.locator('.dialog').waitFor({ state: 'detached' });
});

it('a shortcut of the window works right after "Cancel", but not before', async () => {
  await window.button(/^One/).first().click();
  await window.fromMenu('Switch project');
  await window.button('Create project').first().click();
  const form = await window.dialog('Create project');
  await window.press('Main+k');
  expect(await palette().count()).toBe(0);
  // The cross has the same name.
  await window.button('Cancel', form).last().click();
  await window.press('Main+k');
  await palette().waitFor();
  await stillFades();
});

it('Escape means the graph right after "Create project", twenty times in a row', async () => {
  const needed: number[] = [];
  const selected = () => window.page.locator('.react-flow__node.selected').count();
  for (let round = 1; round <= 20; round++) {
    // Its button has the same name as the one that opens the next one.
    await window.page.locator('.dialog').waitFor({ state: 'detached' });
    await window.press('Main+o');
    await window.button('Create project').first().click();
    await create(`Round ${String(round)}`);
    await window.box('EL-001').focus();
    await window.press('Space');
    expect(await selected(), `round ${String(round)}`).toBe(1);
    await window.press('Escape');
    needed.push(await stillFades());
    expect(await selected(), `round ${String(round)}`).toBe(0);
    // Nobody has to wait for the rest of it.
    await window.page.evaluate(() => {
      for (const motion of document.getAnimations()) {
        if (motion instanceof CSSAnimation && motion.animationName === 'fade-out') motion.finish();
      }
    });
  }
  const times = needed.map((time) => time.toFixed(0)).join(', ');
  console.log(`[motion] Escape came and was looked at after ${times} of 3000 ms`);
  // Twenty projects are created and drawn.
}, 180_000);
