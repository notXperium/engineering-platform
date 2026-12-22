// How the system graph looks: sizes against the named values, and pictures in
// light and dark to put next to docs/design/muster/03-systemgraph.html.

import { tokens } from '@platform/ui/tokens';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;

async function open(
  places: Readonly<Record<string, object>> = likeThePattern,
  size = { width: 1640, height: 1040 },
) {
  bench = new GraphBench(
    await openShowcase({ projects: [sampleWithView(places)], size, system: 'mac' }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
  await bench.canvas.focus();
  await bench.press('Meta+0');
}
const close = async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
};
const pictures = async (name: string) => {
  await bench.settled();
  await bench.showcase.picture(name);
  await bench.showcase.setTheme('dark');
  await bench.settled();
  await bench.showcase.picture(`${name}-dark`);
  await bench.showcase.setTheme('light');
};
/** What the style of the first of these elements says. */
const style = (selector: string, ...names: readonly string[]) =>
  bench.page
    .locator(selector)
    .first()
    .evaluate((element, wanted) => {
      const found = getComputedStyle(element);
      return wanted.map((name) => found.getPropertyValue(name));
    }, names);

/** A named value that is no number, from the style sheet. */
const named = (name: string) =>
  bench.page.evaluate(
    (one) => getComputedStyle(document.documentElement).getPropertyValue(`--${one}`).trim(),
    name,
  );

describe('the graph at full size', () => {
  beforeAll(() => open());
  afterAll(close);

  it('has the box, the header of a subsystem and the grid of the design', async () => {
    const box = await bench.rect(bench.box('EL-003'));
    expect([box.width, box.height]).toEqual([
      tokens['graph.node.width'],
      tokens['graph.node.height'],
    ]);
    const head = await bench.rect(bench.box('EL-002').locator('.g-sub__head'));
    const line = tokens['border.width.thin'];
    // Its frame lies around it.
    expect(head.height).toBe(tokens['graph.subsystem.header-height']);
    const frame = await bench.rect(bench.box('EL-002'));
    expect(head.width).toBe(frame.width - 2 * line);
    const grid = await bench.page.evaluate(() => {
      const pattern = document.querySelector('.react-flow__background pattern');
      const dot = pattern?.querySelector('circle');
      return {
        gap: [pattern?.getAttribute('width'), pattern?.getAttribute('height')].map(Number),
        radius: Number(dot?.getAttribute('r')),
        fill: dot && getComputedStyle(dot).fill,
      };
    });
    const gap = tokens['graph.grid.dot-gap'];
    expect(grid).toMatchObject({ gap: [gap, gap], radius: line });
    // Every box lies on the grid of the canvas.
    const [first, second] = [
      await bench.rect(bench.box('EL-007')),
      await bench.rect(bench.box('EL-008')),
    ];
    expect((second.y - first.y) % tokens['graph.grid.step']).toBe(0);
  });

  it('draws each kind of interface with its own line', async () => {
    const drawn = async (kind: string) =>
      style(`.react-flow__edge .g-edge--${kind}`, 'stroke-width', 'stroke-dasharray');
    const px = (value: number) => `${String(value)}px`;
    const dashes = async (kind: string) => {
      const value = await named(`graph-edge-style-${kind}`);
      return value.split(/[ ,]+/).map(Number).map(px).join(', ');
    };
    expect(await drawn('data')).toEqual([px(tokens['graph.edge.width']), 'none']);
    expect(await drawn('power')).toEqual([px(tokens['graph.edge.width-power']), 'none']);
    expect(await drawn('electrical')).toEqual([
      px(tokens['graph.edge.width']),
      await dashes('electrical'),
    ]);
    expect(await drawn('mechanical')).toEqual([
      px(tokens['graph.edge.width']),
      await dashes('mechanical'),
    ]);
    expect(await drawn('relation')).toEqual([
      px(tokens['graph.edge.width']),
      await dashes('relation'),
    ]);
    const junction = await bench.rect(bench.box('IF-001'));
    expect(junction.width).toBe(tokens['graph.junction.size']);
  });

  it('puts every label where no box covers it, at most as wide as the free line', async () => {
    const found = await bench.page.evaluate(() => {
      const rectOf = (element: Element) => {
        const { left, right, top, bottom, width } = element.getBoundingClientRect();
        return { left, right, top, bottom, width, text: element.textContent };
      };
      const boxes = [
        ...document.querySelectorAll('.g-node, .g-layer-node, .g-junction__label'),
      ].map(rectOf);
      const labels = [...document.querySelectorAll('.g-edge-label')].map(rectOf);
      return {
        texts: labels.map(({ text }) => text),
        widest: Math.max(...labels.map(({ width }) => width)),
        covered: labels.flatMap((label) =>
          boxes
            .filter(
              (box) =>
                box.left < label.right &&
                label.left < box.right &&
                box.top < label.bottom &&
                label.top < box.bottom,
            )
            .map((box) => `${label.text ?? ''} / ${box.text ?? ''}`),
        ),
      };
    });
    expect(found.covered).toEqual([]);
    expect(found.texts.length).toBeGreaterThan(4);
    expect(found.widest).toBeLessThanOrEqual(tokens['graph.edge.label-max-width']);
  });

  it('shows a shortened label as a whole in its tooltip', async () => {
    const label = bench.page.locator('.g-edge-label', { hasText: 'MCLK' });
    const [scroll, client] = await label.evaluate(({ scrollWidth, clientWidth }) => [
      scrollWidth,
      clientWidth,
    ]);
    expect(scroll).toBeGreaterThan(client ?? 0);
    await label.hover();
    const tooltip = bench.page.locator('.tooltip');
    await tooltip.waitFor();
    expect(await tooltip.innerText()).toContain(await label.innerText());
    await bench.page.mouse.move(210, 120);
  });

  it('names a relation only under the pointer and when it is selected', async () => {
    const name = bench.page.locator('.g-edge-label', { hasText: 'runs on' });
    expect(await name.count()).toBe(0);
    await bench.page.mouse.move(696, 336);
    await name.waitFor();
    await bench.page.mouse.move(210, 120);
    await name.waitFor({ state: 'detached' });
  });

  it('looks like the pattern: everything expanded, with junctions', () => pictures('graph'));

  it('looks like the pattern: a selected box, and one under the pointer', async () => {
    const { x, y } = await bench.middle(bench.box('EL-003'));
    await bench.page.mouse.click(x, y);
    // It keeps the color of the selection while the pointer is above it.
    const [border] = await style('.g-node--selected', 'border-top-color');
    const accent = await bench.page.evaluate(() => {
      const probe = document.querySelector('.g-canvas')?.appendChild(document.createElement('i'));
      if (!probe) return undefined;
      probe.style.color = 'var(--color-accent-default)';
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });
    expect(border).toBe(accent);
    await bench.box('EL-008').hover();
    await pictures('graph-selected');
    await bench.press('Escape');
  });

  it('looks like the pattern: with both layers', async () => {
    for (const name of ['Functions', 'Requirements']) {
      await bench.page.locator('.g-header').getByRole('button', { name }).click();
    }
    await bench.canvas.focus();
    await bench.press('Shift+Digit1');
    await pictures('graph-layers');
  });
});

describe('lines without room for a label', () => {
  // Two boxes, one below the other, with hardly anything between them.
  beforeAll(() => open({ ...likeThePattern, 'EL-009': { x: 16, y: 224 } }));
  afterAll(close);

  it('have none, and say in their tooltip what would stand there', async () => {
    const line = bench.line('Stereo, amplifier gain 2');
    expect(await line.count()).toBe(1);
    const text = bench.page.locator('.g-edge-label', { hasText: 'Stereo' });
    expect(await text.count()).toBe(0);
    const { x, y } = await bench.middle(line.locator('.g-edge-hit').first());
    await bench.page.mouse.move(x, y);
    await bench.page.mouse.move(x + 1, y);
    const tooltip = bench.page.locator('.tooltip');
    await tooltip.waitFor();
    expect(await tooltip.innerText()).toContain('Stereo, amplifier gain 2');
    await bench.page.mouse.move(210, 120);
  });
});

describe('the graph with collapsed boxes', () => {
  const places = {
    'EL-001': { x: 0, y: 0 },
    'EL-021': { x: 16, y: 48 },
    'EL-022': { x: 416, y: 48 },
    'EL-002': { x: 16, y: 168, collapsed: true },
    'EL-013': { x: 416, y: 168 },
    'EL-018': { x: 16, y: 464 },
    'EL-016': { x: 736, y: 168 },
    'EL-017': { x: 736, y: 256 },
    'IF-001': { x: 336, y: 256 },
    'IF-002': { x: 336, y: 304 },
    'IF-011': { x: 336, y: 352 },
    'IF-009': { x: 672, y: 400 },
    'IF-013': { x: 336, y: 432 },
  };
  beforeAll(() => open(places));
  afterAll(close);

  it('looks like the pattern: merged lines with their count', async () => {
    expect(await bench.page.locator('.g-count').count()).toBeGreaterThan(0);
    const { height } = await bench.rect(bench.page.locator('.g-count').first());
    expect(height).toBe(tokens['size.tag.height']);
    await pictures('graph-collapsed');
    await bench.page.locator('.g-count').first().click();
    await pictures('graph-links');
    await bench.press('Escape');
  });

  it('looks like the pattern: below half the size', async () => {
    await bench.canvas.focus();
    for (let step = 0; step < 6; step++) await bench.press('Meta+-');
    await bench.page.locator('.g-canvas--far').waitFor();
    const [size, weight] = await style('.g-node__title', 'font-size', 'font-weight');
    expect(`${weight ?? ''} ${size ?? ''}`).toBe(
      (await named('text-graph-lod-title')).split('/')[0]?.trim(),
    );
    expect(await bench.page.locator('.g-node__row--second:visible').count()).toBe(0);
    // A merged line is two lines at every size (9.5), on the screen as well.
    const lines = await bench.page.evaluate(() =>
      ['.g-edge--merged', '.g-edge--merged-core'].map((selector) => {
        const path = document.querySelector<SVGPathElement>(selector);
        if (!path) return 0;
        const zoom = path.getScreenCTM()?.a ?? 0;
        const { strokeWidth, display } = getComputedStyle(path);
        return display === 'none' ? 0 : Number.parseFloat(strokeWidth) * zoom;
      }),
    );
    const [outer = 0, inner = 0] = lines;
    expect(inner).toBeGreaterThan(1);
    expect((outer - inner) / 2).toBeGreaterThanOrEqual(1);
    await pictures('graph-far');
  });
});

describe('the graph in the smallest window', () => {
  beforeAll(() => open(likeThePattern, { width: 1024, height: 640 }));
  afterAll(close);

  it('keeps every control within reach', async () => {
    const header = await bench.rect(bench.page.locator('.g-header'));
    const more = await bench.rect(bench.page.getByRole('button', { name: 'More' }));
    expect(more.x + more.width).toBeLessThanOrEqual(header.x + header.width);
    await pictures('graph-smallest');
  });
});

describe('a project with nothing but the device', () => {
  beforeAll(async () => {
    const { files } = sampleWithView({});
    const [device = ''] = (files['data/elements.jsonl'] ?? '').split('\n');
    const project = {
      'project.json': files['project.json'] ?? '',
      'schema.json': files['schema.json'] ?? '',
      'data/elements.jsonl': `${device}\n`,
    };
    bench = new GraphBench(await openShowcase({ projects: [{ files: project }], system: 'mac' }));
    await bench.box('EL-001').waitFor();
  });
  afterAll(close);

  it('says how to begin, and creates its first view with the first element', async () => {
    expect(await bench.box('EL-001').innerText()).toContain('Only the device so far');
    await pictures('graph-empty');
    const { x, y, width } = await bench.rect(bench.box('EL-001'));
    await bench.isOneStep('Create element', async () => {
      await bench.page.mouse.dblclick(x + width / 3, y + 60);
      await bench.page.locator('.g-name__input').fill('Mainboard');
      await bench.press('Enter');
    });
    expect(await bench.parentOf('EL-023')).toBe('EL-001');
    expect(await bench.viewId()).toBeDefined();
  });
});
