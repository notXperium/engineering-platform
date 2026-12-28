// What a gesture in the graph asks the service to do. Every gesture is one
// step, and one step is one entry for "Undo", however many commands it takes.

import {
  propsOf,
  ROOT_TYPE,
  STRUCTURE_RELATION,
  type GraphReader,
  type Id,
  type JsonObject,
  type JsonValue,
  type ModelObject,
  type TextRef,
} from '@platform/core/model';
import { defaultNameTexts } from '@platform/texts';
import { boxSize, minus, PADDING, snapUp, type Point, type Rect } from './geometry.ts';
import type { LinkOption } from './link-options.ts';
import { FIRST, placeOf, type Placement } from './placement.ts';
import type { Layer, SceneBox, Structure } from './structure.ts';
import { VIEW_TYPE, type GraphViewSettings, type Place } from './view-settings.ts';

export interface Command {
  readonly name: string;
  readonly input: JsonObject;
}

export interface Step {
  readonly commands: readonly Command[];
  /** What "Undo" calls it, where that is not the name of its only command. */
  readonly label?: TextRef;
}

/** A place that a new or moved element gets in one view. */
export interface PlaceInView extends Point {
  readonly view: string;
}

/**
 * How the structure is changed. The module that owns the elements says it; the
 * graph itself knows none of these commands.
 */
export interface StructureCommands {
  readonly create: (input: {
    readonly title: string;
    readonly parent: Id | undefined;
    readonly position: PlaceInView | undefined;
  }) => Command;
  readonly move: (input: {
    readonly id: Id;
    /** null: it is not placed any more. */
    readonly parent: Id | null;
    readonly position?: PlaceInView;
  }) => Command;
  /** What is inside of it goes too, or moves up one level. */
  readonly remove: (input: { readonly id: Id; readonly children: 'delete' | 'lift' }) => Command;
  readonly connect: (input: {
    readonly from: Id;
    readonly to: Id;
    readonly title: string;
  }) => Command;
}

/** What a step is made from. */
export interface Scene {
  readonly graph: GraphReader;
  readonly settings: GraphViewSettings;
  readonly structure: Structure;
  readonly placement: Placement;
  readonly commands: StructureCommands;
}

const NEW_VIEW = '$new:view';

/** For the time until the project has a graph view, a step creates it on the way. */
function inView(
  { id }: GraphViewSettings,
  build: (view: string) => readonly Command[],
  label?: TextRef,
): Step {
  const labeled = (commands: readonly Command[]): Step => ({ commands, ...(label && { label }) });
  if (id !== undefined) return labeled(build(id));
  const input = {
    id: NEW_VIEW,
    type: VIEW_TYPE,
    title: defaultNameTexts.firstGraph,
    props: { kind: 'graph' },
  };
  return labeled([{ name: 'object.create', input }, ...build(NEW_VIEW)]);
}

const graphStep = (step: string, count: number): TextRef => ({
  key: 'command.view.set-nodes',
  params: { count, step },
});

const setNodes = (view: string, nodes: Readonly<Record<string, Place>>): Command => ({
  name: 'view.setNodes',
  input: {
    view,
    nodes: Object.fromEntries(Object.entries(nodes).map(([id, at]) => [id, entry(at)])),
  },
});

/** Whole pixels, and nothing but what the view stores. */
function entry({ x, y, w, h, collapsed }: Place): JsonObject {
  return {
    x: Math.round(x),
    y: Math.round(y),
    ...(w !== undefined && { w: Math.round(w) }),
    ...(h !== undefined && { h: Math.round(h) }),
    ...(collapsed && { collapsed }),
  };
}

// --------------------------------------------------------------------- moving

/** Where boxes are let go. `undefined`: they stay in the frames they are in. */
export interface Target {
  readonly parent: Id | null;
}

/**
 * Boxes were let go at these corners on the canvas. With a target the elements
 * among them go there; everything else only gets a new place.
 */
