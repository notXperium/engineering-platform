// How long the service takes with a large project, and how long the window waits
// for all of it: the lines of 05-teststrategie.md, section 6, that no other test
// of the built application measures. "pnpm test" prints some of them as well,
// but there other tests run beside; here nothing does. All times are printed,
// and the median of each line is held against its limit.

import { mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  propsOf,
  writeProject,
  type Graph,
  type ModelObject,
  type ProjectFiles,
} from '@platform/core/model';
import { createHost } from '@platform/host';
import { createLargeProject, fixedId, ProtocolClient, TestComputer } from '@platform/testing';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import react from '@vitejs/plugin-react';
import type { ElectronApplication, Page } from 'playwright';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { contentPolicy } from '../src/main/page-address.ts';
import { launchApp } from './launch.ts';

const RUNS = 9;
/** Longer than the service waits before it writes. */
const PAUSE_MS = 1000;

const large = createLargeProject({ objects: 5000, links: 15_000 });
const { id: projectId, root } = large.project;
const files = writeProject(large);

/**
 * docs/architecture/05-teststrategie.md, section 6, in milliseconds; decided by
 * L-49 and L-50. Whoever breaks one does not raise it here, but says so.
 */
const limits = {
  open: 1000,
  command: 10,
  /** At a view that has stored more than 1,000 places. */
  commandAtLargeView: 50,
  write: process.platform === 'win32' ? 200 : 100,
  search: 50,
  snapshot: 300,
} as const;
/** Up to here, a command at a view has to be as quick as any other. */
const MANY_PLACES = 1000;

/** One view that has the places of so many elements and interfaces, of all of them at most. */
function withPlaces(graph: Graph, count = Infinity): Graph {
  const placed = [...graph.objects('element'), ...graph.objects('interface')].slice(0, count);
  const nodes = Object.fromEntries(placed.map(({ id }, x) => [id, { x: 8 * x, y: 8 }]));
  const view = {
    id: fixedId(900_000),
    type: 'view',
    title: 'All',
    props: { kind: 'graph', nodes },
  };
  return graph.with({ putObjects: [view] });
}

/** Prints them. The answer says what is wrong if the median is over the limit. */
function report(
  what: string,
  times: readonly number[],
  limit: number | undefined,
): readonly string[] {
  const sorted = times.toSorted((a, b) => a - b);
  const median = sorted[Math.floor((sorted.length - 1) / 2)] ?? Infinity;
  const values = `median ${median.toFixed(1)} ms, longest ${(sorted.at(-1) ?? 0).toFixed(1)} ms`;
  const allowed = limit === undefined ? 'no limit' : `limit ${String(limit)} ms`;
  const system = `${process.platform} ${process.arch}`;
  const raw = times.map((time) => time.toFixed(1)).join(' ');
  console.log(`[limit] ${system} | ${what} | ${values}, ${allowed} | ${raw}`);
  return limit === undefined || median <= limit ? [] : [`${what}: ${values}, ${allowed}`];
}

/** The places that a view has stored. */
const nodesOf = (view: ModelObject | undefined) => (view && propsOf(view)['nodes']) ?? {};

const newFolder = temporaryFolders();
const withView = withPlaces(large);
const withSomePlaces = withPlaces(large, MANY_PLACES);
const DAMAGED = 'with a damaged line';
const projects: readonly (readonly [string, ProjectFiles, Graph])[] = [
  ['large project', files, large],
  ['with a view of all places', writeProject(withView), withView],
  ['with a view of 1,000 places', writeProject(withSomePlaces), withSomePlaces],
  [DAMAGED, { ...files, 'data/notes.jsonl': `${files['data/notes.jsonl'] ?? ''}no line\n` }, large],
];

