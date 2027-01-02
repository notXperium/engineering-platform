// Only the service itself runs internal commands (02-befehle.md, section 2).
// A window reaches it through the protocol, and there they do not exist.

import type { JsonValue } from '@platform/core/model';
import { fixedId, loadEdgeCases, ProtocolClient, TestComputer } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { moduleEngines } from './modules.ts';

const hash = `sha256:${'9'.repeat(64)}`;
const inputs: Readonly<Record<string, JsonValue>> = {
  'artifact.register': { path: 'files/never-there.step', size: 1, hash },
  'artifact.relink': { id: '01MB0000000000000000000080', path: 'files/never-there.step' },
  'artifact.updateFromDisk': { id: '01MB0000000000000000000080', size: 1, hash },
};
const internal = moduleEngines
  .flatMap(({ commands = [] }) => commands)
  .filter((command) => command.internal)
  .map(({ name }) => name);

async function open(): Promise<ProtocolClient> {
  const computer = new TestComputer();
  await computer.addProject({ files: loadEdgeCases(), folder: 'edge-cases' });
  const client = ProtocolClient.of(createHost(computer.application()));
  const [project] = await client.get('projects.list', null);
  await client.open(project?.id ?? '');
  return client;
}

describe('a window', () => {
  it('is tried with every internal command', () => {
    expect([...internal].sort()).toEqual(Object.keys(inputs).sort());
  });

  it.each(internal)('can neither run nor preview %s', async (name) => {
    const client = await open();
    const before = await client.snapshot();
    const { sessionId } = client;
    const input = inputs[name] ?? null;
    const batch = {
      name: 'batch',
      input: {
        commands: [
          { name: 'project.update', input: { title: 'Other' } },
          { name, input },
        ],
      },
    };
    const message = { key: 'error.invalid-input.unknown-command', params: { command: name } };
    const issues = [{ path: '', code: 'unknown-command', message }];
    for (const command of [{ name, input }, batch]) {
      expect(await client.refusal('session.execute', { sessionId, command })).toEqual({
        code: 'invalid-input',
        message,
        issues,
      });
      expect(await client.get('session.preview', { sessionId, commands: [command] })).toEqual({
        changes: [],
        issues,
      });
    }
    expect(await client.snapshot()).toEqual(before);
    expect(client.events).toEqual([]);
  });

  it('cannot say where a command comes from', async () => {
    const client = await open();
    const { sessionId } = client;
    const command = { name: 'project.update', input: { title: 'Other' } };
    const wrong = [
      { sessionId, command, origin: 'external' },
      { sessionId, command: { ...command, origin: 'external' } },
      { sessionId, command, permission: { internal: true } },
    ];
    for (const params of wrong) {
      const answer = await client.askAnything('session.execute', params);
      expect(answer).toMatchObject({
        ok: false,
        error: { code: 'invalid-input', issues: [{ code: 'unknown-field' }] },
      });
    }
    expect(client.events).toEqual([]);
  });

  it('can add a web link and link it, and gets the schema with what belongs to the module', async () => {
    const client = await open();
    const id = fixedId(77);
    await client.run('artifact.addReference', { id, title: 'Shop', url: 'https://example.com' });
    const source = '01MB0000000000000000000010';
    const link = { type: 'has-file', source, target: id, props: { role: 'document' } };
    await client.run('link.create', link);
    expect(client.copy?.linksOf(id)).toHaveLength(1);
    const type = client.copy?.schema.types.find((one) => one.id === 'artifact');
    expect(type?.managed).toContain('props.path');
    expect(type?.props['size']).toEqual({ type: 'integer', min: 0, format: 'bytes' });
    expect(type?.props['hash']).toEqual({ type: 'string', hidden: true });
  });
});
