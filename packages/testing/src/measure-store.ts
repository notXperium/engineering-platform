// Measures how long the store takes with a large and a small project on the real disk. The
// limits are checked in AP12; a test of the store only prints these values, so
// they are known for every system. By hand, from the root of the repository:
//   node packages/testing/src/measure-store.ts

import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { dataFilePath, writeDataFile, writeProject } from '@platform/core/model';
import type { StoreResult } from '@platform/core/ports';
import { createProjectStore, currentFormat } from '@platform/store';
import { referenceSchema } from './comparison-schema.ts';
import { createFixedClock } from './fixed-ports.ts';
import { createLargeProject } from './large-project.ts';
import { loadEdgeCases } from './sample-projects.ts';

export interface Measurement {
  readonly name: string;
  readonly milliseconds: readonly number[];
}

export async function measureStore(runs: number): Promise<readonly Measurement[]> {
  const folder = await mkdtemp(path.join(tmpdir(), 'store-measure-'));
  try {
    return await measureIn(folder, runs);
  } finally {
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  }
}

async function measureIn(folder: string, runs: number): Promise<readonly Measurement[]> {
  const times = new Map<string, number[]>();
  const measure = async <T>(name: string, action: () => Promise<StoreResult<T>>): Promise<T> => {
    const start = performance.now();
    const result = await action();
    const time = performance.now() - start;
    times.set(name, [...(times.get(name) ?? []), time]);
    if (!result.ok) throw new Error(`${name}: ${result.problem.code}`);
    return result.value;
  };

  const format = currentFormat(referenceSchema);
  const clock = createFixedClock();
  const store = createProjectStore({ folder, format, clock });
  const files = writeProject(createLargeProject({ objects: 5000, links: 15_000 }));
  const { projectId } = await measure('create', async () => {
    const result = await store.create({ files });
    if (result.ok) await store.close(result.value);
    return result;
  });

  for (let run = 0; run < runs; run++) {
    const name = run === 0 ? 'open, with the daily backup' : 'open';
    const { handle, graph } = await measure(name, () => store.open(projectId));
    const [object] = graph.objects('element').slice(run + 1);
    const [link] = graph.links();
    if (!object || !link) throw new Error('The project is too small');
    const next = graph.with({
      putObjects: [{ ...object, title: `Changed ${run}` }],
      deleteLinks: [link.id],
    });
    await measure('write elements and links, with their text', () =>
      store.write(handle, {
        [dataFilePath('elements')]: writeDataFile(next, 'elements'),
        [dataFilePath('links')]: writeDataFile(next, 'links'),
      }),
    );
    const later = next.with({ putObjects: [{ ...object, title: `Again ${run}` }] });
    const elements = writeDataFile(later, 'elements');
    await measure('write elements, only the disk', () =>
      store.write(handle, { [dataFilePath('elements')]: elements }),
    );
    await measure('look for changes', () => store.checkForChanges(handle));
    await measure('list', async () => ({ ok: true, value: await store.list() }));
    await store.close(handle);
  }

  const small = await measure('small project: create', async () => {
    const result = await store.create({ files: loadEdgeCases() });
    if (result.ok) await store.close(result.value);
    return result;
  });
  for (let run = 0; run < runs; run++) {
    clock.set(`2026-02-${String(run + 1).padStart(2, '0')}T08:00:00Z`);
    for (const name of ['open, the first time on a day', 'open again on that day']) {
      const { handle } = await measure(`small project: ${name}`, () => store.open(small.projectId));
      await store.close(handle);
    }
  }
  return [...times].map(([name, milliseconds]) => ({ name, milliseconds }));
}

export function describeMeasurements(measurements: readonly Measurement[]): string {
  return measurements
    .map(({ name, milliseconds }) => {
      const sorted = [...milliseconds].sort((a, b) => a - b);
      const median = sorted[sorted.length >> 1] ?? 0;
      const raw = milliseconds.map((time) => time.toFixed(0)).join(', ');
      return `${name}: median ${median.toFixed(0)} ms; raw ${raw}`;
    })
    .join('\n');
}

if (import.meta.main) {
  console.log(`Node ${process.version}, ${process.platform}`);
  console.log(describeMeasurements(await measureStore(15)));
}
