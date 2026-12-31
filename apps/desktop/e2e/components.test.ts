// The shared components with real layout, real colors and the real content
// policy. How they are used with the keyboard is tested in packages/ui.

import { describeOn } from '@platform/testing/systems';
import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

let showcase: Showcase;
beforeAll(async () => {
  showcase = await openShowcase({ view: 'components', size: { width: 1440, height: 900 } });
});
afterAll(() => showcase.close());

const button = (name: string, exact = true) => showcase.page.getByRole('button', { name, exact });
const height = async (place: Locator) => (await place.boundingBox())?.height;
const settled = () =>
  showcase.page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        // The waiting sign never ends.
        .filter(({ effect }) => effect?.getTiming().iterations !== Infinity)
        .map(({ finished }) => finished.catch(() => null)),
    ),
  );

it('every component is there, light and dark', async () => {
  const groups = await showcase.page
    .locator('[data-group]')
    .evaluateAll((all) => all.map((group) => (group as HTMLElement).dataset['group']));
  expect(groups).toEqual([
    'Buttons',
    'Fields',
    'Choices',
    'Toggles',
    'States and objects',
    'Menus',
    'Panels',
    'Waiting and nothing',
  ]);
  await showcase.page.locator('.waiting').waitFor();
  await showcase.setSize({ width: 1440, height: 1040 });
  await showcase.picture('components-light');
  await showcase.setTheme('dark');
  await showcase.picture('components-dark');
  await showcase.setTheme('light');
  await showcase.setSize({ width: 1440, height: 900 });
});

it('controls have their one height, and the small ones can be hit as easily', async () => {
  const { page } = showcase;
  expect(await height(button('Add filter'))).toBe(tokens['size.control.md']);
  expect(await height(button('Small'))).toBe(tokens['size.control.sm']);
  expect(await height(page.locator('.field').first())).toBe(tokens['size.control.md']);
  expect(await height(page.locator('.field--multiline'))).toBeGreaterThanOrEqual(
    tokens['size.field.min-height-multiline'],
  );
  const small = button('Add link').first();
  const { x = 0, y = 0 } = (await small.boundingBox()) ?? {};
  // One pixel outside of what is drawn
  const hit = await page.evaluate(
    ([left, top]) => document.elementFromPoint(left, top)?.closest('button')?.ariaLabel,
    [x - 0.5, y + 5] as const,
  );
  expect(hit).toBe('Add link');
});

it('text of several lines makes its field grow', async () => {
  const field = showcase.page.getByRole('textbox', { name: 'Description' });
  const before = await height(field);
  await field.fill(Array.from({ length: 8 }, (_, line) => `Line ${String(line)}`).join('\n'));
  expect(await height(field)).toBeGreaterThan((before ?? 0) + 50);
  await field.press('Escape');
});