export function moveStep(
  scene: Scene,
  moved: ReadonlyMap<string, Point>,
  target?: Target,
): Step | undefined {
  const { settings, structure, placement, commands } = scene;
  const boxes = outermost(structure, [...moved.keys()]);
  const root = structure.root;
  const leaving = boxes.filter(
    ({ id, parent, object }) =>
      target !== undefined &&
      object?.type === ROOT_TYPE &&
      id !== root &&
      (parent ?? null) !== target.parent &&
      id !== target.parent,
  );

  const places: Record<string, Place> = {};
  for (const box of boxes) {
    if (leaving.includes(box)) continue;
    // The command itself drops the place of a junction whose frame changes.
    if (leaving.length > 0 && box.kind === 'junction') continue;
    const corner = moved.get(box.id);
    const before = placement.onCanvas.get(box.id);
    if (!corner || !before) continue;
    const frame = box.parent === undefined ? undefined : placement.onCanvas.get(box.parent);
    const at = insideFrame(box, { ...before, ...corner }, frame);
    const now = placeOf(box, placement.inFrame.get(box.id) ?? before);
    if (at.x !== now.x || at.y !== now.y)
      places[box.id] = { ...settings.places.get(box.id), ...at };
  }
  if (leaving.length === 0 && Object.keys(places).length === 0) return undefined;

  const goal = target?.parent ?? null;
  const goalBox = goal === null ? undefined : structure.boxes.get(goal);
  const goalRect = goal === null ? undefined : placement.onCanvas.get(goal);
  const free = goalBox && goalBox.kind !== 'frame' ? nextInside(scene, goalBox.id) : undefined;
  const moves = leaving.map((box, index) => {
    const corner = moved.get(box.id) ?? { x: 0, y: 0 };
    const rect = { ...(placement.onCanvas.get(box.id) ?? { w: 0, h: 0 }), ...corner };
    // What cannot be seen inside yet gets a place where nothing else lies.
    const at = free
      ? { x: free.x, y: free.y + index * (rect.h + 3 * PADDING) }
      : insideFrame(box, rect, goalRect);
    return { box, at, kept: settings.places.get(box.id) };
  });
  return inView(
    settings,
    (view) => {
      // "element.move" drops the size and "collapsed" along with the old place.
      const kept = moves.flatMap(({ box, at, kept: old }) =>
        old && (old.w !== undefined || old.h !== undefined || old.collapsed)
          ? [[box.id, { ...old, ...at }] as const]
          : [],
      );
      const nodes = { ...places, ...Object.fromEntries(kept) };
      return [
        ...moves.map(({ box, at }) =>
          commands.move({
            id: box.id,
            parent: goal,
            position: { view, x: Math.round(at.x), y: Math.round(at.y) },
          }),
        ),
        ...(Object.keys(nodes).length > 0 ? [setNodes(view, nodes)] : []),
      ];
    },
    leaving.length > 0 ? { key: 'command.element.move' } : undefined,
  );
}

/** Without those that lie inside of another one of them: they come along. */
export function outermost(structure: Structure, ids: readonly string[]): readonly SceneBox[] {
  const chosen = new Set(ids);
  return ids.flatMap((id) => {
    const box = structure.boxes.get(id);
    for (let { parent } = box ?? {}; parent; parent = structure.boxes.get(parent)?.parent) {
      if (chosen.has(parent)) return [];
    }
    return box ? [box] : [];
  });
}

/** The place that counts from the corner of the frame, not on its header and not on its edge. */
function insideFrame(box: SceneBox, rect: Rect, frame: Rect | undefined): Point {
  if (!frame) return placeOf(box, rect);
  const { x, y } = placeOf(box, { ...rect, ...minus(rect, frame) });
  return { x: Math.max(x, FIRST.x), y: Math.max(y, FIRST.y) };
}

/** Below everything that is in there already. null: below everything on the canvas. */
function nextInside({ graph, settings, structure, placement }: Scene, parent: Id | null): Point {
  const gap = 3 * PADDING;
  if (parent === null) {
    const outside = [...structure.boxes.values()].filter(
      ({ parent: frame, kind }) => frame === undefined && kind !== 'layer',
    );
    const rects = outside.flatMap(({ id }) => placement.onCanvas.get(id) ?? []);
    const [first = { x: 0 }] = rects;
    return { x: first.x, y: snapUp(Math.max(0, ...rects.map(({ y, h }) => y + h)) + gap) };
  }
  const bottoms = graph
    .linksOf(parent, { type: STRUCTURE_RELATION, direction: 'out' })
    // Where it is drawn, or where it will be as soon as it can be seen.
    .flatMap(({ target }) => placement.inFrame.get(target) ?? settings.places.get(target) ?? [])
    .map(({ y, h = boxSize.h }) => y + h + gap);
  return { x: FIRST.x, y: snapUp(Math.max(FIRST.y, ...bottoms)) };
}

