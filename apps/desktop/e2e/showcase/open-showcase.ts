// The showcase: the real user interface in the real window of the built
// application, with the stand-in service instead of the background process.
// Only the pages are others; main process, preload script, security settings and
// content policy are those of the application. Nothing in here is shipped.
//
//   const showcase = await openShowcase();
//   await showcase.page.getByRole('tab', { name: 'Structure' }).click();
//   await showcase.picture('structure');
//   await showcase.close();

import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { composeSchema } from '@platform/core/model';
import { architectureEngine } from '@platform/module-architecture/engine';
import { kernelEngine } from '@platform/module-kernel/engine';
import { requirementsEngine } from '@platform/module-requirements/engine';
import { resourcesEngine } from '@platform/module-resources/engine';
import { resourcesModel } from '@platform/module-resources/model';
import type { Channel } from '@platform/protocol';
import {
  createStandInService,
  loadSampleProject,
  type StandInProject,
  type StandInService,
} from '@platform/testing';
import react from '@vitejs/plugin-react';
import type { ElectronApplication, Page } from 'playwright';
import { build } from 'vite';
import { contentPolicy } from '../../src/main/page-address.ts';
import { moduleModels as modelsOfWindow } from '../../src/renderer/module-models.ts';
import { launchApp } from '../launch.ts';

const dist = path.resolve(import.meta.dirname, '../../dist');
/** Not in "out": everything there ends up in the application. */
const built = path.join(dist, 'showcase');
export const pictures = path.join(dist, 'pictures');

export type Theme = 'light' | 'dark';

export interface ShowcaseOptions {
  /** Default: the sample project, which is then open. */
  readonly projects?: readonly StandInProject[];
  /**
   * "window" is the application with the first project open, "start" the same
   * without an open project, "components" the page with all shared components.
   */
  readonly view?: 'window' | 'start' | 'components';
  readonly theme?: Theme;
  /** Size of the page. Default: 1440 x 900, as in the sketches. */
  readonly size?: { readonly width: number; readonly height: number };
  /** Draws the window as on this system. Default: "mac", as in the sketches. */
  readonly system?: 'mac' | 'windows';
}

export interface Showcase {
  readonly app: ElectronApplication;
  readonly page: Page;
  readonly service: StandInService;
  /**
   * What the page has complained about: uncaught errors, lines in the console,
   * violations of the content policy, requests to the network. Belongs empty.
   */
  readonly complaints: readonly string[];
  readonly setTheme: (theme: Theme) => Promise<void>;
  readonly setSize: (size: { readonly width: number; readonly height: number }) => Promise<void>;
  /** Lays "<name>.png" into dist/pictures. */
  readonly picture: (name: string) => Promise<void>;
  readonly close: () => Promise<void>;
}

let building: Promise<unknown> | undefined;

/** The pages of the showcase, built once for each run of the tests. */
function buildPages(): Promise<unknown> {
  const root = path.join(import.meta.dirname, 'pages');
  building ??= build({
    configFile: false,
    logLevel: 'warn',
    root,
    plugins: [react()],
    build: {
      outDir: built,
      emptyOutDir: true,
      // As in electron.vite.config.ts: the content policy allows no "data:".
      assetsInlineLimit: 0,
      // Nobody downloads these pages.
      chunkSizeWarningLimit: Infinity,
      rolldownOptions: {
        input: ['window.html', 'components.html'].map((name) => path.join(root, name)),
      },
    },
  });
  return building;
}

/**
 * The modules of the service, as in "host". The window does not know "resources" yet
 * (AP7a): once it does, this is the list of the window again.
 */
const moduleModels = [...modelsOfWindow, resourcesModel];
const moduleEngines = [kernelEngine, architectureEngine, requirementsEngine, resourcesEngine];

export function sampleService(projects?: readonly StandInProject[]): StandInService {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error('The modules do not fit together');
  return createStandInService({
    schema: composed.schema,
    commands: moduleEngines.flatMap(({ commands = [] }) => commands),
    modules: moduleModels,
    rules: moduleModels.flatMap(({ rules = [] }) => rules),
    projects: projects ?? [{ files: loadSampleProject() }],
  });
}

