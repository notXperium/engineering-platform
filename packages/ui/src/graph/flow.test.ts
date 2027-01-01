// In which order the lines are drawn (docs/design.md, 9.4 and 9.5; AP3 of v0.1b, K8).

import { loadSampleProject, referenceSchema } from '@platform/testing';
import { readProject } from '@platform/core/model';
import { expect, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import type { EditorState } from './editor.ts';
import { createFlow } from './flow.ts';
import { placeBoxes } from './placement.ts';
import { routeLines } from './routes.ts';
import { readStructure } from './structure.ts';
import { isGraphView, settingsOf } from './view-settings.ts';

it('draws merged lines first: their light core would cover everything else on the same way', () => {
  const read = readProject(loadSampleProject(), referenceSchema);
  if (!read.ok) throw new Error('The sample project cannot be read');
  const { graph } = read;
  const view = settingsOf(graph.objects('view').find(isGraphView));
  const mainboard = graph.objectsWithKey('EL-002')[0]?.id ?? '';
  const places = new Map([...view.places, [mainboard, { x: 40, y: 60, collapsed: true }] as const]);
  const interfaces = { type: 'interface', ends: 'connects' };
  const structure = readStructure({
    ...{ graph, interfaces, layers: [] },
    settings: { ...view, places },
  });
  const placement = placeBoxes(structure, places);
  const routes = routeLines(structure, placement);
  const state = { structure, placement, routes, selection: new Set() };
  const flow = createFlow(createStore(() => state as unknown as EditorState));
  const kinds = flow.getState().edges.map(({ type }) => type);
  flow.dispose();
  expect(kinds).toHaveLength(structure.lines.length);
  expect(new Set(kinds)).toEqual(new Set(['merged', 'single']));
  expect(kinds.lastIndexOf('merged')).toBeLessThan(kinds.indexOf('single'));
});
