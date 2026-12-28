// Projects with damaged lines: after every command the service shows what the
// files will say (01-datenschema.md, section 3, "Beiseitegelegte Zeilen und
// spätere Befehle").

import type { ProjectFiles } from '@platform/core/model';
import {
  brokenProjectNames,
  loadBrokenProject,
  ProtocolClient,
  TestComputer,
} from '@platform/testing';
import { anyStep, takeStep } from '@platform/testing/service-contract';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';

const folder = 'broken';

async function open(files: ProjectFiles) {
  const computer = new TestComputer();
  await computer.addProject({ files, folder });
  const host = createHost(computer.application());
  const client = ProtocolClient.of(host);
  const [entry] = await client.get('projects.list', null);
  await client.open(entry?.id ?? '');
  return { computer, host, client };
}

/** The model and the findings. That the root element was replaced, only the first opening says. */
async function stateOf(client: ProtocolClient) {
  const { sessionId } = client;
  const { project, objects, links } = await client.snapshot();
  const findings = await client.get('session.findings', { sessionId });
  const lasting = findings.filter(({ message }) => message.key !== 'finding.root-replaced');
  return { project, objects, links, findings: lasting };
}

/** What somebody sees who opens the project now, on another computer. */
async function stateOfFiles(files: ProjectFiles) {
  return stateOf((await open(files)).client);
}

const openable = brokenProjectNames().filter(
  (name) => !['newer-format', 'project-not-json'].includes(name),
);

describe('a project with damaged lines', () => {
  it.each(openable)(
    'shows after every command what a new opening shows: %s',
    { timeout: 120_000 },
    async (name) => {
      await fc.assert(
        fc.asyncProperty(fc.array(anyStep, { minLength: 1, maxLength: 8 }), async (steps) => {
          const { computer, client } = await open(loadBrokenProject(name));
          const { sessionId } = client;
          for (const step of steps) {
            const { rev } = client;
            await takeStep(client, step);
            if (client.rev === rev) continue;
            const shown = await stateOf(client);
            const { copy } = client;
            expect(copy && [copy.project, copy.objects(), copy.links()]).toEqual([
              shown.project,
              shown.objects,
              shown.links,
            ]);
            await client.get('session.save', { sessionId });
            expect(shown).toEqual(await stateOfFiles(await computer.projectFiles(folder)));
          }
        }),
        { seed: 20261222, numRuns: 12 },
      );
    },
  );

  it('shows a second parent as soon as the first one is gone', async () => {
    const { client } = await open(loadBrokenProject('two-parents'));
    const { sessionId } = client;
    const [child] = client.copy?.objectsWithKey('EL-003') ?? [];
    const [other] = client.copy?.objectsWithKey('EL-004') ?? [];
    const moved = await client.run('element.move', { id: child?.id ?? '', parent: null });
    // The command did what it said, and the line that was set aside counts now.
    expect(client.topics().slice(0, 2)).toEqual(['session.changed', 'session.reloaded']);
    expect(client.arrivals.slice(2, 5)).toEqual([
      'session.changed',
      'session.reloaded',
      'answer to session.execute',
    ]);
    expect(moved.rev).toBe(client.rev);
    const [parent] =
      client.copy?.linksOf(child?.id ?? '', { type: 'contains', direction: 'in' }) ?? [];
    expect(parent?.source).toBe(other?.id);
    expect(await client.snapshot()).toMatchObject({ undo: { can: false }, redo: { can: false } });
    expect(await client.get('session.findings', { sessionId })).not.toContainEqual(
      expect.objectContaining({ source: expect.anything() as unknown }),
    );
  });

  it('shows it also after a change from outside, while the command is not saved yet', async () => {
    const { computer, host, client } = await open(loadBrokenProject('two-parents'));
    const { sessionId } = client;
    const [child] = client.copy?.objectsWithKey('EL-003') ?? [];
    const [other] = client.copy?.objectsWithKey('EL-004') ?? [];
    await client.run('element.move', { id: child?.id ?? '', parent: null });
    await computer.edit(folder, 'data/functions.jsonl', (text) => `\n${text}`);
    await host.checkForChanges();
    expect(client.eventsAbout('session.reloaded').map(({ reason }) => reason)).toEqual([
      'damaged-lines',
      'outside',
    ]);
    const parents = client.copy?.linksOf(child?.id ?? '', { type: 'contains', direction: 'in' });
    expect(parents?.map(({ source }) => source)).toEqual([other?.id]);
    const shown = await stateOf(client);
    await client.get('session.save', { sessionId });
    expect(shown).toEqual(await stateOfFiles(await computer.projectFiles(folder)));
  });

  it('shows the second line with an ID as soon as the first one is gone', async () => {
    const { client } = await open(loadBrokenProject('duplicate-id'));
    const [board] = client.copy?.objectsWithKey('EL-002') ?? [];
    expect(board?.title).toBe('Board');
    await client.run('element.delete', { id: board?.id ?? '', children: 'lift' });
    expect(client.topics().slice(0, 2)).toEqual(['session.changed', 'session.reloaded']);
    expect(client.copy?.object(board?.id ?? '')?.title).toBe(
      'Second line with the id of the board',
    );
  });

  it('keeps undo if no line has come back, and names the lines where they stand now', async () => {
    const { computer, client } = await open(loadBrokenProject('line-not-json'));
    const { sessionId } = client;
    const lines = async () =>
      (await client.get('session.findings', { sessionId })).map(({ source }) => source);
    const before = await lines();
    await client.run('element.create', { title: 'New', parent: client.copy?.project.root ?? '' });
    expect(client.eventsAbout('session.reloaded')).toEqual([]);
    expect(await client.snapshot()).toMatchObject({ undo: { can: true } });
    await client.get('session.save', { sessionId });
    const after = await lines();
    expect(after).not.toEqual(before);
    const [source] = after;
    const text = (await computer.projectFiles(folder))[`data/${source?.file ?? ''}`] ?? '';
    const [bad] = text.split('\n').flatMap((line, index) => (isJson(line) ? [] : [index + 1]));
    expect(source?.line).toBe(bad);
  });
});

function isJson(line: string): boolean {
  if (line === '') return true;
  try {
    JSON.parse(line);
    return true;
  } catch {
    return false;
  }
}
