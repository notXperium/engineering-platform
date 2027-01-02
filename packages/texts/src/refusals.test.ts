// What the service refuses about the files of the user and the place of all projects
// says it as the design wants it (docs/design.md, 15.3 "Fälle ohne eigenen Text" and
// 17.1, rules 7 and 9).

import { expect, it } from 'vitest';
import { errorTexts } from './errors.ts';
import { projectsPlaceTexts } from './projects-place.ts';
import type { Text } from './text.ts';

const keys = Object.keys(errorTexts);
const ofFiles = keys.slice(
  keys.indexOf('error.internal.files-unavailable'),
  keys.indexOf('error.conflict.file-changed') + 1,
);
const sentences = (text: Text): string =>
  typeof text === 'string' ? text : text({ name: 'a.step' });
const all = new Map<string, string>([
  ...ofFiles.map(
    (key) => [key, sentences((errorTexts as Record<string, Text>)[key] ?? '')] as const,
  ),
  ...Object.entries(projectsPlaceTexts).map(([key, text]) => [key, sentences(text)] as const),
]);

/** Nothing was refused: the user himself has stopped it, or it was done. */
const noRefusals = [
  'error.conflict.adding-cancelled',
  'error.move-projects.cancelled',
  'move-projects.old-folders-kept.not-safe-yet',
  'move-projects.old-folders-kept.trash-failed',
];

it('names what cannot be done and why, and then what the user can do', () => {
  expect(all.size).toBe(35);
  for (const [key, text] of all) {
    if (noRefusals.includes(key)) expect(text, key).not.toMatch(/^Can’t/);
    // As "Can’t move “Mainboard” into one of its own child elements." in the design.
    else if (key === 'error.constraint.folder-into-itself') expect(text).toMatch(/^Can’t move “/);
    else expect(text, key).toMatch(/^Can’t [^:.]*(?:“[^”]+”[^:.]*)?: [^.]+(?:\. [A-Z][^.]+)\.$/);
  }
});

it('has no more than two sentences, and one word for each thing', () => {
  for (const [key, text] of all) {
    expect(text.replaceAll('a.step', 'name').match(/\.(?: |$)/g)?.length, key).toBeLessThan(3);
    expect(text, key).not.toMatch(/\bdrives?\b|\bplease\b|\b[Ww]e\b/);
  }
});
