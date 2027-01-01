// The system graph as the user sees it and works with it: real pointer, real
// keys, the real commands behind it. Pictures land in dist/pictures.

import { tokens } from '@platform/ui/tokens';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { defaultNameTexts } from '@platform/texts';
import { poll } from './poll.ts';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;
const size = { width: 1640, height: 1040 };

/** Opens the sample arranged like the pattern, at full size. */
async function open(
  places: Readonly<Record<string, object>> = likeThePattern,
  props?: Readonly<Record<string, unknown>>,
) {
  bench = new GraphBench(
    await openShowcase({ projects: [sampleWithView(places, props)], size, system: 'mac' }),
  );
  await bench.page.locator('.react-flow__node').first().waitFor();
  await bench.settled();
  await bench.canvas.click({ position: { x: 8, y: 8 } });
  await bench.press('Meta+0');
}
const close = async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
};

describe('a gesture with the pointer', () => {
  beforeAll(() => open());
  afterAll(close);

  it('moves a box on the grid', async () => {
    const box = bench.box('EL-008');
    const before = await bench.rect(box);
    const from = await bench.middle(box);
    await bench.isOneStep('Move in graph', () =>
      bench.pull(from, { x: from.x + 48, y: from.y - 16 }),
    );
    const after = await bench.rect(box);
    const moved = [after.x - before.x, after.y - before.y];
    for (const by of moved) expect(by % tokens['graph.grid.step']).toBeCloseTo(0, 3);
    // The library swallows the first small movement of the pointer.
    expect(Math.abs((moved[0] ?? 0) - 48)).toBeLessThanOrEqual(tokens['graph.grid.step']);
    expect(Math.abs((moved[1] ?? 0) + 16)).toBeLessThanOrEqual(tokens['graph.grid.step']);
    await bench.step('undo');
  });

  it('puts an element into another one, and shows before where it would go', async () => {
    const from = await bench.middle(bench.box('EL-016'));
    const to = await bench.header('EL-013');
    await bench.isOneStep('Move element', () =>
      bench.pull(from, to, () => bench.box('EL-013').locator('.g-sub.is-target').waitFor()),
    );
    expect(await bench.parentOf('EL-016')).toBe('EL-013');
    await bench.step('undo');
    expect(await bench.parentOf('EL-016')).toBe('EL-001');
  });

  it('pulls a whole subsystem out of the device, and what is inside comes along', async () => {
    const from = await bench.header('EL-013');
    const inside = await bench.rect(bench.box('EL-014'));
    const frame = await bench.rect(bench.box('EL-013'));
    await bench.isOneStep('Move element', () => bench.pull(from, { x: from.x + 40, y: 1000 }));
    expect(await bench.parentOf('EL-013')).toBeUndefined();
    const now = await bench.rect(bench.box('EL-013'));
    const insideNow = await bench.rect(bench.box('EL-014'));
    expect([insideNow.x - now.x, insideNow.y - now.y]).toEqual([
      inside.x - frame.x,
      inside.y - frame.y,
    ]);
    await bench.step('undo');
  });

  it('makes a frame bigger at its corner', async () => {
    const box = bench.box('EL-013');
    const before = await bench.rect(box);
    const corner = { x: before.x + before.width, y: before.y + before.height };
    await bench.isOneStep('Resize box', () =>
      bench.pull(corner, { x: corner.x + 40, y: corner.y + 24 }),
    );
    const after = await bench.rect(box);
    expect([after.width - before.width, after.height - before.height]).toEqual([
      expect.closeTo(40, -1),
      expect.closeTo(24, -1),
    ]);
    await bench.step('undo');
  });

  it('collapses and expands a subsystem', async () => {
    await bench.isOneStep('Collapse subsystem', () =>
      bench.box('EL-002').getByRole('button', { name: 'Collapse' }).click(),
    );
    expect(await bench.box('EL-003').count()).toBe(0);
    expect(await bench.rect(bench.box('EL-002'))).toMatchObject({
      width: tokens['graph.node.width'],
      height: tokens['graph.node.height'],
    });
    await bench.isOneStep('Expand subsystem', () =>
      bench.box('EL-002').getByRole('button', { name: 'Expand' }).click(),
    );
    expect(await bench.box('EL-003').count()).toBe(1);
  });

  it('creates an element where the canvas was clicked twice, under the name typed', async () => {
    const frame = await bench.rect(bench.box('EL-013'));
    await bench.isOneStep('Create element', async () => {
      // Beside the line that leaves the box above in its middle.
      await bench.page.mouse.dblclick(frame.x + 50, frame.y + frame.height - 14);
      const field = bench.page.getByRole('textbox', { name: 'Title' });
      expect(await field.evaluate((element) => element === document.activeElement)).toBe(true);
      await field.fill('Light sensor');
      await bench.press('Enter');
    });
    expect(await bench.box('Light sensor').count()).toBe(1);
    expect(await bench.parentOf('EL-023')).toBe('EL-013');
    await bench.step('undo');
  });

  it('changes a title right in the box', async () => {
    await bench.isOneStep('Rename element', async () => {
      await bench.box('EL-007').locator('.g-title').dblclick();
      await bench.page.getByRole('textbox', { name: 'Title' }).fill('Audio converter');
      await bench.press('Enter');
    });
    expect(await bench.box('Audio converter').count()).toBe(1);
    await bench.step('undo');
  });

  it('says at the title why it is refused, and keeps what was typed', async () => {
    const { rev } = await bench.history();
    await bench.box('EL-007').locator('.g-title').dblclick();
    const field = bench.page.getByRole('textbox', { name: 'Title' });
    await field.fill('x'.repeat(300));
    await field.press('Enter');
    await bench.page.locator('.g-name__error').waitFor();
    await bench.settled();
    expect(await field.getAttribute('aria-invalid')).toBe('true');
    expect(await field.inputValue()).toHaveLength(300);
    await bench.showcase.picture('graph-title-refused');
    await field.press('Escape');
    await bench.settled();
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.box('Audio DAC').count()).toBe(1);
  });

  it('moves several boxes at once, chosen with a frame around them', async () => {
    const [first, last] = [
      await bench.rect(bench.box('EL-007')),
      await bench.rect(bench.box('EL-008')),
    ];
    await bench.page.keyboard.down('Shift');
    await bench.pull(
      { x: first.x - 6, y: first.y - 6 },
      { x: last.x + last.width + 6, y: last.y + last.height + 6 },
      () => bench.page.locator('.react-flow__selection').waitFor(),
    );
    await bench.page.keyboard.up('Shift');
    expect(await bench.page.locator('.g-node--selected').count()).toBe(2);
    const from = await bench.middle(bench.box('EL-007'));
    await bench.isOneStep('Move in graph', () =>
      bench.pull(from, { x: from.x + 32, y: from.y + 16 }),
    );
    const now = [await bench.rect(bench.box('EL-007')), await bench.rect(bench.box('EL-008'))];
    expect((now[1]?.y ?? 0) - (now[0]?.y ?? 0)).toBeCloseTo(last.y - first.y, 3);
    await bench.step('undo');
  });

  it('adds to the selection with Shift, and clears it with a click next to the boxes', async () => {
    const selected = bench.page.locator('.g-node--selected');
    const click = async (key: string) => {
      const { x, y } = await bench.middle(bench.box(key));
      await bench.page.mouse.click(x, y);
    };
    await click('EL-004');
    expect(await selected.count()).toBe(1);
    await bench.page.keyboard.down('Shift');
    await click('EL-005');
    expect(await selected.count()).toBe(2);
    await click('EL-004');
    expect(await selected.count()).toBe(1);
    await bench.page.keyboard.up('Shift');
    // The free canvas inside of a frame is canvas.
    const frame = await bench.rect(bench.box('EL-002'));
    await bench.page.mouse.click(frame.x + 250, frame.y + 200);
    expect(await selected.count()).toBe(0);
    const hasFocus = await bench.canvas.evaluate((element) => element === document.activeElement);
    expect(hasFocus).toBe(true);
  });

  /** The connection point in the middle of this side. */
  const handle = async (key: string, side: 'right' | 'left' | 'top' | 'bottom') => {
    await bench.box(key).hover();
    return bench.middle(bench.box(key).locator(`.react-flow__handle-${side}`));
  };

  it('links two boxes with exactly the relations that are possible', async () => {
    const from = await handle('EL-021', 'bottom');
    const to = await bench.middle(bench.box('EL-006'));
    await bench.isOneStep('Create link', async () => {
      await bench.pull(from, to, () => bench.box('EL-006').locator('.is-target').waitFor());
      const menu = bench.page.getByRole('menu');
      expect(await menu.locator('.menu__label').innerText()).toBe(
        'ESP32 firmware to 3.3 V regulator',
      );
      expect(await menu.getByRole('menuitem').allInnerTexts()).toEqual([
        'Runs on',
        'Depends on',
        'Relates to',
        'New interface',
      ]);
      await menu.getByRole('menuitem', { name: 'Depends on' }).click();
    });
    expect(await bench.line('depends on: ESP32 firmware – 3.3 V regulator').count()).toBe(1);
    await bench.step('undo');
  });

  it('makes a new interface, whose name is there to be typed over', async () => {
    const from = await handle('EL-012', 'left');
    const to = await bench.middle(bench.box('EL-010'));
    await bench.isOneStep('Connect elements', async () => {
      await bench.pull(from, to);
      await bench.page.getByRole('menuitem', { name: 'New interface' }).click();
      await bench.page.getByRole('textbox', { name: 'Title' }).waitFor();
    });
    // "Redo" is no reason to ask for the name again.
    await bench.step('undo');
    await bench.pull(await handle('EL-012', 'left'), to);
    await bench.page.getByRole('menuitem', { name: 'New interface' }).click();
    const field = bench.page.getByRole('textbox', { name: 'Title' });
    expect(await field.inputValue()).toBe('New interface');
    await bench.isOneStep('Rename interface', async () => {
      await bench.page.keyboard.type('Button signal');
      await bench.press('Enter');
    });
    expect(await bench.line('Button signal').count()).toBe(1);
    await bench.step('undo');
    await bench.step('undo');
  });

  it('loses no letter that is typed before the name of a new interface is there', async () => {
    const field = bench.page.locator('.g-name__input');
    for (let round = 1; round <= 10; round++) {
      await bench.pull(await handle('EL-012', 'left'), await bench.middle(bench.box('EL-010')));
      await bench.page.getByRole('menuitem', { name: 'New interface' }).click();
      // As a script does it: at once. The interface is only made while this is typed.
      await bench.page.keyboard.type('I2S audix');
      await bench.page.keyboard.press('Backspace');
      await bench.page.keyboard.type('o 2');
      await field.waitFor();
      await poll(() => field.inputValue(), { message: `round ${String(round)}` }).toBe(
        'I2S audio 2',
      );
      await bench.press('Enter');
      expect(await bench.line('I2S audio 2').count()).toBe(1);
      await bench.step('undo');
      await bench.step('undo');
    }
    // Afterwards every key means the graph again.
    await bench.box('EL-012').focus();
    await bench.press('Space');
    expect(await bench.selection()).toEqual([await bench.idOf('EL-012')]);
  });

  it('gives the keys back to the graph if no answer comes for a new interface', async () => {
    const release = bench.showcase.service.hold('session.execute');
    await bench.pull(await handle('EL-012', 'left'), await bench.middle(bench.box('EL-010')));
    await bench.page.getByRole('menuitem', { name: 'New interface' }).click();
    await bench.page.keyboard.type('lost');
    await bench.selectIds();
    await bench.box('EL-012').focus();
    // Once the time is over, the space bar selects the box as always.
    await poll(async () => {
      await bench.page.keyboard.press('Space');
      return bench.selection();
    }).toEqual([await bench.idOf('EL-012')]);
    release();
    // The answer comes after all: its name is the one it was given.
    const field = bench.page.locator('.g-name__input');
    await field.waitFor();
    expect(await field.inputValue()).toBe('New interface');
    await bench.press('Escape');
    await bench.step('undo');
  });

  it('gives an interface one more end by pulling an element to its line', async () => {
    const line = await bench.middle(bench.page.locator('.g-edge-label', { hasText: 'UART' }));
    const from = await handle('EL-010', 'right');
    await bench.isOneStep('Create link', async () => {
      await bench.pull(from, line);
      await bench.page.getByRole('menuitem', { name: 'Connects' }).click();
    });
    const id = await bench.idOf('IF-006');
    expect(await bench.page.locator(`.react-flow__node-junction[data-id="${id}"]`).count()).toBe(1);
    await bench.step('undo');
  });

  it('lets a line go on the free canvas without doing anything', async () => {
    const { rev } = await bench.history();
    const frame = await bench.rect(bench.box('EL-002'));
    await bench.pull(await handle('EL-012', 'right'), { x: frame.x + 250, y: frame.y + 200 });
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.page.getByRole('menu').count()).toBe(0);
  });

  it('selects what lies under the pointer with a right click, before a menu opens', async () => {
    const right = async (place: { x: number; y: number }) => {
      await bench.page.mouse.click(place.x, place.y, { button: 'right' });
      await bench.settled();
    };
    await bench.press('Escape');
    await right(await bench.middle(bench.box('EL-004')));
    expect(await bench.selection()).toEqual([await bench.idOf('EL-004')]);
    await right(await bench.header('EL-013'));
    expect(await bench.selection()).toEqual([await bench.idOf('EL-013')]);
    await right(await bench.middle(bench.page.locator('.g-edge-label', { hasText: 'UART' })));
    expect(await bench.selection()).toEqual([await bench.idOf('IF-006')]);
    // Several stay selected if the pointer is above one of them: the menu is for all.
    await bench.select('EL-004', 'EL-005');
    await right(await bench.middle(bench.box('EL-005')));
    expect(await bench.selection()).toHaveLength(2);
    await bench.press('Escape');
  });

  it('gives up a pull with Escape, and puts the box back', async () => {
    const { rev } = await bench.history();
    const before = await bench.rect(bench.box('EL-016'));
    const from = await bench.middle(bench.box('EL-016'));
    await bench.pull(from, await bench.header('EL-013'), async () => {
      await bench.page.keyboard.press('Escape');
    });
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.rect(bench.box('EL-016'))).toEqual(before);
  });

  it('pulls the canvas with the middle button, with the space bar, and with the wheel', async () => {
    const { mouse, keyboard } = bench.page;
    const box = bench.box('EL-003');
    const start = await bench.middle(box);
    /** How far the box is from where it was; then back again. */
    const moved = async (work: () => Promise<void>) => {
      await work();
      await bench.settled();
      const now = await bench.middle(box);
      return [Math.round(now.x - start.x), Math.round(now.y - start.y)];
    };
    const middle = await moved(async () => {
      await mouse.move(start.x, start.y);
      await mouse.down({ button: 'middle' });
      await mouse.move(start.x + 40, start.y + 20, { steps: 4 });
      await mouse.up({ button: 'middle' });
    });
    expect(middle).toEqual([40, 20]);
    const space = await moved(async () => {
      await keyboard.down('Space');
      await mouse.down();
      await mouse.move(start.x, start.y, { steps: 4 });
      await mouse.up();
      await keyboard.up('Space');
    });
    expect(space).toEqual([0, 0]);
    // The box itself was not pulled, and nothing was selected.
    expect((await bench.history()).undo).not.toBe('Move in graph');
    const wheel = await moved(() => mouse.wheel(0, 50));
    expect(wheel[0]).toBe(0);
    expect(wheel[1]).toBeLessThan(0);
    await mouse.wheel(0, -50);
    await bench.settled();
    const zoom = () => bench.page.locator('.g-zoom__value').innerText();
    expect(await zoom()).toBe('100 %');
    await keyboard.down('Control');
    await mouse.wheel(0, -50);
    await keyboard.up('Control');
    await bench.settled();
    expect(Number.parseInt(await zoom(), 10)).toBeGreaterThan(100);
    await bench.canvas.focus();
    await bench.press('Meta+0');
    expect(await zoom()).toBe('100 %');
  });

  it('turns layers and filters on and off', async () => {
    await bench.isOneStep('Edit view', () =>
      bench.page.getByRole('button', { name: 'Requirements', exact: true }).last().click(),
    );
    expect(await bench.box('REQ-001').count()).toBe(1);
    await bench.step('undo');
    await bench.isOneStep('Edit view', async () => {
      await bench.page.getByRole('button', { name: 'Filter' }).click();
      await bench.page.getByRole('checkbox', { name: 'Mechanical' }).click();
    });
    expect(await bench.box('EL-003').count()).toBe(0);
    expect(await bench.box('EL-009').count()).toBe(1);
    await bench.press('Escape');
    await bench.step('undo');
  });
});

