import type { Id } from '@platform/core/model';
import { readProject } from '@platform/core/model';
import { loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { choicesFor, optionsBetween, targetsOf } from './link-options.ts';
import { placeBoxes } from './placement.ts';
import {
  arrangeStep,
  collapseStep,
  createStep,
  createViewStep,
  linkStep,
  listStep,
  moveStep,
  outermost,
  putStep,
  resizeStep,
  revealStep,
  type Scene,
  type StructureCommands,
} from './steps.ts';
import { readStructure, type Layer } from './structure.ts';
import { settingsOf, type GraphViewSettings, type Place } from './view-settings.ts';

const interfaces = { type: 'interface', ends: 'connects' };
const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error('The sample project cannot be read');
const { graph } = read;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const titleOf = (id: Id) => graph.object(id)?.title;

const commands: StructureCommands = {
  create: ({ title, parent, position }) => ({
    name: 'create',
    input: { title, parent: parent ?? null, position: position ? { ...position } : null },
  }),
  move: ({ id, parent, position }) => ({
    name: 'move',
    input: { id, parent, position: position ? { ...position } : null },
  }),
  remove: (input) => ({ name: 'remove', input }),
  connect: (input) => ({ name: 'connect', input }),
};
const layers: readonly Layer[] = [
  { id: 'functions', types: ['function'], relations: ['realizes'], side: 'left' },
  { id: 'requirements', types: ['requirement'], relations: ['satisfies'], side: 'right' },
];

function scene(
  places: Readonly<Record<string, Place>> = {},
  more: Partial<GraphViewSettings> = {},
): Scene {
  const settings: GraphViewSettings = {
    ...settingsOf(undefined),
    id: 'view',
    places: new Map(Object.entries(places).map(([key, place]) => [idOf(key), place])),
    ...more,
  };
  const structure = readStructure({ interfaces, graph, settings, layers });
  const placement = placeBoxes(structure, settings.places);
  return { graph, settings, structure, placement, commands };
}
const nodesOf = (step: ReturnType<typeof moveStep>) =>
  step?.commands.find(({ name }) => name === 'view.setNodes')?.input['nodes'];
const cornerOf = ({ placement }: Scene, key: string) => {
  const rect = placement.onCanvas.get(idOf(key));
  if (!rect) throw new Error(`${key} cannot be seen`);
  return rect;
};
const by = (one: { x: number; y: number }, x: number, y: number) => ({
  x: one.x + x,
  y: one.y + y,
});

describe('letting boxes go', () => {
  it('is nothing when they are where they were', () => {
    const now = scene();
    expect(moveStep(now, new Map([[idOf('EL-003'), cornerOf(now, 'EL-003')]]))).toBeUndefined();
  });

  it('stores the place inside of the frame, and keeps size and state', () => {
    const now = scene({ 'EL-013': { x: 800, y: 48, w: 480, h: 400 } });
    const moved = new Map([[idOf('EL-013'), by(cornerOf(now, 'EL-013'), 40, 16)]]);
    expect(nodesOf(moveStep(now, moved))).toEqual({
      [idOf('EL-013')]: { x: 840, y: 64, w: 480, h: 400 },
    });
  });

  it('never puts a box onto the header of its frame', () => {
    const now = scene();
    const corner = cornerOf(now, 'EL-002');
    const step = moveStep(now, new Map([[idOf('EL-004'), { x: corner.x - 200, y: corner.y }]]));
    expect(nodesOf(step)).toEqual({ [idOf('EL-004')]: { x: 16, y: 48 } });
  });

  it('moves an element into another one, and brings back what the command drops', () => {
    const now = scene({ 'EL-018': { x: 16, y: 900, collapsed: true } });
    const goal = cornerOf(now, 'EL-013');
    const step = moveStep(now, new Map([[idOf('EL-018'), by(goal, 48, 200)]]), {
      parent: idOf('EL-013'),
    });
    expect(step?.label).toEqual({ key: 'command.element.move' });
    expect(step?.commands.map(({ name }) => name)).toEqual(['move', 'view.setNodes']);
    expect(step?.commands[0]?.input).toMatchObject({
      id: idOf('EL-018'),
      parent: idOf('EL-013'),
      position: { view: 'view', x: 48, y: 200 },
    });
    expect(nodesOf(step)).toEqual({ [idOf('EL-018')]: { x: 48, y: 200, collapsed: true } });
  });

  it('gives a place where nothing else lies inside of a collapsed box', () => {
    const now = scene({
      'EL-013': { x: 800, y: 48, collapsed: true },
      'EL-014': { x: 16, y: 48 },
      'EL-015': { x: 16, y: 152, h: 56 },
    });
    const step = moveStep(now, new Map([[idOf('EL-016'), cornerOf(now, 'EL-013')]]), {
      parent: idOf('EL-013'),
    });
    expect(step?.commands[0]?.input['position']).toMatchObject({ x: 16, y: 152 + 56 + 48 });
  });

  it('takes along what lies inside, without a word about it', () => {
    const now = scene();
    const ids = [idOf('EL-002'), idOf('EL-003')];
    expect(outermost(now.structure, ids).map(({ id }) => id)).toEqual([idOf('EL-002')]);
  });
});

describe('collapsing, size and arrangement', () => {
  it('keeps the size of a frame for when it is expanded again', () => {
    const open = scene({ 'EL-013': { x: 8, y: 48, w: 480, h: 400 } });
    expect(collapseStep(open, [idOf('EL-013')], true)).toMatchObject({
      label: { key: 'command.view.set-nodes', params: { count: 1, step: 'collapse' } },
    });
    expect(nodesOf(collapseStep(open, [idOf('EL-013')], true))).toEqual({
      [idOf('EL-013')]: { x: 8, y: 48, w: 480, h: 400, collapsed: true },
    });
    const shut = scene({ 'EL-013': { x: 8, y: 48, w: 480, h: 400, collapsed: true } });
    expect(nodesOf(collapseStep(shut, [idOf('EL-013')], false))).toEqual({
      [idOf('EL-013')]: { x: 8, y: 48, w: 480, h: 400 },
    });
  });

  it('does nothing with a box that has nothing inside, or is so already', () => {
    expect(collapseStep(scene(), [idOf('EL-003')], true)).toBeUndefined();
    expect(collapseStep(scene(), [idOf('EL-002')], false)).toBeUndefined();
  });

  it('has a name of its own for each', () => {
    const places = new Map([[idOf('EL-003'), { x: 1.4, y: 2.6, w: 300.2 }]]);
    expect(resizeStep(scene(), places)?.label?.params).toEqual({ count: 1, step: 'resize' });
    expect(nodesOf(resizeStep(scene(), places))).toEqual({
      [idOf('EL-003')]: { x: 1, y: 3, w: 300 },
    });
    expect(arrangeStep(scene(), places)?.label?.params).toEqual({ count: 1, step: 'arrange' });
    expect(arrangeStep(scene(), new Map())).toBeUndefined();
  });

  it('creates the first view on the way when the project has none', () => {
    const step = collapseStep(scene({}, { id: undefined }), [idOf('EL-002')], true);
    expect(step?.commands.map(({ name }) => name)).toEqual(['object.create', 'view.setNodes']);
    expect(step?.commands[0]?.input).toMatchObject({ id: '$new:view', type: 'view' });
    expect(step?.commands[1]?.input['view']).toBe('$new:view');
  });
});

describe('creating and linking', () => {
  it('opens a collapsed box, so that the new element can be seen', () => {
    const now = scene({ 'EL-013': { x: 8, y: 48, collapsed: true } });
    const step = createStep(now, 'Sensor', idOf('EL-013'), undefined);
    expect(nodesOf(step)).toEqual({ [idOf('EL-013')]: { x: 8, y: 48 } });
    expect(step.commands.at(-1)).toMatchObject({ name: 'create', input: { title: 'Sensor' } });
    const simple = createStep(now, 'Sensor', idOf('EL-002'), undefined);
    expect(simple).toEqual({
      commands: [
        { name: 'create', input: { title: 'Sensor', parent: idOf('EL-002'), position: null } },
      ],
    });
  });

  it('offers what is allowed between two objects, and nothing else', () => {
    const between = (from: string, to: string) =>
      optionsBetween(graph, interfaces, idOf(from), idOf(to)).map((option) =>
        option.kind === 'link' ? option.relation : option.kind,
      );
    expect(between('EL-021', 'EL-006')).toEqual([
      'runs-on',
      'depends-on',
      'relates-to',
      'interface',
    ]);
    expect(between('EL-021', 'EL-021')).toEqual([]);
    expect(between('EL-010', 'FN-003')).toContain('realizes');
    expect(between('EL-010', 'FN-003')).not.toContain('interface');
    // One more end for an interface, also when it is pulled from the element.
    const [option] = optionsBetween(graph, interfaces, idOf('EL-010'), idOf('IF-006'));
    expect(option).toMatchObject({ relation: 'connects', source: idOf('IF-006') });
  });

  it('puts an element into every other one but those inside of it', () => {
    const targets = targetsOf(graph, idOf('EL-002'), { kind: 'part-of' }).map(({ id }) => id);
    expect(targets).toContain(idOf('EL-013'));
    expect(targets).not.toContain(idOf('EL-002'));
    expect(targets).not.toContain(idOf('EL-003'));
    // It is in there already.
    expect(targets).not.toContain(idOf('EL-001'));
    expect(targetsOf(graph, idOf('EL-001'), { kind: 'part-of' })).toEqual([]);
    expect(choicesFor(graph, idOf('EL-001'), true).some(({ kind }) => kind === 'part-of')).toBe(
      false,
    );
  });

  it('leaves it in the part that the view shows', () => {
    const scope = idOf('EL-002');
    const partOf = { kind: 'part-of' } as const;
    const everywhere = targetsOf(graph, idOf('EL-003'), partOf).map(({ id }) => id);
    const targets = targetsOf(graph, idOf('EL-003'), partOf, scope).map(({ id }) => id);
    expect(everywhere).toContain(idOf('EL-001'));
    expect(everywhere).toContain(idOf('EL-013'));
    expect(targets).toEqual(
      everywhere.filter((id) =>
        graph.reachable(scope, 'contains', 'out').some((one) => one.id === id),
      ),
    );
    expect(targets.length).toBeGreaterThan(0);
    // An element from outside can still come in, also right below the outermost box.
    expect(targetsOf(graph, idOf('EL-016'), partOf, scope).map(({ id }) => id)).toContain(scope);
    // The part itself has nowhere to go.
    const kinds = choicesFor(graph, scope, false, scope).map(({ kind }) => kind);
    expect(kinds).not.toContain('part-of');
  });

  it('moves an element for "part of", because it has one parent', () => {
    const option = {
      kind: 'link',
      relation: 'contains',
      source: idOf('EL-013'),
      target: idOf('EL-016'),
    } as const;
    expect(linkStep(scene(), option).commands).toEqual([
      { name: 'move', input: { id: idOf('EL-016'), parent: idOf('EL-013'), position: null } },
    ]);
  });
});

describe('putting an element somewhere without the pointer', () => {
  const kept = { x: 16, y: 900, w: 480, h: 400, collapsed: true } as const;

  it('keeps its size and its state, below what is there already', () => {
    const now = scene({ 'EL-018': kept });
    const step = putStep(now, idOf('EL-018'), idOf('EL-013'));
    const last = now.placement.inFrame.get(idOf('EL-015'));
    const y = (last?.y ?? 0) + (last?.h ?? 0) + 48;
    expect(step.label).toEqual({ key: 'command.element.move' });
    expect(step.commands[0]?.input).toMatchObject({
      parent: idOf('EL-013'),
      position: { view: 'view', x: 16, y },
    });
    expect(nodesOf(step)).toEqual({ [idOf('EL-018')]: { ...kept, x: 16, y } });
  });

  it('is one command when there is nothing to keep', () => {
    for (const now of [scene(), scene({ 'EL-018': { x: 16, y: 900 } })]) {
      expect(putStep(now, idOf('EL-018'), null)).toEqual({
        commands: [{ name: 'move', input: { id: idOf('EL-018'), parent: null, position: null } }],
      });
    }
  });

  it('puts it below the device when it is taken out of the structure', () => {
    const now = scene({ 'EL-018': kept });
    const device = now.placement.onCanvas.get(idOf('EL-001'));
    const [move] = putStep(now, idOf('EL-018'), null).commands;
    const position = move?.input['position'] as { x: number; y: number };
    expect(position.x).toBe(device?.x);
    expect(position.y).toBeGreaterThanOrEqual((device?.y ?? 0) + (device?.h ?? 0) + 48);
  });

  it('is offered as long as there is somewhere to go', () => {
    const kinds = (id: Id, canLeave: boolean) =>
      choicesFor(graph, id, canLeave).map(({ kind }) => kind);
    expect(kinds(idOf('EL-016'), true)).toContain('part-of');
    // A project with nothing but the device and one part of it.
    const parts = readProject(
      {
        ...loadSampleProject(),
        'data/elements.jsonl': (loadSampleProject()['data/elements.jsonl'] ?? '')
          .split('\n')
          .filter((line) => /"EL-00[12]"/.test(line))
          .map((line) => `${line}\n`)
          .join(''),
      },
      referenceSchema,
    );
    if (!parts.ok) throw new Error('The project cannot be read');
    const part = parts.graph.objectsWithKey('EL-002')[0]?.id ?? '';
    const only = (canLeave: boolean) =>
      choicesFor(parts.graph, part, canLeave).map(({ kind }) => kind);
    expect(only(true)).toContain('part-of');
    expect(only(false)).not.toContain('part-of');
  });
});

describe('what the view shows', () => {
  it('leaves an empty list out', () => {
    const [command] = listStep(scene(), { layers: ['functions'], relations: [] }).commands;
    expect(command?.input).toEqual({
      id: 'view',
      patch: { props: { layers: ['functions'], relations: null } },
    });
  });

  it('is changed only as much as is needed to see an object', () => {
    expect(revealStep(scene(), [idOf('EL-003')], layers)).toBeUndefined();
    const shut = scene({
      'EL-001': { x: 0, y: 0 },
      'EL-002': { x: 16, y: 48, w: 900, collapsed: true },
      'EL-013': { x: 800, y: 48, collapsed: true },
    });
    const step = revealStep(shut, [idOf('EL-003')], layers);
    expect(step?.commands).toHaveLength(1);
    expect(nodesOf(step)).toEqual({ [idOf('EL-002')]: { x: 16, y: 48, w: 900 } });
    expect(step?.label?.params).toEqual({ count: 1, step: 'expand' });
  });

  it('turns on the layer of a function, and clears a filter that hides an element', () => {
    const [on] = revealStep(scene(), [idOf('FN-001')], layers)?.commands ?? [];
    expect(on?.input['patch']).toEqual({ props: { layers: ['functions'] } });
    const filtered = scene({}, { disciplines: new Set(['mechanical']) });
    const [clear] = revealStep(filtered, [idOf('EL-003')], layers)?.commands ?? [];
    expect(clear?.input['patch']).toEqual({ props: { disciplines: null } });
  });

  it('clears a filter for relations only for a link that it hides', () => {
    const filtered = scene({}, { relations: new Set(['runs-on']) });
    const linkOf = (type: string) => graph.links(type)[0]?.id ?? '';
    expect(revealStep(filtered, [linkOf('depends-on')], layers)?.commands[0]?.input).toEqual({
      id: 'view',
      patch: { props: { relations: null } },
    });
    expect(revealStep(filtered, [linkOf('runs-on')], layers)).toBeUndefined();
    // The nesting shows it; no filter hides it.
    expect(revealStep(filtered, [linkOf('contains')], layers)).toBeUndefined();
    expect(revealStep(filtered, ['gone'], layers)).toBeUndefined();
  });

  it('begins as a copy of the view before', () => {
    const view = {
      id: 'v',
      type: 'view',
      title: 'A',
      props: { kind: 'graph', layers: ['functions'] },
    };
    const [create] = createViewStep(view).commands;
    expect(create?.input).toMatchObject({
      title: 'New view',
      props: { kind: 'graph', layers: ['functions'] },
    });
    expect(createViewStep(undefined).commands[0]?.input['props']).toEqual({ kind: 'graph' });
  });
});

it('the sample project is what these tests think it is', () => {
  expect([titleOf(idOf('EL-002')), titleOf(idOf('EL-013')), titleOf(idOf('EL-018'))]).toEqual([
    'Mainboard',
    'Faceplate',
    'Enclosure',
  ]);
});
