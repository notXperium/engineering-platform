import { loadSampleProject, ProtocolClient, sampleWith, TestComputer } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { describeCause } from './journal.ts';

const { id: projectId, root } = sampleWith().project;
const folder = `tangara-${projectId.slice(-6)}`;

async function begin() {
  const computer = new TestComputer();
  await computer.addProject({ files: loadSampleProject(), folder });
  const client = ProtocolClient.of(createHost(computer.application()));
  await client.open(projectId);
  const { sessionId } = client;
  await client.get('local.set', { sessionId, key: 'ui', value: { tabs: ['Secret tab'] } });
  await client.run('object.update', { id: root, patch: { title: 'Secret title' } });
  await client.get('session.save', { sessionId });
  return { computer, client, sessionId };
}

const texts = ([files = []]: TestComputer['diagnostics']) =>
  Object.fromEntries(files.map(({ name, content }) => [name, new TextDecoder().decode(content)]));

describe('the diagnostics file', () => {
  it('holds the log and the versions, and nothing of any project', async () => {
    const { computer, client, sessionId } = await begin();
    const command = { name: 'Secret command', input: 'Secret input' };
    await client.refusal('session.execute', { sessionId, command });
    expect(await client.get('app.saveDiagnostics', { sessionId })).toEqual({ saved: true });
    const files = texts(computer.diagnostics);
    expect(Object.keys(files)).toEqual(['versions.json', 'log/service.log']);
    expect(JSON.parse(files['versions.json'] ?? '')).toEqual({
      appVersion: '1.2.3',
      formatVersion: 1,
      protocolVersion: 1,
      os: { platform: 'linux', version: '6.18', arch: 'x64' },
    });
    expect(Object.values(files).join()).not.toMatch(/Secret|Tangara|tangara|data\//);
  });

  it('holds the files of the project if the user wants it, but nothing of this computer', async () => {
    const { computer, client, sessionId } = await begin();
    await client.get('app.saveDiagnostics', { sessionId, includeProject: true });
    const {
      'versions.json': versions,
      'log/service.log': log,
      ...others
    } = texts(computer.diagnostics);
    expect(versions && log).toBeTruthy();
    const expected = Object.entries(await computer.projectFiles(folder)).map(
      ([name, text]) => [`project/.platform/${name}`, text] as const,
    );
    expect(expected.length).toBeGreaterThan(5);
    expect(others).toEqual(Object.fromEntries(expected));
    expect(Object.values(others).join()).toContain('Secret title');
    expect(Object.keys(others).join()).not.toContain('local');
    expect(JSON.stringify(others)).not.toContain('Secret tab');
  });

  it('leaves out what belongs to this computer, also if the access gives it', async () => {
    const { computer } = await begin();
    const application = computer.application();
    const modelFiles = async (place: string) => {
      const files = await application.shell.modelFiles(place);
      const read = () => Promise.resolve(new Uint8Array());
      return [...files, { name: 'local/ui.json', read }, { name: 'data/local.jsonl', read }];
    };
    const shell = { ...application.shell, modelFiles };
    const client = ProtocolClient.of(createHost({ ...application, shell }));
    const init = { title: 'Lamp', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };
    await client.open((await client.get('projects.create', init)).projectId);
    const { sessionId } = client;
    await client.get('app.saveDiagnostics', { sessionId, includeProject: true });
    const names = Object.keys(texts(computer.diagnostics));
    expect(names.filter((name) => name.includes('local'))).toEqual([
      'project/.platform/data/local.jsonl',
    ]);
  });

  it('is not made if the user cancels', async () => {
    const { computer, client } = await begin();
    computer.diagnosticsAnswer = 'cancel';
    expect(await client.get('app.saveDiagnostics', {})).toEqual({ saved: false });
    expect(computer.diagnostics).toEqual([]);
  });

  it('is reported if it cannot be written', async () => {
    const { computer, client } = await begin();
    computer.diagnosticsAnswer = new Error('/home/somebody/x.zip');
    expect(await client.refusal('app.saveDiagnostics', {})).toEqual({
      code: 'internal',
      message: { key: 'error.internal.diagnostics-failed' },
    });
    expect(computer.log.join()).not.toContain('somebody');
  });

  it('keeps nobody waiting while the user chooses the place', async () => {
    const { computer } = await begin();
    const application = computer.application();
    const waiting: ((isSaved: boolean) => void)[] = [];
    const shell = {
      ...application.shell,
      saveDiagnostics: () => new Promise<boolean>((resolve) => waiting.push(resolve)),
    };
    const client = ProtocolClient.of(createHost({ ...application, shell }));
    const saved = client.get('app.saveDiagnostics', {});
    expect(await client.get('projects.list', null)).toHaveLength(1);
    waiting[0]?.(true);
    expect(await saved).toEqual({ saved: true });
  });
});

describe('the log', () => {
  it('names calls and commands with their result and their time, and nothing else', async () => {
    const { computer, client, sessionId } = await begin();
    computer.log.length = 0;
    const input = { commands: [{ name: 'note.create', input: { text: 'Secret' } }] };
    await client.run('batch', input);
    const command = { name: 'Secret', input: 1 };
    await client.refusal('session.execute', { sessionId, command });
    await client.get('session.save', { sessionId });
    const line = { time: '2026-01-01T00:00:00Z', event: 'call', ms: 0 };
    expect(computer.log.map((entry) => JSON.parse(entry) as unknown)).toEqual([
      { ...line, method: 'session.execute', commands: ['batch', 'note.create'], outcome: 'ok' },
      { ...line, method: 'session.execute', commands: ['unknown'], outcome: 'invalid-input' },
      { time: line.time, event: 'save', outcome: 'ok' },
      { ...line, method: 'session.save', outcome: 'ok' },
    ]);
  });

  it('says of an error what it is and where, never its message', () => {
    const error = new TypeError('Secret\n    at Secret (/home/somebody/secret.ts:1:2)');
    const described = describeCause(error);
    expect(described).toMatchObject({ type: 'TypeError' });
    const places = described['at'] as readonly string[];
    expect(places[0]).toMatch(/diagnostics\.test\.ts:\d+:\d+/);
    expect(JSON.stringify(described)).not.toMatch(/ecret|somebody|packages|node_modules/);
    expect(describeCause(Object.assign(new Error('x'), { code: 'ENOSPC' }))).toMatchObject({
      type: 'Error',
      code: 'ENOSPC',
    });
    expect(describeCause({ code: 'older-format', file: 'Secret' })).toEqual({
      type: 'object',
      code: 'older-format',
    });
    expect(describeCause('Secret')).toEqual({ type: 'string' });
    const changed = new Error('one');
    expect(changed.stack).toContain('one');
    changed.message = 'other';
    expect(describeCause(changed)).toEqual({ type: 'Error', at: [] });
  });
});
