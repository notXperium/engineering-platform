// The lines of the system graph keep out of the way of boxes (docs/design.md,
// 9.4, "Ausweichen"), looked at on the screen: at rest and while a box is pulled.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { App } from '@platform/ui';
import { tokens } from '@platform/ui/tokens';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraphBench, type Place } from './graph-bench.ts';
import { openShowcase, pictures } from './showcase/open-showcase.ts';

let bench: GraphBench;

/** The whole sample project, with its view as it lies in the repository. */
beforeAll(async () => {
  bench = new GraphBench(await openShowcase());
  await bench.box('EL-001').waitFor();
  await bench.settled();
});
afterAll(async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
});

interface Seen {
  /** How many pixels of the screen one of the canvas takes. */
  readonly zoom: number;
  readonly lines: Readonly<Record<string, string>>;
  /** Every line with a box that it does not connect and comes too close to. */
  readonly close: readonly string[];
}

/** What is on the screen right now: where each line runs, and whether it meets a box. */
const look = (clearance: number): Promise<Seen> =>
  bench.page.evaluate((gap) => {
    interface Area {
      readonly left: number;
      readonly top: number;
      readonly right: number;
      readonly bottom: number;
    }
    const { app } = globalThis as typeof globalThis & { readonly app: App };
    const graph = app.store.getState().session?.store.getState().graph;
    const viewport = document.querySelector('.react-flow__viewport');
    const zoom = new DOMMatrix(viewport ? getComputedStyle(viewport).transform : '').a;
    const nodes = [...document.querySelectorAll<HTMLElement>('.react-flow__node')].map((node) => {
      const label = node.querySelector('.g-junction__label')?.getBoundingClientRect();
      const { left, top, right, bottom } = node.getBoundingClientRect();
      const area: Area = {
        left,
        top,
        right: Math.max(right, label?.right ?? right),
        bottom: Math.max(bottom, label?.bottom ?? bottom),
      };
      const center = { x: (left + right) / 2, y: (top + bottom) / 2 };
      return {
        id: node.dataset['id'] ?? '',
        isFrame: node.matches('[class*="frame"]'),
        area,
        center,
      };
    });
    const isThere = new Set(nodes.map(({ id }) => id));
    const parents = new Map(
      graph?.links('contains').map(({ source, target }) => [target, source] as const),
    );
    /** The objects that a line belongs to: what stands in its name, and what these lead to. */
    const endsOf = (line: string): ReadonlySet<string> => {
      const parts = line.split(':');
      const [only] = parts;
      // An interface is named like its object, a leg like its object and its link,
      // and a line for several links like the two boxes.
      const links = graph?.links().filter(({ id, source }) => {
        return parts.includes(id) || (parts.length === 1 && source === only);
      });
      const all = [...parts, ...(links ?? []).flatMap(({ source, target }) => [source, target])];
      // What a collapsed box hides is stood for by this box.
      const standIn = (id: string): string =>
        isThere.has(id) || parents.get(id) === undefined ? id : standIn(parents.get(id) ?? id);
      return new Set(all.map(standIn));
    };
    const lines: Record<string, string> = {};
    const close: string[] = [];
    for (const edge of document.querySelectorAll<HTMLElement>('.react-flow__edge')) {
      const drawn = edge.querySelector<SVGPathElement>('.g-edge-hit');
      const matrix = drawn?.getScreenCTM();
      if (!drawn || !matrix) continue;
      const line = edge.dataset['id'] ?? '';
      const d = drawn.getAttribute('d') ?? '';
      lines[line] = d;
      const corners = [...d.matchAll(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map(([, x, y]) =>
        new DOMPoint(Number(x), Number(y)).matrixTransform(matrix),
      );
      const ends = endsOf(line);
      const own = nodes.filter(({ id }) => ends.has(id));
      for (const { id, isFrame, area } of nodes) {
        const isAround = own.some(
          ({ center: { x, y } }) =>
            x > area.left && x < area.right && y > area.top && y < area.bottom,
        );
        if (ends.has(id) || (isFrame && isAround)) continue;
        // Half a pixel, because the screen has whole ones.
        const near = gap * zoom - 0.5;
        const meets = corners.slice(1).some((to, index) => {
          const from = corners[index] ?? to;
          return (
            Math.min(from.x, to.x) < area.right + near &&
            Math.max(from.x, to.x) > area.left - near &&
            Math.min(from.y, to.y) < area.bottom + near &&
            Math.max(from.y, to.y) > area.top - near
          );
        });
        const name = document.querySelector(`[data-id="${id}"]`)?.getAttribute('aria-label') ?? id;
        if (meets) close.push(`${edge.getAttribute('aria-label') ?? line} / ${name}`);
      }
    }
    return { zoom, lines, close };
  }, clearance);

const CLEARANCE = tokens['graph.edge.clearance'];

describe('the whole sample project', () => {
  it('has no line that runs through a box or close to it', async () => {
    const { lines, close } = await look(CLEARANCE);
    expect(Object.keys(lines).length).toBeGreaterThan(50);
    expect(close).toEqual([]);
  });

  it('can be seen as one picture', async () => {
    // Twice as many pixels, so that every line can be followed.
    const { page } = bench;
    await page.mouse.move(1, 1);
    const devtools = await page.context().newCDPSession(page);
    const size = { width: 1440, height: 900, mobile: false };
    await devtools.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 2 });
    await bench.settled();
    const { data } = await devtools.send('Page.captureScreenshot', { format: 'png' });
    mkdirSync(pictures, { recursive: true });
    writeFileSync(path.join(pictures, 'graph-lines.png'), Buffer.from(data, 'base64'));
    await devtools.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 1 });
    await bench.settled();
  });

  it('has none either while a box is pulled across, not even of those that it does not connect', async () => {
    const before = await look(CLEARANCE);
    const own = await bench.idOf('EL-022');
    const isOwn = await bench.page.evaluate((id) => {
      const { app } = globalThis as typeof globalThis & { readonly app: App };
      const graph = app.store.getState().session?.store.getState().graph;
      return (graph?.links() ?? []).flatMap((link) =>
        link.source === id || link.target === id ? link.id : [],
      );
    }, own);
    const { mouse } = bench.page;
    const grip = await bench.free(bench.box('EL-022'));
    await mouse.move(grip.x, grip.y);
    await mouse.down();
    // With the first step, the box is only taken.
    await mouse.move(grip.x + 1, grip.y + 1);
    /** From where it lies, on the canvas: below the other boxes, where lines pass by. */
    const stops: readonly Place[] = [
      { x: 0, y: 300 },
      { x: -190, y: 270 },
      { x: -280, y: 272 },
      { x: -360, y: 280 },
      { x: -360, y: 330 },
      { x: -190, y: 400 },
    ];
    const moved = new Set<string>();
    let at: Place = { x: 0, y: 0 };
    for (const stop of stops) {
      for (let step = 1; step <= 6; step++) {
        const x = at.x + ((stop.x - at.x) * step) / 6;
        const y = at.y + ((stop.y - at.y) * step) / 6;
        await mouse.move(grip.x + x * before.zoom, grip.y + y * before.zoom);
      }
      at = stop;
      if (stop === stops[3]) await bench.showcase.picture('graph-lines-pulled');
      const now = await look(CLEARANCE);
      expect(now.close, `at ${String(stop.x)}, ${String(stop.y)}`).toEqual([]);
      for (const [id, line] of Object.entries(now.lines)) {
        if (line !== before.lines[id] && !isOwn.includes(id)) moved.add(id);
      }
    }
    expect(moved.size).toBeGreaterThan(0);
    await bench.page.keyboard.press('Escape');
    await mouse.up();
    await bench.settled();
    expect((await look(CLEARANCE)).lines).toEqual(before.lines);
  });
});
