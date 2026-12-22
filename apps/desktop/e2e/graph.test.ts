// The system graph as the user sees it and works with it: real pointer, real
// keys, the real commands behind it. Pictures land in dist/pictures.

import { tokens } from '@platform/ui/tokens';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
  await bench.box('EL-001').waitFor();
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
      await bench.page.mouse.dblclick(frame.x + 110, frame.y + frame.height - 14);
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