describe('the scrollbar (docs/design.md, 8.16)', () => {
  const area = (name: string) =>
    showcase.page.locator('.scroll-area', { has: showcase.page.getByTestId(name) }).last();
  const bar = () => area('long').locator('.scrollbar--vertical');
  const thumb = () => bar().locator('.scrollbar__thumb');
  const offset = () => showcase.page.getByTestId('long').evaluate((element) => element.scrollTop);
  const opacity = () => bar().evaluate((element) => Number(getComputedStyle(element).opacity));

  it('is there only if there is something to scroll, and takes no room', async () => {
    expect(await area('short').locator('.scrollbar').count()).toBe(0);
    expect(await bar().count()).toBe(1);
    const place = showcase.page.getByTestId('long');
    const [outer, inner] = await place.evaluate((element) => [
      (element as HTMLElement).offsetWidth,
      element.clientWidth,
    ]);
    expect(inner).toBe(outer);
  });

  it('has a grip as wide as the design says, and never too short to take', async () => {
    const { width, height: length } = (await thumb().boundingBox()) ?? {};
    expect(width).toBe(tokens['size.scrollbar.thumb']);
    expect(length).toBe(tokens['size.scrollbar.thumb-min-length']);
    // The page itself is only a little longer than the window: a long grip.
    const page = showcase.page.locator('.showcase > .scrollbar--vertical .scrollbar__thumb');
    const { height: long = 0 } = (await page.boundingBox()) ?? {};
    const [seen = 1, whole = 1] = await showcase.page
      .getByTestId('page')
      .evaluate((element) => [element.clientHeight, element.scrollHeight]);
    expect(long).toBeCloseTo((seen * seen) / whole, 0);
  });

  it('appears under the pointer and while something scrolls, otherwise not', async () => {
    const { page } = showcase;
    await showcase.page.getByTestId('long').scrollIntoViewIfNeeded();
    await page.mouse.move(700, 5);
    await poll(opacity).toBe(0);
    await page.getByTestId('long').hover();
    await poll(opacity).toBe(1);
    await page.mouse.move(700, 5);
    await poll(opacity).toBe(0);
    await page.getByTestId('long').focus();
    await page.keyboard.press('PageDown');
    await poll(opacity).toBeGreaterThan(0);
    await poll(opacity).toBe(0);
  });

  it('moves the content when its grip is pulled, and the grip follows wheel and keys', async () => {
    const { page } = showcase;
    const place = page.getByTestId('long');
    await place.evaluate((element) => {
      element.scrollTop = 0;
    });
    await place.hover();
    await page.mouse.wheel(0, 200);
    await poll(offset).toBe(200);
    await place.focus();
    await page.keyboard.press('Home');
    await poll(offset).toBe(0);
    const { x = 0, y = 0, width = 0, height: length = 0 } = (await thumb().boundingBox()) ?? {};
    const track = (await bar().boundingBox())?.height ?? 0;
    await page.mouse.move(x + width / 2, y + 4);
    await page.mouse.down();
    await page.mouse.move(x + width / 2, y + 4 + (track - length) / 2);
    const whole = await place.evaluate((element) => element.scrollHeight - element.clientHeight);
    expect((await offset()) / whole).toBeCloseTo(0.5, 1);
    // Far beyond the end, and outside of the area
    await page.mouse.move(x + 300, y + 900);
    expect(await offset()).toBeCloseTo(whole, 0);
    await page.mouse.up();
    await page.mouse.move(x + 300, y);
    expect(await offset()).toBeCloseTo(whole, 0);
    // The focus stayed with the content.
    expect(await place.evaluate((element) => element === document.activeElement)).toBe(true);
  });
});

it('menus, popovers and lists open without a violation of the content policy', async () => {
  const { page } = showcase;
  await button('Menu').click();
  await page.getByRole('menuitem', { name: 'Theme' }).hover();
  await page.getByRole('menuitemcheckbox', { name: 'Light' }).waitFor();
  await settled();
  await showcase.picture('component-menu');
  expect(await height(page.getByRole('menuitem', { name: /Open/ }))).toBe(tokens['size.row.md']);
  await page.keyboard.press('Escape');
  await poll(() => page.getByRole('menu').count()).toBe(0);
  await button('Context menu').click({ button: 'right' });
  await page.getByRole('menuitem', { name: /Delete/ }).click();
  await poll(() => page.getByTestId('picked').innerText()).toBe('Delete');
  await button('Context menu').focus();
  await page.keyboard.press('Shift+F10');
  await page.getByRole('menuitem', { name: /Open/ }).waitFor();
  await page.keyboard.press('Escape');
  await button('Popover').click();
  await page.getByRole('dialog', { name: 'Add filter' }).waitFor();
  await settled();
  await showcase.picture('component-popover');
  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'Manufacturer' }).click();
  await page.keyboard.type('1');
  await settled();
  await showcase.picture('component-select');
  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'Disciplines' }).click();
  await settled();
  // The list before gives the focus back late, and must not close this one.
  await page.waitForTimeout(200);
  await page.getByRole('option', { name: 'Software' }).waitFor();
  await showcase.picture('component-multi-select');
  await page.keyboard.press('Escape');
});

describe('the other ways to a context menu (docs/design.md, 2.5)', () => {
  const opens = async () => {
    const { page } = showcase;
    await page.getByRole('menuitem', { name: /Open/ }).waitFor();
    expect(await page.getByRole('menu').count()).toBe(1);
    await page.keyboard.press('Escape');
    await poll(() => page.getByRole('menu').count()).toBe(0);
  };

  describeOn(['darwin'], 'on a Mac', () => {
    it('is a click while Ctrl is held', async () => {
      await button('Context menu').click({ modifiers: ['Control'] });
      await opens();
    });
  });

  describeOn(['linux', 'win32'], 'elsewhere', () => {
    it('is the key for menus', async () => {
      await button('Context menu').focus();
      await showcase.page.keyboard.press('ContextMenu');
      await opens();
    });
  });
});

