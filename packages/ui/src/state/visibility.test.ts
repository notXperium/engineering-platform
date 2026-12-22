// The effect of hiding a module (03-module.md, section 5).

import { otherEnd, readProject, type Graph } from '@platform/core/model';
import type { Contribution, ModuleUi } from '@platform/extension-api/ui';
import {
  arbitraryGraph,
  loadSampleProject,
  referenceContributions,
  referenceSchema,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { visibleContributions, visibleModel } from './visibility.ts';

const modules = referenceContributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

function hide(graph: Graph, ...hidden: string[]): Graph {
  return graph.with({ project: { ...graph.project, modules: { hidden } } });
}

function sample(): Graph {
  const read = readProject(loadSampleProject(), referenceSchema);
  if (!read.ok) throw new Error('The sample project does not open');
  return read.graph;
}

describe('hiding "requirements"', () => {
  const all = sample();
  const { graph, hiddenLinks, isModuleVisible, isObjectVisible } = visibleModel(
    hide(all, 'requirements'),
    modules,
  );
  const [requirement] = all.objects('requirement');

  it('takes its objects out of every list', () => {
    expect(all.objects('requirement').length).toBeGreaterThan(3);
    expect(graph.objects('requirement')).toEqual([]);
    expect(graph.objects()).toHaveLength(all.objects().length - all.objects('requirement').length);
    expect(graph.object(requirement?.id ?? '')).toBeUndefined();
    expect(isObjectVisible(requirement?.id ?? '')).toBe(false);
    expect(isModuleVisible('requirements')).toBe(false);
  });

  it('leaves everything else as it is', () => {
    expect(graph.objects('element')).toEqual(all.objects('element'));
    expect(graph.links('contains')).toEqual(all.links('contains'));
    expect(isObjectVisible(all.project.root)).toBe(true);
  });

  it('counts the links that lead to hidden objects', () => {
    const satisfies = all.links('satisfies');
    const [{ source }] = satisfies as [(typeof satisfies)[number]];
    const expected = all.linksOf(source, { type: 'satisfies' }).length;
    expect(expected).toBeGreaterThan(0);
    expect(hiddenLinks(source, { type: 'satisfies' })).toBe(expected);
    expect(hiddenLinks(source, { type: 'contains' })).toBe(0);
    expect(graph.linksOf(source, { type: 'satisfies' })).toEqual([]);
  });

  it('brings all of it back when it is shown again', () => {
    const again = visibleModel(hide(hide(all, 'requirements')), modules);
    expect(again.graph.objects()).toEqual(all.objects());
    expect(again.graph.links()).toEqual(all.links());
    expect(again.isModuleVisible('requirements')).toBe(true);
    expect(again.hiddenLinks(all.project.root)).toBe(0);
  });
});

it('costs nothing while nothing is hidden', () => {
  const all = sample();
  expect(visibleModel(all, modules).graph).toBe(all);
});

it.each([['architecture'], ['kernel'], ['unheard-of']])(
  'does not hide "%s", whatever stands in the file',
  (module) => {
    const all = hide(sample(), module);
    expect(visibleModel(all, modules).graph.objects()).toEqual(all.objects());
  },
);

it.each([null, 7, 'requirements', { hidden: 'requirements' }, { hidden: [7, null] }])(
  'survives the setting %j',
  (setting) => {
    const all = sample();
    const broken = all.with({ project: { ...all.project, modules: setting } });
    expect(visibleModel(broken, modules).graph.objects()).toHaveLength(all.objects().length);
  },
);

it('splits the links of every object into seen and hidden ones, in any project', async () => {
  await fc.assert(
    fc.property(arbitraryGraph(), (any) => {
      const all = hide(any, 'requirements');
      const { graph, hiddenLinks, isObjectVisible } = visibleModel(all, modules);
      for (const { id, type } of all.objects()) {
        expect(isObjectVisible(id)).toBe(type !== 'requirement');
        if (type === 'requirement') continue;
        expect(graph.linksOf(id).length + hiddenLinks(id)).toBe(all.linksOf(id).length);
        for (const link of graph.linksOf(id))
          expect(isObjectVisible(otherEnd(link, id))).toBe(true);
      }
    }),
  );
});

describe('contributions of the modules', () => {
  const page = (id: string, more: Partial<Contribution> = {}) => ({
    id,
    title: { key: id },
    icon: 'view-table',
    ...more,
  });
  const uis: readonly ModuleUi[] = [
    { id: 'architecture', pages: [page('c'), page('b', { order: 2 }), page('a', { order: 1 })] },
    { id: 'requirements', pages: [page('r', { order: 3 })] },
    {
      id: 'verification',
      pages: [page('v'), page('matrix', { when: { modules: ['requirements'] } })],
    },
    { id: 'empty' },
  ];
  const pages = (hidden: readonly string[]) =>
    visibleContributions(
      uis,
      (module) => !hidden.includes(module),
      (ui) => ui.pages,
    ).map(({ id }) => id);

  it('come in their order, those without a place at the end', () => {
    expect(pages([])).toEqual(['a', 'b', 'r', 'c', 'v', 'matrix']);
  });

  it('go with their module, and with a module that they need', () => {
    expect(pages(['requirements'])).toEqual(['a', 'b', 'c', 'v']);
  });
});
