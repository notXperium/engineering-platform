// Measures how long the window needs to check a whole model that the service
// sends. Not a test. Run from the root of the repository:
//   node packages/testing/src/measure-protocol.ts

import { checkServiceMessage, success } from '@platform/protocol';
import { createLargeProject } from './large-project.ts';

const RUNS = 15;

const graph = createLargeProject({ objects: 5000, links: 15_000 });
const { project, schema } = graph;
const none = { can: false };
const [objects, links] = [graph.objects(), graph.links()];
const snapshot = { rev: 0, project, schema, objects, links, undo: none, redo: none };
const message: unknown = structuredClone(success<'session.snapshot'>(1, snapshot));

const times = Array.from({ length: RUNS }, () => {
  const start = performance.now();
  const checked = checkServiceMessage(message, () => 'session.snapshot');
  const time = performance.now() - start;
  if (!checked.ok) throw new Error(JSON.stringify(checked.error));
  return time;
});
const median = [...times].sort((a, b) => a - b)[RUNS >> 1] ?? 0;
console.log(
  `Node ${process.version}, ${String(objects.length)} objects, ${String(links.length)} links`,
);
console.log(
  `check: median ${median.toFixed(0)} ms; raw ${times.map((time) => time.toFixed(0)).join(', ')}`,
);