it('a click from one open list into the next field opens the next list', async () => {
  const { page } = showcase;
  await page.getByRole('combobox', { name: 'Unit' }).click();
  await page.getByRole('option', { name: 'kg' }).waitFor();
  await page.getByRole('combobox', { name: 'Manufacturer' }).click();
  await page.waitForTimeout(300);
  expect(await page.getByRole('option', { name: 'Manufacturer 1', exact: true }).count()).toBe(1);
  expect(await page.getByRole('option', { name: 'kg' }).count()).toBe(0);
  await page.keyboard.press('Escape');
  await poll(() => page.getByRole('listbox').count()).toBe(0);
  const focused = () => page.evaluate(() => document.activeElement?.ariaLabel);
  await poll(focused).toBe('Manufacturer');
});

it('a dialog darkens the window; nothing behind it scrolls or reacts', async () => {
  const { page } = showcase;
  const place = page.getByTestId('page');
  const offset = () => place.evaluate((element) => element.scrollTop);
  await button('Dialog').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await settled();
  await showcase.picture('component-dialog');
  expect((await dialog.boundingBox())?.width).toBe(tokens['size.dialog.width-sm']);
  const before = await offset();
  await page.mouse.move(100, 100);
  await page.mouse.wheel(0, 300);
  await page.mouse.move(100, 800);
  await page.mouse.wheel(0, -300);
  await page.mouse.click(60, 100);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(200);
  expect(await offset()).toBe(before);
  expect(await dialog.count()).toBe(1);
  expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Cancel');
  await page.keyboard.press('Escape');
  await poll(() => dialog.count()).toBe(0);
  await poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe('Dialog');
  await button('Dialog with a form').click();
  await settled();
  await showcase.picture('component-dialog-form');
  // A list inside of the dialog lies above it and can be used.
  await dialog.getByRole('combobox', { name: 'Unit' }).click();
  await page.getByRole('option', { name: 'kg' }).click();
  expect(await dialog.getByRole('combobox', { name: 'Unit' }).innerText()).toBe('kg');
  await page.keyboard.press('Escape');
  await poll(() => dialog.count()).toBe(0);
});

