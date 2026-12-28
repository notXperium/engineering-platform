import { buildSampleProject, ProtocolClient, TestComputer } from '@platform/testing';
import { expect, it } from 'vitest';
import { createHost } from './host.ts';
import { SAVE_AFTER_MS } from './project-session.ts';

/** Everything that a service says and leaves behind. */
async function wholeRun() {
  const computer = new TestComputer();
  const client = ProtocolClient.of(createHost(computer.application()));
  await buildSampleProject(client);
  const { sessionId } = client;
  computer.clock.set('2026-03-01T08:00:00Z');
  await client.run('note.create', { text: 'Now' });
  await client.run('element.create', { title: 'New' });
  await client.get('session.undo', { sessionId });
  computer.timer.pass(SAVE_AFTER_MS);
  await client.until(() => client.eventsAbout('session.saved').at(-1)?.rev === client.rev);
  await client.get('app.saveDiagnostics', { sessionId, includeProject: true });
  await client.close();
  const [folder = ''] = await computer.projectFolders();
  const files = await computer.projectFiles(folder);
  return { folder, files, messages: client.received, log: computer.log, zip: computer.diagnostics };
}

it('with the same clock and the same identifiers the service does the same, to the byte', async () => {
  const [one, other] = [await wholeRun(), await wholeRun()];
  expect(one).toEqual(other);
  expect(Object.keys(one.files).length).toBeGreaterThan(5);
  expect(one.files['data/notes.jsonl']).toContain('2026-03-01T08:00:00Z');
});
