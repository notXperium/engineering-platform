import { expect, it } from 'vitest';
import { foundTitle, objectMenuTexts, paletteTexts } from './index.ts';

it('says it as the design does (8.10, 8.18, 8.19, 17.6)', () => {
  expect([paletteTexts.goTo, paletteTexts.create, paletteTexts.commands]).toEqual([
    'Go to',
    'Create',
    'Commands',
  ]);
  expect([paletteTexts.move, paletteTexts.run, paletteTexts.close]).toEqual([
    'move',
    'run',
    'close',
  ]);
  expect([paletteTexts.open, paletteTexts.showInGraph]).toEqual(['open', 'show in graph']);
  expect(paletteTexts.noResults('gyroscope')).toBe(
    'No results for “gyroscope”. The search covers keys, titles, descriptions and notes.',
  );
  expect(paletteTexts.inside('Theme', 'Dark')).toBe('Theme: Dark');
  expect(objectMenuTexts).toEqual({
    open: 'Open',
    keyCopied: 'Key copied.',
    deriveRequirement: 'Derive requirement',
    newRequirement: 'New requirement',
  });
});

it('names the groups of what was found, also of a type that it does not know', () => {
  expect(['element', 'note', 'probe'].map(foundTitle)).toEqual(['Elements', 'Notes', 'Objects']);
});