describe('what is closed while it still appears (16)', () => {
  /**
   * How long each motion takes here, in milliseconds: so long that a computer that
   * is four times slower still closes it in the middle of it. Every test says how
   * much of this time it has needed.
   */
  const MOTION = 3000;
  const tell = (what: string, needed: number) => {
    console.log(`[motion] ${what}: ${needed.toFixed(0)} of ${String(MOTION)} ms`);
  };
  const setSlow = (isSlow: boolean) =>
    showcase.page.evaluate(
      ([wanted, time]) => {
        const { style } = document.documentElement;
        for (const name of ['normal', 'slow', 'fast']) {
          const variable = `--motion-duration-${name}`;
          if (wanted) style.setProperty(variable, `${String(time)}ms`);
          else style.removeProperty(variable);
        }
      },
      [isSlow, MOTION] as const,
    );
  beforeAll(() => setSlow(true));
  afterAll(() => setSlow(false));

  /** What the page notes while something is closed. */
  interface Seen {
    lingered: Promise<number>;
    /** The highest opacity after it was closed. */
    brightest: number;
    closedAt: number | undefined;
  }
  /** Opens it, closes it at once, and gives how long it still was there, in milliseconds. */
  const lingers = async (
    selector: string,
    open: () => Promise<void>,
    close = () => showcase.page.keyboard.press('Escape'),
  ) => {
    const { page } = showcase;
    await open();
    const surface = page.locator(selector);
    await surface.waitFor();
    const motions = await surface.evaluate((element) =>
      element.getAnimations().map(({ playState, currentTime }) => ({ playState, currentTime })),
    );
    expect(motions, 'it still appears').toEqual([
      { playState: 'running', currentTime: expect.any(Number) as number },
    ]);
    // Its end is seen in the page itself; from here it would be seen too late.
    await page.evaluate((wanted) => {
      const seen = globalThis as unknown as Seen;
      seen.brightest = 0;
      seen.closedAt = undefined;
      seen.lingered = new Promise((resolve) => {
        let start: number | undefined;
        const look = () => {
          const element = document.querySelector(wanted);
          if (element?.matches('[data-state="closed"]')) {
            // "fade-in" is paused from the moment on in which it was closed.
            seen.closedAt ??= Number(element.getAnimations()[0]?.currentTime);
            start ??= performance.now();
            seen.brightest = Math.max(seen.brightest, Number(getComputedStyle(element).opacity));
          }
          if (element) requestAnimationFrame(look);
          else resolve(start === undefined ? 0 : performance.now() - start);
        };
        look();
      });
    }, selector);
    await close();
    const time = await page.evaluate(() => (globalThis as unknown as Seen).lingered);
    // How much more could be seen after closing than at that moment.
    const { flash, closedAt } = await page.evaluate((duration) => {
      const { brightest, closedAt } = globalThis as unknown as Seen;
      const probe = document.body.appendChild(document.createElement('i'));
      const easing = getComputedStyle(probe).getPropertyValue('--motion-easing-standard');
      const appearing = probe.animate({ opacity: [0, 1] }, { duration, easing });
      appearing.pause();
      appearing.currentTime = closedAt ?? 0;
      const before = Number(getComputedStyle(probe).opacity);
      probe.remove();
      return { flash: brightest - before, closedAt };
    }, MOTION);
    tell(`${selector} was closed after`, closedAt ?? NaN);
    tell(`${selector} faded for`, time);
    console.log(`[motion] ${selector} got brighter by ${flash.toFixed(3)} of 0.1`);
    expect(flash, 'it does not flash').toBeLessThan(0.1);
    return time;
  };
  /** How far the fading is, in milliseconds since it was closed. */
  const fadedFor = (surface: Locator) =>
    surface.evaluate((element) => Number(element.getAnimations().at(-1)?.currentTime));
  const enter = (name: string) => async () => {
    await button(name).focus();
    await showcase.page.keyboard.press('Enter');
  };
  const expectFading = (time: number) => {
    expect(time).toBeGreaterThan(0.85 * MOTION);
    expect(time).toBeLessThan(1.5 * MOTION);
  };

  it('fades away all the same: a dialog and a menu', async () => {
    expectFading(await lingers('.dialog', enter('Dialog')));
    expectFading(await lingers('.menu', enter('Menu')));
  });

  it('so does a popover, a list of choices and a tooltip', async () => {
    expectFading(await lingers('.popover', enter('Popover')));
    const unit = showcase.page.getByRole('combobox', { name: 'Unit' });
    expectFading(
      await lingers('.choice-list', async () => {
        await unit.focus();
        await showcase.page.keyboard.press('Enter');
      }),
    );
    const { mouse } = showcase.page;
    const away = () => mouse.move(700, 5);
    await away();
    expectFading(await lingers('.tooltip', () => button('Add link').first().hover(), away));
  });

  it('and a toast', async () => {
    const newest = '.toast:last-child';
    await enter('Toasts')();
    const toast = showcase.page.locator('.toast').last();
    await toast.waitFor();
    const count = await showcase.page.locator('.toast').count();
    expect(await toast.getAttribute('data-state')).toBe('open');
    await toast.getByRole('button', { name: 'Close' }).click({ force: true });
    expect(await showcase.page.locator('.toast').count(), newest).toBe(count);
    expect(await toast.getAttribute('data-state')).toBe('closed');
    tell('a closed toast was looked at after', await fadedFor(toast));
    await poll(() => showcase.page.locator('.toast').count()).toBe(count - 1);
  });

  it('can be opened again while it still fades, and then stays', async () => {
    const { page } = showcase;
    for (const [name, selector] of [
      ['Menu', '.menu'],
      ['Popover', '.popover'],
    ] as const) {
      const open = page.locator(`${selector}[data-state="open"]`);
      await button(name).click();
      await open.waitFor();
      await page.keyboard.press('Escape');
      const closed = page.locator(`${selector}[data-state="closed"]`);
      await closed.waitFor();
      await button(name).hover();
      const needed = await fadedFor(closed);
      await page.mouse.down();
      await page.mouse.up();
      await open.waitFor();
      tell(`${selector} was opened again after about`, needed);
      await page.waitForTimeout(1.3 * MOTION);
      expect(await open.count(), name).toBe(1);
      // Another click elsewhere has the focus, also after the last of it is gone.
      await page.keyboard.press('Escape');
      const field = page.getByRole('textbox', { name: 'Description' });
      await field.click();
      await poll(() => page.locator(selector).count()).toBe(0);
      await page.waitForTimeout(100);
      expect(await field.evaluate((one) => one === document.activeElement), name).toBe(true);
    }
  });

  it('because no name of a motion contains the name of another one', async () => {
    const names = await showcase.page.evaluate(() =>
      [...document.styleSheets]
        .flatMap(({ cssRules }) => [...cssRules])
        .filter((rule) => rule instanceof CSSKeyframesRule)
        .map(({ name }) => name),
    );
    expect(names.length).toBeGreaterThan(3);
    const inside = names.flatMap((one) =>
      names.filter((other) => other !== one && other.includes(one)).map((other) => [one, other]),
    );
    expect(inside).toEqual([]);
  });
});

