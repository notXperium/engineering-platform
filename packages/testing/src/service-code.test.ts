// Nothing that the user has is ever removed for good (06-speicher.md, section 8,
// rule 5). The service can only reach the disk through the two ports and the shell;
// this looks at its code. It stands here because "host" may not read files.

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';

const folder = path.join(import.meta.dirname, '../../host/src');
const sources = readdirSync(folder, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
  .map((name) => [name, readFileSync(path.join(folder, name), 'utf8')] as const);

it('the service has no way to remove a file for good', () => {
  expect(sources.length).toBeGreaterThan(15);
  // What could remove something: Node, and the functions of the disks of store and artifacts.
  const removing = /\b(?:unlink|rm|rmdir|truncate|remove|erase)(?:Sync|File|Folder|All)?\s*\(/;
  const reaching = /from '(?:node:[^']*|fs|@platform\/artifacts)'/;
  for (const [name, source] of sources) {
    const code = source.replaceAll(/\/\/.*|\/\*[^]*?\*\//g, '');
    expect(code, name).not.toMatch(removing);
    expect(code, name).not.toMatch(reaching);
  }
  // The expression finds what it is for.
  expect('await disk.removeFile(place)').toMatch(removing);
  expect('rmSync(place)').toMatch(removing);
});

it('what the service can ask for about a file of the user is the trash', () => {
  const [, shell = ''] =
    /interface FilesShell \{([^]*?)\n\}/.exec(new Map(sources).get('surroundings.ts') ?? '') ?? [];
  const asked = [...shell.matchAll(/^ {2}(\w+)\(/gm)].map(([, name]) => name);
  expect(asked).toEqual(['trash', 'open', 'openAddress', 'copyPath', 'choose', 'takeDropped']);
});