export async function openShowcase(options: ShowcaseOptions = {}): Promise<Showcase> {
  const { projects, view = 'window', theme = 'light', system = 'mac' } = options;
  const { size = { width: 1440, height: 900 } } = options;
  await buildPages();
  const service = sampleService(projects);
  const userData = mkdtempSync(path.join(tmpdir(), 'showcase-'));
  const app = await launchApp({
    userData,
    // Otherwise the page would be told "light", whatever the window says.
    colorScheme: null,
  });
  const page = await app.firstWindow();
  await page.locator('[data-state="ready"]').waitFor();

  // Long enough for a slow computer, short enough to see where a test hangs.
  page.setDefaultTimeout(10_000);
  const complaints: string[] = [];
  page.on('pageerror', (error) => complaints.push(`error: ${error.stack ?? error.message}`));
  page.on('console', (message) => complaints.push(`console: ${message.text()}`));
  page.on('request', (request) => {
    if (!request.url().startsWith('app://window/')) complaints.push(`request: ${request.url()}`);
  });
  await page.exposeFunction('reportViolation', (text: string) => {
    complaints.push(`policy: ${text}`);
  });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const text = `${event.effectiveDirective} ${event.sourceFile}:${String(event.lineNumber)}`;
      (globalThis as unknown as { reportViolation(text: string): Promise<void> })
        .reportViolation(text)
        .catch(console.error);
    });
  });
  await connect(page, service);
  await servePages(app);

  const setTheme = (next: Theme) =>
    app.evaluate(({ nativeTheme }, source) => {
      nativeTheme.themeSource = source;
    }, next);
  // Given to the page, not to the window: the screen of a test computer can be
  // smaller than the window of the sketches.
  const setSize = (next: { width: number; height: number }) => page.setViewportSize(next);
  await setTheme(theme);
  await setSize(size);
  const file = view === 'components' ? 'components.html' : 'window.html';
  await page.goto(`app://window/${file}?system=${system}${view === 'start' ? '&start' : ''}`);
  await page.locator(view === 'window' ? '[data-zone="review"]' : '[data-ready]').waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  return {
    app,
    page,
    service,
    complaints,
    setTheme,
    setSize,
    picture: async (name) => {
      mkdirSync(pictures, { recursive: true });
      await page.screenshot({ path: path.join(pictures, `${name}.png`), animations: 'disabled' });
    },
    close: async () => {
      await app.close();
      rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

/** The service runs in the process of the test, so a test can hold it and let it fail. */
async function connect(page: Page, service: StandInService): Promise<void> {
  let receive: ((message: unknown) => void) | undefined;
  let close: (() => void) | undefined;
  /** One after the other, in the order in which the service sends. */
  let sending: Promise<void> = Promise.resolve();

  await page.exposeFunction('openToService', () => {
    // The page was loaded anew: the old end is gone.
    close?.();
    const waiting: unknown[] = [];
    receive = (message) => waiting.push(message);
    const channel: Channel = {
      send: (message) => {
        sending = sending
          .then(() =>
            page.evaluate((content) => {
              (globalThis as unknown as { fromService(message: unknown): void }).fromService(
                content,
              );
            }, message),
          )
          // Only while the page goes away.
          .catch(() => undefined);
      },
      onMessage: (receiver) => {
        receive = receiver;
        for (const message of waiting.splice(0)) receiver(message);
      },
      onClose: (listener) => {
        close = listener;
      },
    };
    service.serve(channel);
  });
  await page.exposeFunction('toService', (message: unknown) => {
    receive?.(message);
  });
}

/** Puts the pages of the showcase in the place of those of the application. */
async function servePages(app: ElectronApplication): Promise<void> {
  const files = readdirSync(built, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
  const addresses = Object.fromEntries(
    files.map((file) => [
      `/${path.relative(built, file).split(path.sep).join('/')}`,
      pathToFileURL(file).href,
    ]),
  );
  await app.evaluate(
    ({ session, net }, { known, policy }) => {
      const { protocol } = session.defaultSession;
      protocol.unhandle('app');
      protocol.handle('app', async (request) => {
        const address = known[decodeURIComponent(new URL(request.url).pathname)];
        if (address === undefined) return new Response(null, { status: 404 });
        const { body, headers } = await net.fetch(address);
        return new Response(body, {
          headers: {
            'content-type': headers.get('content-type') ?? 'application/octet-stream',
            'content-security-policy': policy,
            'x-content-type-options': 'nosniff',
          },
        });
      });
    },
    { known: addresses, policy: contentPolicy },
  );
}