/** Puts an element into another one, or takes it out of the structure, without the pointer. */
export function putStep(scene: Scene, id: Id, parent: Id | null): Step {
  const { settings, commands } = scene;
  const old = settings.places.get(id);
  // Without a size and expanded, nothing gets lost; then it takes the next free place.
  if (!old || (old.w === undefined && old.h === undefined && !old.collapsed)) {
    return { commands: [commands.move({ id, parent })] };
  }
  const at = nextInside(scene, parent);
  return inView(
    settings,
    (view) => [
      commands.move({ id, parent, position: { view, ...at } }),
      setNodes(view, { [id]: { ...old, ...at } }),
    ],
    { key: 'command.element.move' },
  );
}

// ------------------------------------------------------------ size, collapsed

/** A frame with another size, and what is inside of it where it was before. */
export function resizeStep(
  { settings }: Scene,
  places: ReadonlyMap<string, Place>,
): Step | undefined {
  if (places.size === 0) return undefined;
  return inView(
    settings,
    (view) => [setNodes(view, Object.fromEntries(places))],
    graphStep('resize', 1),
  );
}

export function collapseStep(
  { settings, structure, placement }: Scene,
  ids: readonly string[],
  collapsed: boolean,
): Step | undefined {
  const entries = ids.flatMap((id) => {
    const box = structure.boxes.get(id);
    const rect = placement.inFrame.get(id);
    if (!box || !rect || box.kind !== (collapsed ? 'frame' : 'collapsed')) return [];
    if (box.childCount === 0) return [];
    return [[id, fold({ ...(settings.places.get(id) ?? placeOf(box, rect)) }, collapsed)] as const];
  });
  if (entries.length === 0) return undefined;
  return inView(
    settings,
    (view) => [setNodes(view, Object.fromEntries(entries))],
    graphStep(collapsed ? 'collapse' : 'expand', entries.length),
  );
}

function fold({ x, y, w, h }: Place, collapsed: boolean): Place {
  return {
    x,
    y,
    ...(w !== undefined && { w }),
    ...(h !== undefined && { h }),
    ...(collapsed && { collapsed }),
  };
}

/** The new arrangement, for everything that has a place in it. */
export function arrangeStep(
  { settings }: Scene,
  places: ReadonlyMap<string, Place>,
): Step | undefined {
  if (places.size === 0) return undefined;
  return inView(
    settings,
    (view) => [setNodes(view, Object.fromEntries(places))],
    graphStep('arrange', places.size),
  );
}

// ---------------------------------------------------------- creating, linking

/**
 * A new element. `at` counts from the corner of its frame; without it, the
 * element takes the next free place. A collapsed box opens on the way.
 */
export function createStep(
  { settings, commands }: Scene,
  title: string,
  parent: Id | undefined,
  at: Point | undefined,
): Step {
  const place = parent === undefined ? undefined : settings.places.get(parent);
  const isShut = place?.collapsed === true;
  if (!at && !isShut)
    return { commands: [commands.create({ title, parent, position: undefined })] };
  return inView(
    settings,
    (view) => [
      ...(place && isShut && parent !== undefined
        ? [setNodes(view, { [parent]: fold(place, false) })]
        : []),
      commands.create({
        title,
        parent,
        position: at && { view, x: Math.round(at.x), y: Math.round(at.y) },
      }),
    ],
    { key: 'command.element.create' },
  );
}

export function linkStep(scene: Scene, option: LinkOption): Step {
  const { commands } = scene;
  const { source, target } = option;
  if (option.kind === 'interface') {
    const title = defaultNameTexts.interface;
    return { commands: [commands.connect({ from: source, to: target, title })] };
  }
  // An element has one parent, so putting it into another one moves it.
  if (option.relation === STRUCTURE_RELATION) {
    return putStep(scene, target, source);
  }
  const input = { type: option.relation, source, target };
  return { commands: [{ name: 'link.create', input }] };
}

