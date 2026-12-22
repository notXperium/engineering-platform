import { CommandBench, fixedId, loadSampleProject, openProject } from '@platform/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { kernelEngine } from './index.ts';

const now = '2026-12-22T08:00:00Z';
let bench: CommandBench;
beforeEach(() => {
  bench = new CommandBench({
    graph: openProject(loadSampleProject()),
    commands: kernelEngine.commands ?? [],
    time: now,
  });
});

const id = (name: string): string => bench.find(name).id;
const written = () => bench.graph.object(fixedId(1));

describe('note.create', () => {
  it('makes the first line the title, sets the time and links, all in one step', () => {
    const { result, changeSet } = bench.run('note.create', {
      text: 'Check the plug\nIt sits too low.\n\nMeasure again.',
      about: [id('EL-011'), id('REQ-003'), id('System graph'), id('3-pin battery')],
    });
    expect(result).toEqual({ id: fixedId(1) });
    expect(written()).toEqual({
      id: fixedId(1),
      type: 'note',
      title: 'Check the plug',
      props: { date: now },
      description: 'It sits too low.\n\nMeasure again.',
    });
    const about = bench.graph.neighbors(fixedId(1), { type: 'concerns', direction: 'out' });
    expect(about.map(({ key, title }) => key ?? title).sort()).toEqual([
      '3-pin battery',
      'EL-011',
      'REQ-003',
      'System graph',
    ]);
    // The bench has undone and repeated this one change set.
    expect(changeSet.changes).toHaveLength(5);
    expect(changeSet.label).toEqual({ key: 'command.note.create' });
  });

  it.each([
    ['one line', 'Only this', 'Only this', undefined],
    ['spaces around', '  \n  Title  \r\n text ', 'Title', ' text'],
    ['200 characters', 'a'.repeat(200), 'a'.repeat(200), undefined],
    ['a long first line', `${'a'.repeat(200)}bc\nMore`, 'a'.repeat(200), 'bc\nMore'],
    ['a space at the cut', `${'a'.repeat(199)} bc`, 'a'.repeat(199), 'bc'],
    // An emoji takes two places; half of one would be no character any more.
    ['an emoji at the cut', `${'a'.repeat(199)}😀b`, 'a'.repeat(199), '😀b'],
    // Stored as one character each: 200 of them fit.
    ['accents in two parts', 'e\u0301'.repeat(200), '\u00e9'.repeat(200), undefined],
  ])('splits the text: %s', (_, text, title, description) => {
    bench.run('note.create', { text });
    expect(written()?.title).toBe(title);
    expect(written()?.description).toBe(description);
  });

  it('takes a date and an identifier, and links an object once', () => {
    const date = '2026-12-01T09:30:00Z';
    const about = [id('EL-011'), id('EL-011')];
    bench.run('note.create', { text: 'Old', date, about, id: fixedId(77) });
    expect(bench.graph.object(fixedId(77))?.props).toEqual({ date });
    expect(bench.graph.linksOf(fixedId(77))).toHaveLength(1);
  });

  it('leaves the short names alone, for a note has none', () => {
    const { counters } = bench.graph.project;
    bench.run('note.create', { text: 'New' });
    expect(bench.graph.project.counters).toEqual(counters);
  });

  it.each([
    ['no text', {}, 'invalid-input', 'missing', 'text'],
    ['nothing but spaces', { text: ' \n ' }, 'constraint', 'required', 'text'],
    [
      'about nothing that exists',
      { text: 'A', about: [fixedId(99)] },
      'not-found',
      'object',
      'about',
    ],
    ['a wrong identifier', { text: 'A', about: ['x'] }, 'invalid-input', 'invalid-id', 'about.0'],
    [
      'a date without time',
      { text: 'A', date: '2026-12-01' },
      'constraint',
      'wrong-form',
      'props.date',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const refused = bench.refusal('note.create', input);
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});

describe('the module kernel', () => {
  it('has the general commands and note.create, but not batch', () => {
    const names = (kernelEngine.commands ?? []).map(({ name }) => name).sort();
    expect(names).toEqual([
      'link.create',
      'link.delete',
      'link.update',
      'note.create',
      'object.create',
      'object.delete',
      'object.update',
      'project.setModules',
      'project.update',
      'view.setNodes',
    ]);
  });
});