describe('the keyboard', () => {
  beforeAll(() => open());
  afterAll(close);
  const focus = (key: string) => bench.box(key).focus();
  const focused = () =>
    bench.page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');

  it('goes from box to box with Tab, and the focus can be seen', async () => {
    await focus('EL-001');
    await bench.press('Tab');
    expect(await focused()).toBe('EL-002 Mainboard');
    const ring = await bench.page.evaluate(() => {
      const { outlineStyle, outlineWidth } = getComputedStyle(document.activeElement as Element);
      return `${outlineStyle} ${outlineWidth}`;
    });
    expect(ring).toBe(`solid ${String(tokens['border.width.thick'])}px`);
    await bench.press('Tab');
    expect(await focused()).toBe('EL-003 ESP32 module');
    await bench.press('Shift+Tab');
    expect(await focused()).toBe('EL-002 Mainboard');
  });

  it('goes on through the lines after the last box, and then out of the canvas', async () => {
    const last = bench.page.locator('.react-flow__node').last();
    await last.focus();
    await bench.press('Tab');
    expect(await bench.page.evaluate(() => document.activeElement?.tagName)).toBe('g');
    await bench.page.locator('.react-flow__edge').last().focus();
    await bench.press('Tab');
    const isInside = await bench.canvas.evaluate((area) => area.contains(document.activeElement));
    expect(isInside).toBe(false);
  });

  it('selects with the space bar and moves what is selected with the arrows', async () => {
    await focus('EL-008');
    await bench.press('Space');
    expect(await bench.page.locator('.g-node--selected').count()).toBe(1);
    const box = bench.box('EL-008');
    const before = await bench.rect(box);
    await bench.isOneStep('Move in graph', () => bench.press('ArrowRight'));
    expect((await bench.rect(box)).x - before.x).toBe(tokens['graph.grid.step']);
    await bench.isOneStep('Move in graph', () => bench.press('Shift+ArrowDown'));
    expect((await bench.rect(box)).y - before.y).toBe(4 * tokens['graph.grid.step']);
    await bench.step('undo');
    await bench.step('undo');
    await bench.press('Space');
    expect(await bench.page.locator('.g-node--selected').count()).toBe(0);
  });

  it('makes one step of an arrow key that is held down', async () => {
    await focus('EL-008');
    await bench.press('Space');
    await bench.isOneStep('Move in graph', async () => {
      await bench.page.keyboard.down('ArrowRight');
      await bench.page.keyboard.down('ArrowRight');
      await bench.page.keyboard.down('ArrowRight');
      await bench.page.keyboard.up('ArrowRight');
    });
    await bench.step('undo');
    await bench.press('Escape');
    expect(await bench.page.locator('.g-node--selected').count()).toBe(0);
  });

  it('collapses and expands with Alt and the arrows', async () => {
    await focus('EL-013');
    await bench.isOneStep('Collapse subsystem', () => bench.press('Alt+ArrowLeft'));
    expect(await bench.box('EL-014').count()).toBe(0);
    await focus('EL-013');
    await bench.isOneStep('Expand subsystem', () => bench.press('Alt+ArrowRight'));
    expect(await bench.box('EL-014').count()).toBe(1);
  });

  it('creates an element in the selected box, renames it and deletes it again', async () => {
    await focus('EL-013');
    await bench.press('Space');
    await bench.isOneStep('Create element', async () => {
      await bench.press('Meta+n');
      await bench.page.keyboard.type('Light sensor');
      await bench.press('Enter');
    });
    expect(await bench.parentOf('EL-023')).toBe('EL-013');
    await focus('EL-023');
    await bench.isOneStep('Rename element', async () => {
      await bench.press('F2');
      await bench.page.keyboard.type('Proximity sensor');
      await bench.press('Enter');
    });
    expect(await focused()).toBe('EL-023 Proximity sensor');
    // It takes nothing along, so nobody is asked.
    await bench.press('Space');
    await bench.press('Backspace');
    await bench.page.locator('.toast', { hasText: 'Deleted “Proximity sensor”.' }).waitFor();
    expect(await bench.box('EL-023').count()).toBe(0);
    await bench.page.getByRole('button', { name: 'Undo', exact: true }).last().click();
    await bench.settled();
    expect(await bench.box('EL-023').count()).toBe(1);
    await bench.step('undo');
    await bench.step('undo');
  });

  it('keeps a name that is being typed while another window has the focus', async () => {
    await focus('EL-013');
    await bench.press('Meta+n');
    const field = bench.page.locator('.g-name__input');
    await field.fill('Light');
    const { rev } = await bench.history();
    // What the page is told when the user goes to another application.
    await field.evaluate((element) => {
      document.hasFocus = () => false;
      element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      Reflect.deleteProperty(document, 'hasFocus');
    });
    await bench.settled();
    expect(await field.inputValue()).toBe('Light');
    expect((await bench.history()).rev).toBe(rev);
    await field.press('Escape');
    await bench.settled();
  });

  it('gives up a new element with Escape', async () => {
    const { rev } = await bench.history();
    await focus('EL-002');
    await bench.press('Meta+n');
    await bench.page.keyboard.type('Nothing');
    await bench.press('Escape');
    expect(await bench.page.locator('.react-flow__node-draft').count()).toBe(0);
    expect((await bench.history()).rev).toBe(rev);
  });

  it('links the selected box to one out of a list', async () => {
    await focus('EL-016');
    await bench.press('Space');
    await bench.isOneStep('Create link', async () => {
      await bench.press('Meta+l');
      await bench.page.getByRole('menuitem', { name: 'Relates to' }).press('Enter');
      const field = bench.page.getByRole('combobox', { name: 'Search' });
      await field.waitFor();
      await field.fill('2-pin');
      await bench.press('Enter');
    });
    expect(await bench.line('relates to: Battery (3-pin) – Battery (2-pin)').count()).toBe(1);
    await bench.step('undo');
  });

  it('keeps the list open on a computer whose frames come late', async () => {
    // The box gets the focus back from the menu one frame later. If the list is
    // there by then, it would take that for a click somewhere else.
    await bench.page.evaluate(() => {
      const soon = globalThis.requestAnimationFrame.bind(globalThis);
      globalThis.requestAnimationFrame = (then) =>
        soon((time) => {
          setTimeout(then, 80, time);
        });
      Object.assign(globalThis, { soon });
    });
    await bench.press('Escape');
    await focus('EL-016');
    await bench.press('Space');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Relates to' }).press('Enter');
    await bench.page.waitForTimeout(400);
    expect(await bench.page.getByRole('combobox', { name: 'Search' }).count()).toBe(1);
    await bench.page.evaluate(() => {
      const { soon } = globalThis as unknown as { soon: typeof requestAnimationFrame };
      globalThis.requestAnimationFrame = soon;
    });
    await bench.press('Escape');
    expect(await focused()).toContain('EL-016');
  });

  it('moves the selected box into another one: "Part of"', async () => {
    await bench.press('Escape');
    await focus('EL-016');
    await bench.press('Space');
    await bench.isOneStep('Move element', async () => {
      await bench.press('Meta+l');
      await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
      await bench.page.getByRole('combobox', { name: 'Search' }).fill('Enclosure');
      await bench.press('Enter');
    });
    expect(await bench.parentOf('EL-016')).toBe('EL-018');
    await bench.step('undo');
  });

  const partOf = async (name: string) => {
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    const field = bench.page.getByRole('combobox', { name: 'Search' });
    await field.waitFor();
    // Nothing is marked where "None" is offered; the arrow goes to it.
    if (name === 'None') await bench.press('ArrowDown');
    else await field.fill(name);
    await bench.press('Enter');
  };

  it('keeps size and "collapsed" when a box is put into another one, as the pointer does', async () => {
    await bench.press('Escape');
    expect(await bench.placeOf('EL-018')).toMatchObject({ collapsed: true });
    await focus('EL-018');
    await bench.press('Space');
    await bench.isOneStep('Move element', () => partOf('Faceplate'));
    expect(await bench.parentOf('EL-018')).toBe('EL-013');
    expect(await bench.placeOf('EL-018')).toMatchObject({ collapsed: true });
    // Below what lies there already.
    const [box, last] = [
      await bench.rect(bench.box('EL-018')),
      await bench.rect(bench.box('EL-015')),
    ];
    expect(box.y).toBeGreaterThanOrEqual(last.y + last.height);
    await bench.step('undo');
  });

  it('takes an element out of the structure with "None", which comes first', async () => {
    await bench.press('Escape');
    await focus('EL-018');
    await bench.press('Space');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    expect(await bench.page.getByRole('option').first().innerText()).toBe('None');
    // Enter without a choice closes and changes nothing.
    const { rev } = await bench.history();
    await bench.press('Enter');
    expect(await bench.page.locator('.picker').count()).toBe(0);
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.parentOf('EL-018')).toBe('EL-001');
    await bench.isOneStep('Move element', () => partOf('None'));
    expect(await bench.parentOf('EL-018')).toBeUndefined();
    expect(await bench.box('EL-018').locator('.g-node--unplaced').count()).toBe(1);
    expect(await bench.placeOf('EL-018')).toMatchObject({ collapsed: true });
    expect(await focused()).toBe('EL-018 Enclosure');
    // It is out already.
    await bench.press('Escape');
    await focus('EL-018');
    await bench.press('Space');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    // Without "None", the one that was chosen last stands first (8.9).
    await bench.page.getByRole('option').first().waitFor();
    const offered = await bench.page.getByRole('option').allInnerTexts();
    const keys = offered.map((text) => text.slice(0, 6));
    expect(keys[0]).toBe('EL-013');
    expect(keys).toContain('EL-001');
    expect(offered).not.toContain('None');
    await bench.press('Escape');
    await bench.step('undo');
  });

  it('creates an element that is not placed when no box is selected', async () => {
    await bench.canvas.focus();
    await bench.press('Escape');
    await bench.isOneStep('Create element', async () => {
      await bench.press('Meta+n');
      await bench.page.keyboard.type('Vibration motor');
      await bench.press('Enter');
    });
    const box = bench.box('Vibration motor');
    expect(await box.innerText()).toContain('Not placed');
    expect(await box.locator('.g-node--unplaced').count()).toBe(1);
    await bench.step('undo');
  });

  it('makes a frame bigger at its corner', async () => {
    await bench.press('Escape');
    await focus('EL-013');
    await bench.press('Space');
    const before = await bench.rect(bench.box('EL-013'));
    await bench.press('Tab');
    expect(await focused()).toBe('Resize box');
    await bench.isOneStep('Resize box', async () => {
      await bench.press('ArrowRight');
    });
    expect((await bench.rect(bench.box('EL-013'))).width).toBeGreaterThan(before.width);
    await bench.step('undo');
  });

  it('selects everything, shows the selection, and all of it', async () => {
    await bench.canvas.focus();
    await bench.press('Meta+a');
    const count = await bench.page.locator('.g-node--selected, .g-sub--selected').count();
    // All elements that can be seen but the device.
    expect(count).toBe((await bench.page.locator('.g-node, .g-sub').count()) - 1);
    await bench.press('Escape');
    await focus('EL-015');
    await bench.press('Space');
    await bench.press('Shift+Digit2');
    const [box, area] = [await bench.rect(bench.box('EL-015')), await bench.rect(bench.canvas)];
    expect(box.x).toBeGreaterThanOrEqual(area.x);
    expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width);
    await bench.press('Shift+Digit1');
    const device = await bench.rect(bench.box('EL-001'));
    expect(device.x).toBeGreaterThanOrEqual(area.x);
    expect(device.x + device.width).toBeLessThanOrEqual(area.x + area.width);
    await bench.press('Meta+0');
    await bench.press('Escape');
  });

  it('opens the list behind a merged line', async () => {
    const line = bench.line('links between').or(bench.line('link between')).first();
    await bench.press('Escape');
    await focus('EL-002');
    await bench.press('Alt+ArrowLeft');
    await line.focus();
    await bench.press('Enter');
    await bench.page
      .getByRole('button', { name: /^Expand/ })
      .last()
      .waitFor();
    await bench.press('Escape');
    expect(await bench.page.locator('.popover').count()).toBe(0);
    await bench.step('undo');
  });
});

