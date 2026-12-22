// How long it takes to look for what a link may lead to (AP8, review of round
// 0): the window stands still meanwhile. The times are printed; the limit is
// far above them and only catches a search that asks anew for every pair.

import { createLargeProject, referenceSchema } from '@platform/testing';
import { expect, it } from 'vitest';
import { hasTargets, nameOfSide, sidesOf, targetsFor } from './link-choices.ts';

it('finds the targets of many objects in a large project; the times are printed', () => {
  const graph = createLargeProject({ objects: 5000, links: 15_000 });
  const elements = graph.objects('element').map(({ id }) => id);
  const sides = sidesOf(referenceSchema, 'element');
  // The first search also warms up what the later ones run on.
  for (const side of sides) targetsFor(graph, elements.slice(0, 2), side);
  for (const count of [1, 50, 100]) {
    const own = elements.slice(10, 10 + count);
    const times = sides.map((side) => {
      const start = performance.now();
      targetsFor(graph, own, side);
      return { name: nameOfSide(side), time: performance.now() - start };
    });
    const start = performance.now();
    for (const side of sides) hasTargets(graph, own, side);
    const menu = performance.now() - start;
    const slowest = times.reduce((a, b) => (b.time > a.time ? b : a));
    console.log(
      `${String(count)} objects: slowest ${slowest.name} ${slowest.time.toFixed(0)} ms, ` +
        `the menu of all relations ${menu.toFixed(0)} ms; ` +
        times.map(({ name, time }) => `${name} ${time.toFixed(0)}`).join(', '),
    );
    if (count === 100) expect(slowest.time).toBeLessThan(5000);
  }
}, 120_000);
