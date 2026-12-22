import { readProject, type Id } from '@platform/core/model';
import { loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  commandsOf,
  consequencesOf,
  countOfPlan,
  labelOf,
  needsQuestion,
  planOf,
  typeOfPlan,
  type Changes,
} from './plan.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error('The sample project cannot be read');
const { graph } = read;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const plan = (...keys: readonly string[]) => planOf(graph, keys.map(idOf));
const someLink = graph.links('depends-on')[0];
if (!someLink) throw new Error('No link to delete');

/** What the service would say if these and all of their links went. */
function without(...ids: readonly Id[]): Changes {
  const gone = new Set(ids);
  return [
    ...graph
      .objects()
      .filter(({ id }) => gone.has(id))
      .map((before) => ({ kind: 'object', id: before.id, before, after: null }) as const),
    ...graph
      .links()
      .filter(({ id, source, target }) => gone.has(id) || gone.has(source) || gone.has(target))
      .map((before) => ({ kind: 'link', id: before.id, before, after: null }) as const),
  ];
}

describe('what "Delete" does with a selection', () => {
  it('deletes elements with their own command, inner ones only when they are kept', () => {
    const both = plan('EL-002', 'EL-003');
    expect(both).toMatchObject({ elements: [idOf('EL-002')], inner: [idOf('EL-003')] });
    expect(commandsOf(both, 'delete')).toEqual([
      { name: 'element.delete', input: { id: idOf('EL-002'), children: 'delete' } },
    ]);
    // Kept are the others, not the one that was selected as well.
    expect(commandsOf(both, 'lift').map(({ input }) => input['id'])).toEqual([
      idOf('EL-002'),
      idOf('EL-003'),
    ]);
  });

  it('takes links first, then the rest, then the elements', () => {
    const mixed = planOf(graph, [idOf('EL-016'), someLink.id, idOf('REQ-001')]);
    expect(commandsOf(mixed, 'delete').map(({ name }) => name)).toEqual([
      'link.delete',
      'object.delete',
      'element.delete',
    ]);
    expect([countOfPlan(mixed), typeOfPlan(graph, mixed)]).toEqual([3, 'object']);
  });

  it('forgets what is not there any more', () => {
    expect(countOfPlan(planOf(graph, ['gone']))).toBe(0);
  });

  it('is called after what goes, as soon as there are several', () => {
    expect(labelOf(graph, plan('EL-016'))).toBeUndefined();
    expect(labelOf(graph, plan('EL-016', 'EL-017'))).toEqual({
      key: 'command.object.delete',
      params: { type: 'element', count: 2 },
    });
    const links = planOf(
      graph,
      graph.links('realizes').map(({ id }) => id),
    );
    expect(labelOf(graph, links)?.key).toBe('command.link.delete');
  });
});

describe('what goes along', () => {
  it('is counted without what was selected', () => {
    const inside = graph.reachable(idOf('EL-013'), 'contains', 'out').map(({ id }) => id);
    const changes = without(idOf('EL-013'), ...inside);
    const found = consequencesOf(plan('EL-013'), changes);
    expect(found.childElements).toBe(2);
    expect(found.links).toBe(changes.filter(({ kind }) => kind === 'link').length);
    expect(needsQuestion(graph, plan('EL-013'), found)).toBe(true);
    expect(consequencesOf(plan('EL-013', 'EL-014', 'EL-015'), changes).childElements).toBe(0);
  });

  it('is no reason to ask when it is only the place in the structure', () => {
    // An element without any link but the one to its box.
    const lonely = { ...graph.object(idOf('EL-016')) } as { id: Id };
    const [place] = graph.linksOf(lonely.id, { type: 'contains', direction: 'in' });
    const changes = without(lonely.id).filter(
      ({ kind, before }) => kind === 'object' || before?.id === place?.id,
    );
    const found = consequencesOf(plan('EL-016'), changes);
    expect(found).toEqual({ childElements: 0, links: 1, interfaces: 0 });
    expect(needsQuestion(graph, plan('EL-016'), found)).toBe(false);
    expect(needsQuestion(graph, plan('EL-016'), { ...found, links: 2 })).toBe(true);
    expect(needsQuestion(graph, plan('EL-016'), { ...found, interfaces: 1 })).toBe(true);
  });

  it('are not the own ends of an interface, but whatever else is linked with it', () => {
    const own = consequencesOf(plan('IF-009'), without(idOf('IF-009')));
    expect(own).toEqual({ childElements: 0, links: 0, interfaces: 0 });
    const used = graph
      .links('depends-on')
      .find(({ target }) => graph.object(target)?.type === 'interface');
    const id = used?.target ?? '';
    expect(consequencesOf(planOf(graph, [id]), without(id)).links).toBeGreaterThan(0);
  });

  it('is never the link that was selected itself', () => {
    const one = planOf(graph, [someLink.id]);
    expect(consequencesOf(one, without(someLink.id)).links).toBe(0);
  });
});