it('toasts stand at the bottom right, the newest one below', async () => {
  const { page } = showcase;
  await button('Toasts').click();
  await settled();
  await showcase.picture('component-toasts');
  const places = await page.locator('.toast').evaluateAll((all) =>
    all.map((toast) => {
      const { right, bottom, width } = toast.getBoundingClientRect();
      return { right: window.innerWidth - right, bottom: window.innerHeight - bottom, width };
    }),
  );
  expect(places).toHaveLength(3);
  expect(places.at(-1)).toMatchObject({ right: tokens['space.6'], bottom: tokens['space.6'] });
  expect(places.map(({ bottom }) => bottom)).toEqual(
    places.map(({ bottom }) => bottom).toSorted((a, b) => b - a),
  );
  for (const { width } of places) {
    expect(width).toBeGreaterThanOrEqual(tokens['size.toast.min-width']);
    expect(width).toBeLessThanOrEqual(tokens['size.toast.max-width']);
  }
});

it('a shortened title shows all of it in its tooltip, a title that fits does not', async () => {
  const { page } = showcase;
  await page.locator('.showcase__narrow .objref__title').first().hover();
  await page.locator('.tooltip', { hasText: 'A title that is much too long' }).waitFor();
  await page.mouse.move(700, 5);
  await poll(() => page.locator('.tooltip').count()).toBe(0);
});

describe('settings of the system', () => {
  const value = (name: string) =>
    showcase.page.evaluate(
      (variable) => getComputedStyle(document.documentElement).getPropertyValue(variable),
      name,
    );

  it('more contrast: stronger lines, and no text is held back (3.5)', async () => {
    const [strong, text] = [
      await value('--color-border-strong'),
      await value('--color-text-default'),
    ];
    expect(await value('--color-border-default')).not.toBe(strong);
    for (const colorScheme of ['light', 'dark'] as const) {
      await showcase.page.emulateMedia({ contrast: 'more', colorScheme });
      const wanted = await value('--color-border-strong');
      expect(await value('--color-border-default')).toBe(wanted);
      expect(await value('--color-border-subtle')).toBe(wanted);
      expect(await value('--color-text-muted')).toBe(await value('--color-text-default'));
    }
    await showcase.page.emulateMedia({ contrast: null, colorScheme: 'light' });
    expect(await value('--color-text-muted')).not.toBe(text);
  });

  it('colors of the system: what was only a surface gets a line (3.5)', async () => {
    const { page } = showcase;
    await page.emulateMedia({ forcedColors: 'active' });
    const pressed = await button('Functions').evaluate(
      (element) => getComputedStyle(element).outlineStyle,
    );
    expect(pressed).toBe('solid');
    await button('Menu').focus();
    await page.keyboard.press('Enter');
    const marked = page.getByRole('menuitem', { name: /Open/ });
    await marked.waitFor();
    expect(await marked.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe(
      'solid',
    );
    await settled();
    await showcase.picture('component-menu-forced-colors');
    await page.keyboard.press('Escape');
    await page.emulateMedia({ forcedColors: null });
  });

  it('less motion: what appears is there at once, and the waiting sign stands still (16)', async () => {
    const { page } = showcase;
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await value('--motion-duration-normal')).toBe('0s');
    expect(await value('--motion-duration-slow')).toBe('0s');
    expect(await value('--motion-duration-fast')).toBe('80ms');
    const spinner = page.locator('.waiting .spinner');
    expect(await spinner.evaluate((element) => getComputedStyle(element).animationName)).toBe(
      'none',
    );
    await page.emulateMedia({ reducedMotion: null });
  });
});

it('has complained about nothing', () => {
  expect(showcase.complaints).toEqual([]);
});