describe('the service on the disk of this computer', ON_REAL_DISK, () => {
  it.each(projects)('%s: no median is over its limit', async (what, content, graph) => {
    const computer = new TestComputer({ folder: await newFolder(), disk: 'real' });
    await computer.addProject({ files: content, folder: 'measured' });
    // In the application the window is another process, and the service is done as soon as its
    // answer is on its way. Here both share one, so the time counts up to that moment.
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
    const measure = async (name: string, work: () => Promise<unknown>) => {
      // Whatever the step before has left to do, such as looking for findings.
      await new Promise((resolve) => setTimeout(resolve, 50));
      const start = performance.now();
      await work();
      times.set(name, [...(times.get(name) ?? []), answered - start]);
    };
    // The first opening of a day makes a backup.
    await client.open(projectId);
    await client.close();
    const view = graph.objects('view')[0]?.id;
    const element = graph.objects('element')[7]?.id ?? '';
    for (let run = 0; run < RUNS; run++) {
      await measure('open', () => client.open(projectId));
      const { sessionId } = client;
      const command = (name: string, input: Parameters<typeof client.run>[1]) =>
        measure(`command ${name}`, () => client.run(name, input));
      // One that touches a single file, and one that touches two.
      await command('object.update', { id: root, patch: { title: `Changed ${String(run)}` } });
      await command('element.create', { title: `New ${String(run)}`, parent: root });
      if (view !== undefined) {
        await command('view.setNodes', { view, nodes: { [element]: { x: 8 * run, y: 16 } } });
      }
      await measure('write', () => client.get('session.save', { sessionId }));
      await measure('search', () => client.get('session.search', { sessionId, text: 'changed' }));
      await measure('search, many hits', () =>
        client.get('session.search', { sessionId, text: 'the' }),
      );
      await client.close();
    }
    const places = Object.keys(nodesOf(client.copy?.object(view ?? '')));
    const limitOf = (name: string) => {
      if (name === 'open') return limits.open;
      if (name === 'write') return limits.write;
      if (name.startsWith('search')) return limits.search;
      // After each command the service reads such a project back (section 6, the exception).
      if (what === DAMAGED) return undefined;
      const isAtLargeView = name === 'command view.setNodes' && places.length > MANY_PLACES;
      return isAtLargeView ? limits.commandAtLargeView : limits.command;
    };
    const broken = [...times].flatMap(([name, all]) =>
      report(`${what}: ${name}`, all, limitOf(name)),
    );
    expect(times.size).toBe(view === undefined ? 6 : 7);
    // The commands have added no place, so the smaller view is still at the border.
    expect(places).toHaveLength(Object.keys(nodesOf(graph.object(view ?? ''))).length);
    if (graph === withView) expect(places.length).toBeGreaterThan(3000);
    if (graph === withSomePlaces) expect(places).toHaveLength(MANY_PLACES);
    expect(broken).toEqual([]);
  });
});

/** What the page hands on (showcase/pages/real-window.ts), as far as it is needed here. */
interface Handed {
  readonly app: {
    readonly client: { call(method: string, params: unknown): Promise<{ readonly ok: boolean }> };
    readonly openProject: (id: string) => Promise<{ readonly ok: boolean }>;
    readonly store: { getState(): { readonly session: { readonly sessionId: string } } };
  };
}

describe('from the service into the window', () => {
  const pages = path.join(import.meta.dirname, 'showcase/pages');
  const built = path.resolve(import.meta.dirname, '../dist/real-window-speed');
  const userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'service-speed-'));
  let app: ElectronApplication;
  let page: Page;

  beforeAll(async () => {
    // The application ships the React for users, not the slow one for developers.
    vi.stubEnv('NODE_ENV', 'production');
    await build({
      configFile: false,
      logLevel: 'error',
      root: pages,
      plugins: [react()],
      build: {
        outDir: built,
        emptyOutDir: true,
        assetsInlineLimit: 0,
        chunkSizeWarningLimit: Infinity,
        rolldownOptions: { input: [path.join(pages, 'real-window.html')] },
      },
    });
    const computer = new TestComputer({ folder: userData, disk: 'real' });
    await computer.addProject({ files, folder: 'measured' });
    app = await launchApp({ userData });
    page = await app.firstWindow();
    page.setDefaultTimeout(20_000);
    await page.locator('[data-state="ready"]').waitFor();
    const known = Object.fromEntries(
      readdirSync(built, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
        .map((file) => [
          `/${path.relative(built, file).split(path.sep).join('/')}`,
          pathToFileURL(file).href,
        ]),
    );
    await app.evaluate(
      ({ session, net }, { addresses, policy }) => {
        const { protocol } = session.defaultSession;
        protocol.unhandle('app');
        protocol.handle('app', async (request) => {
          const address = addresses[decodeURIComponent(new URL(request.url).pathname)];
          if (address === undefined) return new Response(null, { status: 404 });
          const { body, headers } = await net.fetch(address);
          return new Response(body, {
            headers: {
              'content-type': headers.get('content-type') ?? 'application/octet-stream',
              'content-security-policy': policy,
            },
          });
        });
      },
      { addresses: known, policy: contentPolicy },
    );
    await page.goto('app://window/real-window.html');
    await page.locator('[data-ready]').waitFor();
  });
  afterAll(async () => {
    vi.unstubAllEnvs();
    await app.close();
    rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
  });

  it('the whole model arrives, checked and ready to use, within the limit', async () => {
    const { times, isOpen } = await page.evaluate(
      async ({ id, runs, pause }) => {
        const { app: handed } = globalThis as unknown as Handed;
        const opened = await handed.openProject(id);
        // What the window draws after the opening is no part of it.
        await new Promise((resolve) => setTimeout(resolve, pause));
        const { sessionId } = handed.store.getState().session;
        const all: number[] = [];
        for (let run = 0; run < runs; run++) {
          const start = performance.now();
          const { ok } = await handed.client.call('session.snapshot', { sessionId });
          if (!ok) throw new Error('No model came');
          all.push(performance.now() - start);
        }
        return { times: all, isOpen: opened.ok };
      },
      { id: projectId, runs: RUNS, pause: PAUSE_MS },
    );
    expect(isOpen).toBe(true);
    const what = 'large project: the whole model from the service to the window';
    const broken = report(what, times, limits.snapshot);
    expect(times).toHaveLength(RUNS);
    expect(broken).toEqual([]);
  });
});