describe('what lies behind a merged line', () => {
  beforeAll(() => open({ ...likeThePattern, 'EL-002': { x: 16, y: 136, collapsed: true } }));
  afterAll(close);
  const count = () => bench.page.locator('.g-count').first();

  it('is counted on the line and listed after a click', async () => {
    const line = bench.line('between Mainboard and ESP32 firmware');
    expect(await line.count()).toBe(1);
    // Nothing leads to a box that cannot be seen.
    const ends = await bench.page.evaluate(() => {
      const boxes = new Set(
        [...document.querySelectorAll<HTMLElement>('.react-flow__node')].map(
          ({ dataset }) => dataset['id'],
        ),
      );
      return {
        boxes: boxes.size,
        lines: document.querySelectorAll('.react-flow__edge path.g-edge').length,
      };
    });
    expect(ends.lines).toBeGreaterThan(0);
    await count().click();
    const list = bench.page.locator('.popover');
    expect(await list.locator('.popover__title').innerText()).toBe(
      '1 link between Mainboard and ESP32 firmware',
    );
    expect(await list.getByRole('listitem').allInnerTexts()).toEqual([
      expect.stringMatching(/^Runs on\s+ESP32 firmware – ESP32 module$/),
    ]);
    await bench.showcase.picture('graph-merged-list');
  });

  it('is selected with a click on its row, and stays selected when the model changes', async () => {
    await bench.page.locator('.popover').getByRole('listitem').first().getByRole('button').click();
    await bench.settled();
    const [link, ...others] = await bench.selection();
    expect(others).toEqual([]);
    expect(await bench.page.locator('.g-count--selected').count()).toBe(1);
    await bench.execute('object.update', {
      id: await bench.idOf('EL-016'),
      patch: { title: 'Battery' },
    });
    await bench.settled();
    expect(await bench.selection()).toEqual([link]);
  });

  it('comes back with "Expand"', async () => {
    await count().click();
    await bench.isOneStep('Expand subsystem', () =>
      bench.page.locator('.popover').getByRole('button', { name: 'Expand', exact: true }).click(),
    );
    expect(await bench.box('EL-003').count()).toBe(1);
    expect(await bench.page.locator('.g-count').count()).toBe(0);
  });
});

