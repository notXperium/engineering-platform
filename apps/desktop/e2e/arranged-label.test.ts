// The label of a line stands on its line, whatever puts the line somewhere else.
// AP12: it stayed where the line had been, until something else was changed.

import { afterEach, expect, it } from 'vitest';
import { loadSampleProject, type StandInProject } from '@platform/testing';
import { GraphBench, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

/** Of the sample project only the mainboard with three parts, and the interface between two. */
function fewBoxes() {
  const files = loadSampleProject();
  const rows = (name: string, keys: readonly string[]) =>
    (files[`data/${name}.jsonl`] ?? '')
      .split('\n')
      .filter((line) => keys.some((key) => line.includes(`"key":"${key}"`)));
  const elements = rows('elements', ['EL-001', 'EL-002', 'EL-003', 'EL-007', 'EL-009']);
  const interfaces = rows('interfaces', ['IF-003']);
  const ids = [...elements, ...interfaces].map((line) => (JSON.parse(line) as { id: string }).id);
  const links = (files['data/links.jsonl'] ?? '')
    .split('\n')
    .filter((line) => ids.filter((id) => line.includes(id)).length === 2);
  const text = (lines: readonly string[]) => `${lines.join('\n')}\n`;
  return {
    files: {
      'schema.json': files['schema.json'] ?? '',
      'project.json': files['project.json'] ?? '',
      'data/elements.jsonl': text(elements),
      'data/interfaces.jsonl': text(interfaces),
      'data/links.jsonl': text(links),
    },
  };
}

let bench: GraphBench;
async function open(project: StandInProject) {
  bench = new GraphBench(await openShowcase({ projects: [project] }));
  await bench.box('EL-001').waitFor();
  await bench.settled();
}
afterEach(() => bench.showcase.close());

/** How far each label is away from the line that it belongs to, in pixels of the screen. */
const distances = () =>
  bench.page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.g-edge-label')].map((label) => {
      const id = CSS.escape(label.dataset['line'] ?? '');
      const { x, y, width, height } = label.getBoundingClientRect();
      const paths = document.querySelectorAll<SVGPathElement>(
        `.react-flow__edge[data-id="${id}"] .g-edge-hit`,
      );
      const away = [...paths].map((path) => {
        const matrix = path.getScreenCTM();
        if (!matrix) return Infinity;
        const length = path.getTotalLength();
        const points = Array.from({ length: 200 }, (_, at) =>
          path.getPointAtLength((length * at) / 199).matrixTransform(matrix),
        );
        return Math.min(
          ...points.map((p) => Math.hypot(p.x - x - width / 2, p.y - y - height / 2)),
        );
      });
      return { label: label.textContent, away: Math.round(Math.min(...away)) };
    }),
  );

/** Everything that puts a line somewhere else, one after the other. Each has to bring its label along. */
it('stands on its line, whatever has moved the line', async () => {
  await open(fewBoxes());
  const button = (name: string) => bench.page.getByRole('button', { name, exact: true });
  const arrange = async () => {
    await button('Arrange').click();
    await button('Keep arrangement').waitFor();
  };
  const pullBox = async () => {
    const from = await bench.free(bench.box('EL-007'));
    await bench.pull(from, { x: from.x + 64, y: from.y + 48 });
  };
  const goTo = (view: string) => button(view).click();
  const cases: readonly (readonly [string, () => Promise<void>])[] = [
    ['at the start', () => Promise.resolve()],
    ['after "Arrange"', arrange],
    ['after "Revert"', () => button('Revert').click()],
    ['after "Arrange" once more', arrange],
    ['after "Keep arrangement"', () => button('Keep arrangement').click()],
    ['after "Undo" of the arrangement', () => bench.step('undo')],
    ['after "Redo" of the arrangement', () => bench.step('redo')],
    ['after a box was pulled', pullBox],
    ['after "Undo" of the pull', () => bench.step('undo')],
    ['after "Redo" of the pull', () => bench.step('redo')],
    [
      'after collapsing and expanding',
      async () => {
        await bench.select('EL-002');
        await bench.canvas.focus();
        await bench.press('Alt+ArrowLeft');
        await bench.press('Alt+ArrowRight');
      },
    ],
    [
      'after another view',
      async () => {
        await goTo('Elements');
        await bench.canvas.waitFor({ state: 'detached' });
        await goTo('System graph');
        await bench.box('EL-001').waitFor();
      },
    ],
  ];
  const wrong: string[] = [];
  for (const [when, act] of cases) {
    await act();
    await bench.settled();
    const found = await distances();
    if (found.length !== 1) wrong.push(`${when}: ${String(found.length)} labels`);
    for (const { away } of found) {
      if (away > 8) wrong.push(`${when}: ${String(away)} pixels beside its line`);
    }
    if (when === 'after "Arrange"') await bench.showcase.picture('graph-label-arranged');
  }
  expect(wrong).toEqual([]);
  expect(bench.showcase.complaints).toEqual([]);
});

it('does so in the whole sample project, once it is large enough to be read', async () => {
  await open(sampleWithView({}));
  await bench.page.getByRole('button', { name: 'Arrange', exact: true }).click();
  await bench.page.getByRole('button', { name: 'Keep arrangement' }).waitFor();
  await bench.settled();
  // To fit into the window, the graph has become too small for labels (docs/design.md, 9.10).
  expect(await distances()).toEqual([]);
  await bench.canvas.focus();
  await bench.press('Meta+0');
  const found = await distances();
  expect(found.length).toBeGreaterThan(5);
  expect(found.filter(({ away }) => away > 8)).toEqual([]);
});
