// The way of a project through the built application (T8): the test speaks the
// protocol over a real channel, which it gets like the window does.

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { createGraph, writeProject } from '@platform/core/model';
import { buildSampleProject, ProtocolClient } from '@platform/testing';
import { unzipSync } from 'fflate';
import { _electron } from 'playwright';
import type { ElectronApplication, Page } from 'playwright';
import { afterAll, beforeAll, expect, it } from 'vitest';
import desktop from '../package.json' with { type: 'json' };
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';
import { servicePortMessage } from '../src/shared/bridge.ts';

const userData = mkdtempSync(path.join(tmpdir(), 'service-test-'));
const projects = path.join(userData, 'data', 'projects');
let app: ElectronApplication;

/** Starts the application with the same data as before. */
async function start(): Promise<ProtocolClient> {
  app = await _electron.launch({
    executablePath: packagedApp(),
    args: [...launchArguments, `--user-data-dir=${userData}`],
  });
  return connect(await app.firstWindow());
}

type PortInPage = typeof globalThis & {
  testPort: MessagePort;
  fromService(message: unknown): Promise<void>;
  appBridge: { requestServicePort(): void };
};

/** A channel of its own, beside the one of the page. */
async function connect(page: Page): Promise<ProtocolClient> {
  let receiver: (message: unknown) => void = () => undefined;
  await page.exposeFunction('fromService', (message: unknown) => {
    receiver(message);
  });
  await page.evaluate(async (portMessage) => {
    const here = globalThis as PortInPage;
    here.testPort = await new Promise<MessagePort>((resolve) => {
      window.addEventListener('message', (event) => {
        const [port] = event.ports;
        if (event.data === portMessage && port) resolve(port);
      });
      here.appBridge.requestServicePort();
    });
    here.testPort.onmessage = ({ data }) => {
      here.fromService(data).catch(console.error);
    };
  }, servicePortMessage);
  return new ProtocolClient({
    send: (message) => {
      page
        .evaluate((sent) => {
          (globalThis as PortInPage).testPort.postMessage(sent);
        }, message)
        .catch(console.error);
    },
    onMessage: (next) => {
      receiver = next;
    },
    onClose: () => undefined,
  });
}

const filesOnDisk = (folder: string) => {
  const root = path.join(projects, folder, '.platform');
  const names = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)))
    .map((name) => name.split(path.sep).join('/'))
    .filter((name) => !name.startsWith('local/'));
  return Object.fromEntries(
    names.map((name) => [name, readFileSync(path.join(root, name), 'utf8')]),
  );
};

let client: ProtocolClient;
beforeAll(async () => {
  client = await start();
});
afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

it('builds the sample project, and has it unchanged after a new start', async () => {
  expect(await client.get('app.info', null)).toMatchObject({ appVersion: desktop.version });
  const expected = writeProject(await buildSampleProject(client));
  const { sessionId } = client;
  const built = await client.snapshot();
  const { id: projectId } = built.project;
  // The copy that follows the events, the model of the service and the disk are the same.
  expect(client.rev).toBe(built.rev);
  expect(client.copy && writeProject(client.copy)).toEqual(expected);
  expect(writeProject(createGraph(built))).toEqual(expected);
  await client.get('session.undo', { sessionId });
  await client.get('session.redo', { sessionId });
  await client.get('session.save', { sessionId });
  const [folder = ''] = readdirSync(projects);
  expect(filesOnDisk(folder)).toEqual(expected);
  expect(await client.get('session.search', { sessionId, text: 'EL-001' })).toMatchObject([
    { id: built.project.root },
  ]);
  expect(await client.get('session.findings', { sessionId })).toEqual([]);
  await client.close();
  await app.close();

  client = await start();
  expect(await client.get('projects.list', null)).toMatchObject([
    { id: projectId, name: 'Tangara', objectCount: 60 },
  ]);
  const { objects, links, project } = await client.open(projectId);
  expect({ project, objects, links }).toEqual({
    project: built.project,
    objects: built.objects,
    links: built.links,
  });
  expect(filesOnDisk(folder)).toEqual(expected);

  // A change that was made just before the end is not lost.
  await client.run('project.update', { title: 'Changed at the end' });
  await app.close();
  client = await start();
  expect(await client.open(projectId)).toMatchObject({ project: { title: 'Changed at the end' } });

  // Another program changes a file, and the window comes to the front.
  const file = path.join(projects, folder, '.platform', 'project.json');
  writeFileSync(file, readFileSync(file, 'utf8').replace('Changed at the end', 'From outside'));
  await app.evaluate(({ app: electron, BrowserWindow }) => {
    electron.emit('browser-window-focus', {}, BrowserWindow.getAllWindows()[0]);
  });
  expect(await client.event('session.reloaded')).toMatchObject({
    snapshot: { project: { title: 'From outside' } },
  });
});

it('saves the diagnostics file where the user says, and only then', async () => {
  const place = path.join(userData, 'diagnostics.zip');
  const answerWith = (filePath: string) =>
    app.evaluate(({ dialog }, chosen) => {
      dialog.showSaveDialog = () => Promise.resolve({ canceled: chosen === '', filePath: chosen });
    }, filePath);
  await answerWith('');
  expect(await client.get('app.saveDiagnostics', {})).toEqual({ saved: false });
  expect(existsSync(place)).toBe(false);
  await answerWith(place);
  const { sessionId } = client;
  const wanted = { sessionId, includeProject: true };
  expect(await client.get('app.saveDiagnostics', wanted)).toEqual({ saved: true });
  const files = unzipSync(readFileSync(place));
  const names = Object.keys(files);
  expect(names).toContain('project/.platform/data/elements.jsonl');
  expect(names.filter((name) => name.includes('local/'))).toEqual([]);
  const text = (name: string) => new TextDecoder().decode(files[name]);
  expect(JSON.parse(text('versions.json'))).toMatchObject({ os: { platform: process.platform } });
  const log = text('log/service.log');
  expect(log).toContain('"object.create"');
  for (const secret of [userData, homedir(), 'Tangara', 'From outside']) {
    expect(log).not.toContain(JSON.stringify(secret).slice(1, -1));
  }
});

it('shows a project in the file manager and moves it to the trash', async () => {
  await app.evaluate(({ shell }) => {
    const calls: string[] = [];
    (globalThis as { calls?: string[] }).calls = calls;
    // Records the calls instead of touching the desktop of this computer.
    shell.showItemInFolder = (item) => {
      calls.push(item);
    };
    shell.trashItem = (item) => {
      calls.push(item);
      return item.includes('refuse') ? Promise.reject(new Error(item)) : Promise.resolve();
    };
  });
  const [folder = ''] = readdirSync(projects);
  const [entry] = await client.get('projects.list', null);
  const projectId = entry?.id ?? '';
  await client.get('projects.reveal', { projectId, file: 'elements.jsonl' });
  await client.close();
  await client.get('projects.remove', { projectId, deleteFiles: true });
  expect(await app.evaluate(() => (globalThis as { calls?: string[] }).calls)).toEqual([
    path.join(projects, folder, '.platform', 'data', 'elements.jsonl'),
    path.join(projects, folder),
  ]);
});
