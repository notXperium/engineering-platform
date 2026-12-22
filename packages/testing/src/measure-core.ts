// Measures how long the core takes to read and write a large project. Not a
// test: the limits are checked in AP12. Run from the root of the repository:
//   node packages/testing/src/measure-core.ts

import { readProject, referencesTo, writeDataFile, writeProject } from '@platform/core/model';
import { referenceSchema } from './comparison-schema.ts';
import { createLargeProject } from './large-project.ts';

const RUNS = 15;

function measure(name: string, action: () => unknown): void {
  const times = Array.from({ length: RUNS }, () => {
    const start = performance.now();
    action();
    return performance.now() - start;
  });
  const median = [...times].sort((a, b) => a - b)[RUNS >> 1] ?? 0;
  const raw = times.map((time) => time.toFixed(0)).join(', ');
  console.log(`${name}: median ${median.toFixed(0)} ms; raw ${raw}`);
}

const graph = createLargeProject({ objects: 5000, links: 15_000 });
const files = writeProject(graph);
const bytes = Object.values(files).reduce((sum, text) => sum + Buffer.byteLength(text), 0);
console.log(
  `Node ${process.version}, ${graph.objects().length} objects, ` +
    `${graph.links().length} links, ${(bytes / 1e6).toFixed(2)} MB`,
);

measure('read', () => readProject(files, referenceSchema));
measure('write all files', () => writeProject(graph));
measure('write links.jsonl', () => writeDataFile(graph, 'links'));
measure('write elements.jsonl', () => writeDataFile(graph, 'elements'));
const elements = graph.objects('element').slice(0, 500);
measure('500 single changes', () =>
  elements.reduce(
    (changed, element) => changed.with({ putObjects: [{ ...element, title: 'Changed' }] }),
    graph,
  ),
);
measure('references to 100 objects', () =>
  referencesTo(
    graph,
    elements.slice(0, 100).map(({ id }) => id),
  ),
);