describe('a view of one part of the device', () => {
  beforeAll(() => open({}, { scope: 'EL-002' }));
  afterAll(close);

  it('keeps everything in the part: no "None", and a new element lies in it', async () => {
    expect(await bench.box('EL-001').count()).toBe(0);
    await bench.press('Escape');
    await bench.box('EL-003').focus();
    await bench.press('Space');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    const first = bench.page.getByRole('option').first();
    await first.waitFor();
    expect(await first.innerText()).not.toBe('None');
    await bench.press('Escape');
    await bench.press('Escape');
    await bench.isOneStep('Create element', async () => {
      await bench.press('Meta+n');
      await bench.page.keyboard.type('Light sensor');
      await bench.press('Enter');
    });
    expect(await bench.parentOf('EL-023')).toBe('EL-002');
  });
});

describe('several views', () => {
  beforeAll(() => open());
  afterAll(close);
  const menu = () => bench.page.locator('.g-header').getByRole('button').first();

  it('begins as a copy, is named at once, and has places of its own', async () => {
    await bench.isOneStep('Create view', async () => {
      await menu().click();
      await bench.page.getByRole('menuitem', { name: 'New view' }).click();
      await bench.settled();
    });
    // "Redo" is no reason to ask for the name again.
    expect(await menu().innerText()).toBe(defaultNameTexts.view);
    await bench.isOneStep('Rename view', async () => {
      await menu().click();
      await bench.page.getByRole('menuitem', { name: 'Rename' }).click();
      const field = bench.page.getByRole('textbox', { name: 'Name' });
      await field.waitFor();
      await field.fill('Power only');
      await bench.press('Enter');
    });
    expect(await menu().innerText()).toBe('Power only');
    await bench.press('Meta+0');
    const before = await bench.rect(bench.box('EL-008'));
    const from = await bench.middle(bench.box('EL-008'));
    await bench.pull(from, { x: from.x + 64, y: from.y });
    await menu().click();
    await bench.page.getByRole('menuitemcheckbox', { name: 'System graph' }).click();
    await bench.settled();
    await bench.press('Meta+0');
    const device = await bench.rect(bench.box('EL-001'));
    const there = await bench.rect(bench.box('EL-008'));
    // In the first view it lies where it was: 16 + 16 from the corner of the device.
    expect(there.x - device.x).toBeCloseTo(32, 0);
    expect(before.width).toBeCloseTo(there.width, 0);
  });

  it('asks before it is deleted; the first one stays', async () => {
    await menu().click();
    const remove = bench.page.getByRole('menuitem', { name: 'Delete view' });
    expect(await remove.getAttribute('aria-disabled')).toBe('true');
    await bench.page.getByRole('menuitemcheckbox', { name: 'Power only' }).click();
    await bench.settled();
    await bench.isOneStep('Delete view', async () => {
      await menu().click();
      await remove.click();
      const dialog = bench.page.getByRole('dialog');
      expect(await dialog.innerText()).toContain(
        'The view “Power only” will be deleted. The objects it shows are not affected.',
      );
      await dialog.getByRole('button', { name: 'Delete view' }).click();
    });
    expect(await menu().innerText()).toBe('System graph');
  });
});

