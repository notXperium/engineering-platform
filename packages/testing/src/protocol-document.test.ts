// The list of messages in "protocol" against the document that decides
// (docs/architecture/02-befehle.md, section 8). The test stands here because
// "protocol" may not read files.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { methods, topics } from '@platform/protocol';
import { expect, it } from 'vitest';

const document = readFileSync(
  path.join(import.meta.dirname, '../../../docs/architecture/02-befehle.md'),
  'utf8',
);

/** The names in the first column of the table under a heading, in order. */
function namesUnder(heading: string): string[] {
  const [, section] = document.split(`\n### ${heading}\n`);
  if (section === undefined) throw new Error(`There is no heading "${heading}".`);
  const [text = ''] = section.split(/\n#{2,3} /);
  return text
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .flatMap((line) => [...(line.split('|')[1] ?? '').matchAll(/`([^`]+)`/g)])
    .map(([, name = '']) => name)
    .sort();
}

it('has every call of the document, and no other', () => {
  const documented = namesUnder('Aufrufe der Stufe v0.1a');
  expect(documented).toContain('session.redo');
  expect(Object.keys(methods).sort()).toEqual(documented);
});

it('has every event of the document, and no other', () => {
  const documented = namesUnder('Ereignisse');
  expect(documented).toContain('session.changed');
  expect(Object.keys(topics).sort()).toEqual(documented);
});
