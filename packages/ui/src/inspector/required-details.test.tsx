// @vitest-environment jsdom
// A link that needs more than its two ends, such as the role of a file, is
// shown but not offered: `link.create` would refuse it.

import { composeSchema, createGraph, readProject, type RelationDef } from '@platform/core/model';
import {
  createChannelPair,
  createStandInService,
  fixedId,
  loadEdgeCases,
  referenceContributions,
  referenceSchema,
} from '@platform/testing';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { choicesFor, optionsBetween } from '../graph/link-options.ts';
import { createApp } from '../state/app.ts';
import { AppProvider, SessionProvider } from '../state/context.ts';
import { completeBrowser } from '../test-browser.ts';
import { Inspector } from '../window/inspector.tsx';
import { knownSidesOf, nameOfSide, sidesOf } from './link-choices.ts';

const read = readProject(loadEdgeCases(), referenceSchema);
if (!read.ok) throw new Error(read.problem.code);

/** Two relations that differ in nothing but what has to be said. */
const relation = (id: string, isRequired: boolean): RelationDef => ({
  id,
  module: 'probe',
  from: ['element'],
  to: 'any',
  props: {
    why: { type: 'string', required: isRequired },
    note: { type: 'string' },
  },
});
const composed = composeSchema([
  ...referenceContributions,
  {
    id: 'probe',
    kind: 'core',
    relations: [relation('with-more', true), relation('without', false)],
  },
]);
if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
const { schema } = composed;
const graph = createGraph({
  schema,
  project: read.graph.project,
  objects: read.graph.objects(),
  links: read.graph.links(),
});
const idOf = (key: string): string => graph.objectsWithKey(key)[0]?.id ?? '';
const names = (ids: readonly string[]) =>
  ids.filter((id) => id.startsWith('with-more') || id.startsWith('without'));

describe('a relation that needs more than its two ends', () => {
  it('is offered neither in "Link to" nor in the graph, one without is', () => {
    expect(names(sidesOf(schema, 'element').map(nameOfSide))).toEqual([
      'without.out',
      'without.in',
    ]);
    expect(names(sidesOf(schema, 'note').map(nameOfSide))).toEqual(['without.in']);
    const [from, to] = [idOf('EL-003'), idOf('EL-002')];
    const between = optionsBetween(graph, { type: 'interface', ends: 'connects' }, from, to);
    expect(names(between.map((one) => ('relation' in one ? one.relation : one.kind)))).toEqual([
      'without',
    ]);
    const choices = choicesFor(graph, from, true);
    expect(names(choices.map((one) => ('relation' in one ? one.relation : one.kind)))).toEqual([
      'without',
    ]);
  });

  it('is still known, so that its links can be shown', () => {
    expect(names(knownSidesOf(schema, 'note').map(nameOfSide))).toEqual([
      'with-more.in',
      'without.in',
    ]);
  });

  it('leaves out nothing of the modules but the link to a file', () => {
    const [known, offered] = [knownSidesOf, sidesOf].map(
      (sides) =>
        new Set(
          referenceSchema.types.flatMap(({ id }) => sides(referenceSchema, id).map(nameOfSide)),
        ),
    );
    expect([...(known ?? [])].filter((name) => !offered?.has(name))).toEqual([
      'has-file.out',
      'has-file.in',
    ]);
  });
});

describe('the inspector', () => {
  beforeAll(() => {
    completeBrowser();
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(260);
  });
  afterEach(cleanup);

  it('shows the files of an object, without a plus for one more', async () => {
    const service = createStandInService({ projects: [{ files: loadEdgeCases() }] });
    const pair = createChannelPair();
    service.serve(pair.service);
    const app = createApp({
      channel: pair.client,
      shell: {
        setAppearance: vi.fn(),
        reportMenu: vi.fn(),
        run: vi.fn(),
        copyKey: vi.fn(),
        onAppearance: vi.fn(),
        onAction: vi.fn(),
      },
      system: 'windows',
      moduleUis: [],
      moduleModels: referenceContributions,
    });
    const list = await app.client.call('projects.list', null);
    await app.openProject((list.ok && list.result[0]?.id) || '');
    const { session } = app.store.getState();
    if (!session) throw new Error('No project is open');
    const link = { type: 'depends-on', source: idOf('EL-002'), target: idOf('FILE-002') };
    await session.execute('link.create', { id: fixedId(77), ...link });
    render(
      <AppProvider value={app}>
        <TooltipProvider>
          <SessionProvider value={session}>
            <Inspector />
          </SessionProvider>
        </TooltipProvider>
      </AppProvider>,
    );
    act(() => {
      session.select([idOf('EL-002')]);
    });
    const files = screen.getByRole('group', { name: 'Files' });
    expect(files.textContent).toContain('Gehäuse-Rückwand ×2.step');
    expect(within(files).queryByRole('button', { name: 'Add link' })).toBeNull();
    const others = screen.getByRole('group', { name: 'Depends on' });
    expect(others.textContent).toContain('Herstellerseite der Zelle');
    expect(within(others).getByRole('button', { name: 'Add link' })).toBeTruthy();
    pair.close();
  });
});
