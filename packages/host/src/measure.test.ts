// How long the service takes, on the real disk and over a channel that hands
// on copies. The limits stand in 05-teststrategie.md, section 6; AP12 checks
// them. Here the times are only printed, because other tests run beside.

import { writeProject } from '@platform/core/model';
import {
  createLargeProject,
  loadSampleProject,
  ProtocolClient,
  sampleWith,
  TestComputer,
} from '@platform/testing';
import { describeMeasurements, type Measurement } from '@platform/testing/measure-store';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';
import { SAVE_AFTER_MS } from './project-session.ts';

const newFolder = temporaryFolders();
const RUNS = 7;

const large = createLargeProject({ objects: 5000, links: 15_000 });
const damaged = writeProject(large);
const projects = [
  ['the sample project', loadSampleProject(), sampleWith().project],
  ['a large project', writeProject(large), large.project],
  [
    'a large project with a damaged line',
    { ...damaged, 'data/notes.jsonl': `${damaged['data/notes.jsonl'] ?? ''}no line\n` },
    large.project,
  ],
] as const;

it.each(projects)(
  'works with %s; the times are printed',
  ON_REAL_DISK,
  async (what, files, project) => {
    const computer = new TestComputer({ folder: await newFolder(), disk: 'real' });
    await computer.addProject({ files, folder: 'measured' });
    // In the application the window is another process: it goes on as soon as the answer is on
    // its way. Here both share one, so the time counts up to that moment.
    let answered = 0;
    const host = createHost(computer.application());
    const client = ProtocolClient.of({
      serve: (channel) => {
        host.serve({
          send: (message) => {
            channel.send(message);
            if ((message as { kind: string }).kind === 'response') answered = performance.now();
          },
          onMessage: (receiver) => {
            channel.onMessage(receiver);
          },
          onClose: (listener) => {
            channel.onClose(listener);
          },
        });
      },
    });
    const times = new Map<string, number[]>();
    const note = (name: string, time: number) => {
      times.set(name, [...(times.get(name) ?? []), time]);
    };
    const measure = async (name: string, action: () => Promise<unknown>): Promise<void> => {
      const start = performance.now();
      await action();
      note(name, answered - start);
    };
    const { id: projectId, root } = project;
    await client.open(projectId);
    await client.close();
    for (let run = 0; run < RUNS; run++) {
      await measure('open, until the model is on its way to the window', () =>
        client.open(projectId),
      );
      const { sessionId } = client;
      const patch = { title: `Changed ${String(run)}` };
      await measure('command, until the answer is on its way', () =>
        client.run('object.update', { id: root, patch }),
      );
      const count = client.eventsAbout('session.saved').length;
      const start = performance.now();
      computer.timer.pass(SAVE_AFTER_MS);
      await client.event('session.saved', count + 1);
      note('writing, until "session.saved"', performance.now() - start);
      await measure('search', () => client.get('session.search', { sessionId, text: 'changed' }));
      await measure('search again', () => client.get('session.search', { sessionId, text: 'the' }));
      await client.close();
    }
    const measurements: Measurement[] = [...times].map(([name, milliseconds]) => ({
      name,
      milliseconds,
    }));
    console.log(`${process.platform}, ${what}\n${describeMeasurements(measurements)}`);
    expect(measurements).toHaveLength(5);
  },
);