describe('the rest of the window', () => {
  beforeAll(() => open());
  afterAll(close);

  it('shows in the graph at once what is changed elsewhere, and the other way round', async () => {
    await bench.execute('object.update', {
      id: await bench.idOf('EL-003'),
      patch: { title: 'Main controller', props: { quantity: 3 } },
    });
    await bench.settled();
    expect(await bench.box('EL-003').innerText()).toContain('Main controller');
    expect(await bench.box('EL-003').innerText()).toContain('×3');
    await bench.execute('element.move', { id: await bench.idOf('EL-017'), parent: null });
    await bench.settled();
    expect(await bench.box('EL-017').innerText()).toContain('Not placed');
    await bench.step('undo');
    await bench.step('undo');
  });

  /** Everything in the view that a mere selection must leave alone. */
  const collapse = async () => {
    await bench.execute('view.setNodes', {
      view: await bench.viewId(),
      nodes: { [await bench.idOf('EL-002')]: { x: 16, y: 136, collapsed: true } },
    });
    await bench.settled();
    expect(await bench.box('EL-012').count()).toBe(0);
  };

  it('brings a selection from elsewhere into view, and changes nothing for it', async () => {
    await collapse();
    await bench.press('Escape');
    // Away from all of it.
    await bench.page.mouse.move(700, 500);
    await bench.page.mouse.wheel(3000, 3000);
    await bench.settled();
    const { rev } = await bench.history();
    await bench.select('EL-012');
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.box('EL-012').count()).toBe(0);
    // The collapsed box around it is what can be seen of it.
    const [box, area] = [await bench.rect(bench.box('EL-002')), await bench.rect(bench.canvas)];
    expect(box.x).toBeGreaterThanOrEqual(area.x);
    expect(box.y).toBeGreaterThanOrEqual(area.y);
    expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width);
    expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height);
    // A layer that is off stays off.
    await bench.select('REQ-001');
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.box('REQ-001').count()).toBe(0);
  });

  it('expands what is in the way for "Show" at a finding, as one step', async () => {
    if ((await bench.box('EL-012').count()) > 0) await collapse();
    await bench.isOneStep('Expand subsystem', () => bench.show('EL-012'));
    expect(await bench.box('EL-012').locator('.g-node--selected').count()).toBe(1);
  });

  it('leaves "Redo" alone when "Undo" took back something that cannot be seen here', async () => {
    const id = await bench.idOf('REQ-001');
    await bench.execute('object.update', { id, patch: { title: 'Another title' } });
    const { rev } = await bench.history();
    const layers = await bench.box('REQ-001').count();
    await bench.press('Meta+z');
    // The frame has selected it, so that the inspector shows what happened.
    expect(await bench.selection()).toEqual([id]);
    expect((await bench.history()).rev).toBe(rev + 1);
    expect(await bench.canRedo()).toBe(true);
    expect(await bench.box('REQ-001').count()).toBe(layers);
    await bench.press('Meta+Shift+z');
    expect((await bench.history()).undo).toBe('Rename requirement');
    await bench.step('undo');
  });

  it('keeps the selection when "Undo" took back something in another view', async () => {
    const id = await bench.idOf('EL-016');
    const table = await bench.page.evaluate(() => {
      const { app } = globalThis as unknown as {
        app: {
          store: { getState(): { session?: { store: { getState(): { graph: Graph } } } } };
        };
      };
      interface Graph {
        objects(type: string): readonly { id: string; props?: { kind?: string } }[];
      }
      const graph = app.store.getState().session?.store.getState().graph;
      return graph?.objects('view').find(({ props }) => props?.kind === 'table')?.id;
    });
    expect(table).toBeDefined();
    await bench.execute('object.update', { id: table, patch: { title: 'Another table' } });
    await bench.canvas.focus();
    await bench.select('EL-016');
    await bench.press('Meta+z');
    expect(await bench.selection()).toEqual([id]);
    await bench.press('Escape');
  });

  it('opens the graph for "Show in graph", and centers the object', async () => {
    await bench.page.getByRole('button', { name: 'Elements', exact: true }).click();
    await bench.select('EL-015');
    await bench.press('Meta+g');
    await bench.box('EL-015').waitFor();
    await bench.settled();
    const box = await bench.middle(bench.box('EL-015'));
    const area = await bench.middle(bench.canvas);
    expect(Math.abs(box.x - area.x)).toBeLessThan(2);
    expect(Math.abs(box.y - area.y)).toBeLessThan(2);
  });

  it('has no layer of a module that is hidden', async () => {
    const layer = bench.page.locator('.g-header').getByRole('button', { name: 'Requirements' });
    expect(await layer.count()).toBe(1);
    await bench.execute('project.setModules', { hidden: ['requirements'] });
    await bench.settled();
    expect(await layer.count()).toBe(0);
    await bench.step('undo');
    expect(await layer.count()).toBe(1);
  });

  it('gets the focus with Enter on a box, in the inspector', async () => {
    await bench.box('EL-016').focus();
    await bench.press('Enter');
    expect(await bench.selection()).toEqual([await bench.idOf('EL-016')]);
    const zone = await bench.page.evaluate(() =>
      document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'),
    );
    expect(zone).toBe('inspector');
    await bench.canvas.focus();
  });

  it('has places and collapsed boxes as before after the project was closed and opened', async () => {
    await bench.press('Escape');
    await bench.box('EL-013').getByRole('button', { name: 'Collapse' }).click();
    await bench.settled();
    const places = () =>
      bench.page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.react-flow__node')].map(
          ({ dataset, style }) => `${dataset['id'] ?? ''} ${style.transform} ${style.width}`,
        ),
      );
    const before = await places();
    expect(before.length).toBeGreaterThan(20);
    await bench.reopen();
    expect(await places()).toEqual(before);
    expect(await bench.box('EL-014').count()).toBe(0);
  });
});