export function renameStep(id: Id, title: string): Step {
  return { commands: [{ name: 'object.update', input: { id, patch: { title } } }] };
}

// ------------------------------------------------------------------- the view

type ViewList = 'layers' | 'relations' | 'disciplines';

/** Layers and filters. An empty list goes away: it means the same as none. */
export function listStep(
  { settings }: Pick<Scene, 'settings'>,
  lists: Readonly<Partial<Record<ViewList, readonly string[]>>>,
): Step {
  const props = Object.fromEntries(
    Object.entries(lists).map(([name, list]) => [name, list.length > 0 ? list : null]),
  );
  return inView(settings, (id) => [{ name: 'object.update', input: { id, patch: { props } } }], {
    key: 'command.object.update',
    params: { type: VIEW_TYPE },
  });
}

/**
 * Whatever keeps these objects from being seen in this view: collapsed boxes
 * around them, a layer that is off, a filter. undefined if nothing does.
 */
export function revealStep(
  { graph, settings, structure }: Scene,
  ids: readonly Id[],
  layers: readonly Layer[],
): Step | undefined {
  const places: Record<string, Place> = {};
  const wanted = new Set(settings.layers);
  const { ends } = structure.interfaces;
  let { disciplines, relations } = settings;
  for (const id of ids) {
    const type = graph.object(id)?.type;
    const layer = layers.find(({ types }) => types.includes(type ?? ''));
    if (layer) wanted.add(layer.id);
    const link = graph.link(id);
    // The nesting shows a "contains", whatever the filter says.
    if (link && link.type !== STRUCTURE_RELATION && relations?.has(link.type) === false) {
      relations = undefined;
    }
    if (relations && !relations.has(ends) && endsOf(graph, id, ends).length > 0)
      relations = undefined;
    for (const element of elementsOf(graph, id, ends)) {
      if (disciplines && structure.standIn(element) === undefined) disciplines = undefined;
      let box = structure.parents.get(element);
      for (; box !== undefined; box = structure.parents.get(box)) {
        const place = settings.places.get(box);
        if (place?.collapsed) places[box] = fold(place, false);
      }
    }
  }
  const lists = {
    ...(wanted.size > settings.layers.size && { layers: [...wanted] }),
    ...(disciplines !== settings.disciplines && { disciplines: [] }),
    ...(relations !== settings.relations && { relations: [] }),
  };
  const count = Object.keys(places).length;
  const isViewChanged = Object.keys(lists).length > 0;
  if (count === 0 && !isViewChanged) return undefined;
  const change = isViewChanged ? listStep({ settings }, lists) : undefined;
  if (count === 0) return change;
  return inView(
    settings,
    (view) => [setNodes(view, places), ...(change?.commands ?? [])],
    change?.label ?? graphStep('expand', count),
  );
}

const endsOf = (graph: GraphReader, id: Id, ends: string): readonly Id[] =>
  graph.linksOf(id, { type: ends, direction: 'out' }).map(({ target }) => target);

/** The elements that have to be there: the object itself, or the ends of an interface or a link. */
function elementsOf(graph: GraphReader, id: Id, relation: string): readonly Id[] {
  const object = graph.object(id);
  if (object?.type === ROOT_TYPE) return [id];
  const link = graph.link(id);
  const ends = link ? [link.source, link.target] : endsOf(graph, id, relation);
  return ends.filter((end) => graph.object(end)?.type === ROOT_TYPE);
}

/** A new view begins as a copy of the one on the screen. */
export function createViewStep(view: ModelObject | undefined): Step {
  const props: Readonly<Record<string, JsonValue | undefined>> = view ? propsOf(view) : {};
  const input = {
    type: VIEW_TYPE,
    title: defaultNameTexts.view,
    props: { ...props, kind: 'graph' },
  };
  return { commands: [{ name: 'object.create', input }] };
}

export function deleteViewStep(id: Id): Step {
  return { commands: [{ name: 'object.delete', input: { ids: [id] } }] };
}
