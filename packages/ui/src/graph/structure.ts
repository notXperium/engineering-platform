// What a graph view shows of the model: which boxes, one inside of another, and
// which lines between them. No positions and no React in here.
//
// A line never ends at a box that cannot be seen (01-datenschema.md, 7.6): an
// end inside of a collapsed box moves up to a box that is there.

import {
  boxOf,
  propsOf,
  ROOT_TYPE,
  schemaIndex,
  STRUCTURE_RELATION,
  titleOf,
  type GraphReader,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { reuse } from './reuse.ts';
import type { GraphViewSettings } from './view-settings.ts';

/**
 * How the model stores an interface. The module that owns interfaces says it;
 * nothing in here knows its names.
 */
export interface Interfaces {
  /** The type of the objects. */
  readonly type: string;
  /** The relation from an interface to the element at one of its ends. */
  readonly ends: string;
}

/** From this number of ends on, an interface is a point with one line for each end. */
const JUNCTION_ENDS = 3;

export type BoxKind =
  /** An element without anything inside. */
  | 'box'
  /** An element that shows what is inside of it. */
  | 'frame'
  | 'collapsed'
  /** An object of a layer, outside of the device. */
  | 'layer'
  /** An interface with three ends or more. */
  | 'junction'
  /** Where an interface with a single end stops. */
  | 'open-end'
  /** An element that has no title yet and is not part of the model. */
  | 'draft';

export interface SceneBox {
  readonly id: string;
  readonly kind: BoxKind;
  /** Only a draft has none. */
  readonly object: ModelObject | undefined;
  /** The frame around it. undefined: it lies on the canvas. */
  readonly parent: Id | undefined;
  /** Child elements in the model, one level down. */
  readonly childCount: number;
  /** The outermost box. */
  readonly isRoot: boolean;
  readonly isUnplaced: boolean;
  /** For an object of a layer: where that layer lies. */
  readonly side: 'left' | 'right' | undefined;
  /** For an open end: the box from which its line comes. */
  readonly at: Id | undefined;
}

export type InterfaceStyle = 'data' | 'electrical' | 'power' | 'mechanical';

interface LineEnds {
  readonly id: string;
  /** Boxes, both of them on the screen. */
  readonly from: string;
  readonly to: string;
}

/** One link of the model, or one interface. */
export interface SingleLine extends LineEnds {
  readonly kind: 'interface' | 'relation';
  /** What is selected with it: an interface is an object, everything else a link. */
  readonly stands: Id;
  /** For an interface; undefined for any other relation. */
  readonly style: InterfaceStyle | undefined;
  /** For any other relation. */
  readonly relation: string | undefined;
  readonly hasArrow: boolean;
  /** What stands on an interface. */
  readonly label: string | undefined;
}

/** All links between two boxes that lead into something collapsed. */
export interface MergedLine extends LineEnds {
  readonly kind: 'merged';
  readonly links: readonly HiddenLink[];
  /** The boxes to expand to see these links, on each side. */
  readonly collapsed: readonly Id[];
}

export interface HiddenLink {
  /** An interface or a link. */
  readonly stands: Id;
  readonly relation: string;
  readonly from: Id;
  readonly to: Id;
}

export type SceneLine = SingleLine | MergedLine;

/** All objects and links that can be seen: as a box, as a line, or behind a line for several. */
export function shownIn({ boxes, lines }: Pick<Structure, 'boxes' | 'lines'>): ReadonlySet<Id> {
  return new Set([
    ...[...boxes.values()].flatMap(({ object }) => object?.id ?? []),
    ...lines.flatMap(standsFor),
  ]);
}

/** What a line stands for: one interface or link, or all those behind it. */
export const standsFor = (line: SceneLine): readonly Id[] =>
  line.kind === 'merged' ? line.links.map(({ stands }) => stands) : [line.stands];

export interface Layer {
  /** As the view stores it: "functions". */
  readonly id: string;
  readonly types: readonly string[];
  readonly relations: readonly string[];
  readonly side: 'left' | 'right';
}

export interface StructureInput {
  readonly graph: GraphReader;
  readonly settings: GraphViewSettings;
  readonly interfaces: Interfaces;
  /** Only those of visible modules, whether they are on or not. */
  readonly layers: readonly Layer[];
  /** A new element that is being named. The box around it is open meanwhile. */
  readonly draft?: { readonly parent: Id | undefined } | undefined;
}

export interface Structure {
  /** By id. A frame comes before everything inside of it. */
  readonly boxes: ReadonlyMap<string, SceneBox>;
  readonly lines: readonly SceneLine[];
  readonly interfaces: Interfaces;
  readonly root: Id | undefined;
  /** For every element its parent, also for those that cannot be seen. */
  readonly parents: ReadonlyMap<Id, Id>;
  /** The box that stands for this object right now: its own, or the collapsed one around it. */
  readonly standIn: (id: Id) => string | undefined;
}

export const DRAFT = 'draft';
export const openEndId = (id: Id): string => `open:${id}`;

const emptyMap: ReadonlyMap<string, SceneBox> = new Map();

/**
 * `before` is the last result. Whatever has not changed since then is handed
 * on as the same object, so that nothing is drawn again without need.
 */
export function readStructure(input: StructureInput, before?: Structure): Structure {
  const { graph, settings, draft } = input;
  const { parents, children } = readTree(graph);
  const isShown = filterElements(graph, settings, parents);
  const boxes = new Map<string, SceneBox>();
  const known = before?.boxes ?? emptyMap;
  const add = (box: SceneBox) => boxes.set(box.id, reuse(known.get(box.id), box));

  const scope = settings.scope === undefined ? undefined : graph.object(settings.scope);
  const root = scope?.type === ROOT_TYPE ? scope.id : graph.project.root;
  const top =
    scope?.type === ROOT_TYPE
      ? [scope.id]
      : [root, ...graph.objects(ROOT_TYPE).flatMap(({ id }) => (parents.has(id) ? [] : id))];

  const addDraft = (parent: Id | undefined) =>
    add({ ...blank, id: DRAFT, kind: 'draft', object: undefined, parent });
  const addElement = (id: Id, parent: Id | undefined) => {
    const object = graph.object(id);
    if (!object || boxes.has(id) || !isShown(id)) return;
    const inside = children.get(id) ?? [];
    const isRoot = id === root;
    const hasDraft = draft !== undefined && draft.parent === id;
    const canOpen = inside.length > 0 || isRoot || hasDraft;
    const isCollapsed = !hasDraft && inside.length > 0 && settings.places.get(id)?.collapsed;
    add({
      ...blank,
      id,
      kind: !canOpen ? 'box' : isCollapsed ? 'collapsed' : 'frame',
      object,
      parent,
      childCount: inside.length,
      isRoot,
      isUnplaced: parent === undefined && !isRoot,
    });
    if (!canOpen || isCollapsed) return;
    for (const child of inside) addElement(child, id);
    if (hasDraft) addDraft(id);
  };
  for (const id of top) addElement(id, undefined);
  if (draft && draft.parent === undefined) addDraft(undefined);

  const standInOfElement = (id: Id): string | undefined => {
    if (!isShown(id)) return undefined;
    let box: Id | undefined = id;
    while (box !== undefined && !boxes.has(box)) box = parents.get(box);
    return box;
  };

  const layers = input.layers.filter(({ id }) => settings.layers.has(id));
  for (const { types, side } of layers) {
    for (const object of types.flatMap((type) => graph.objects(type))) {
      add({ ...blank, id: object.id, kind: 'layer', object, parent: undefined, side });
    }
  }

  const context: Context = { ...input, layers, boxes, parents, standInOfElement, add };
  const lines = new LineCollector(context, before);
  addInterfaces(context, lines);
  addRelations(context, lines);

  return {
    boxes: isSameMap(known, boxes) ? known : boxes,
    lines: lines.result(),
    interfaces: input.interfaces,
    root: boxes.has(root) ? root : undefined,
    parents,
    standIn: (id) => (boxes.has(id) ? id : standInOfElement(id)),
  };
}

const blank = {
  childCount: 0,
  isRoot: false,
  isUnplaced: false,
  side: undefined,
  at: undefined,
} as const;

interface Context extends StructureInput {
  readonly layers: readonly Layer[];
  readonly boxes: ReadonlyMap<string, SceneBox>;
  readonly parents: ReadonlyMap<Id, Id>;
  readonly standInOfElement: (id: Id) => string | undefined;
  readonly add: (box: SceneBox) => void;
}

// ------------------------------------------------------------- what is inside

function readTree(graph: GraphReader) {
  const parents = new Map<Id, Id>();
  const children = new Map<Id, Id[]>();
  for (const { source, target } of graph.links(STRUCTURE_RELATION)) {
    parents.set(target, source);
    const others = children.get(source);
    if (others) others.push(target);
    else children.set(source, [target]);
  }
  // The older one first, whenever it came into this box.
  for (const list of children.values()) list.sort();
  return { parents, children };
}

/** Elements of the chosen disciplines, and every box that holds one of them. */
function filterElements(
  graph: GraphReader,
  { disciplines, scope }: GraphViewSettings,
  parents: ReadonlyMap<Id, Id>,
): (id: Id) => boolean {
  if (!disciplines) return () => true;
  const shown = new Set<Id>([scope ?? graph.project.root]);
  for (const element of graph.objects(ROOT_TYPE)) {
    const own = propsOf(element)['disciplines'];
    const matches =
      Array.isArray(own) &&
      (own as readonly JsonValue[]).some((one) => typeof one === 'string' && disciplines.has(one));
    if (!matches) continue;
    for (let id: Id | undefined = element.id; id !== undefined; id = parents.get(id)) {
      if (shown.has(id) && id !== element.id) break;
      shown.add(id);
    }
  }
  return (id) => shown.has(id);
}

// ---------------------------------------------------------------------- lines

class LineCollector {
  readonly #lines = new Map<string, SceneLine>();
  readonly #merged = new Map<string, { from: Id; to: Id; links: HiddenLink[]; open: Set<Id> }>();
  readonly #context: Context;
  readonly #before: ReadonlyMap<string, SceneLine>;
  readonly #linesBefore: readonly SceneLine[];

  constructor(context: Context, before: Structure | undefined) {
    this.#context = context;
    this.#linesBefore = before?.lines ?? [];
    this.#before = new Map(this.#linesBefore.map((line) => [line.id, line]));
  }

  add(line: SingleLine): void {
    this.#lines.set(line.id, line);
  }

  /** A link between two elements of which at least one cannot be seen. */
  merge(link: HiddenLink, from: Id, to: Id): void {
    const { parents } = this.#context;
    const sides = liftToSiblings(parents, from, to);
    const [first, second] = sides[0] < sides[1] ? sides : [sides[1], sides[0]];
    const id = `merged:${first}:${second}`;
    const entry = this.#merged.get(id) ?? { from: first, to: second, links: [], open: new Set() };
    this.#merged.set(id, entry);
    entry.links.push(link);
    if (from !== link.from) entry.open.add(from);
    if (to !== link.to) entry.open.add(to);
  }

  result(): readonly SceneLine[] {
    for (const [id, { from, to, links, open }] of this.#merged) {
      this.#lines.set(id, { id, kind: 'merged', from, to, links, collapsed: [...open] });
    }
    const lines = [...this.#lines.values()].map((line) => reuse(this.#before.get(line.id), line));
    const isSame =
      lines.length === this.#linesBefore.length &&
      lines.every((line, index) => line === this.#linesBefore[index]);
    return isSame ? this.#linesBefore : lines;
  }
}

/**
 * The two boxes next to each other that hold these elements: directly below the
 * innermost box around both. If one lies inside the other, it stays as it is.
 */
export function liftToSiblings(parents: ReadonlyMap<Id, Id>, a: Id, b: Id): readonly [Id, Id] {
  const [aroundA, aroundB] = [chainTo(parents, a), chainTo(parents, b)];
  let depth = 0;
  while (aroundA[depth] !== undefined && aroundA[depth] === aroundB[depth]) depth++;
  const [boxA, boxB] = [aroundA[depth], aroundB[depth]];
  return boxA === undefined || boxB === undefined ? [a, b] : [boxA, boxB];
}

/** From the outermost box down to the element itself. */
function chainTo(parents: ReadonlyMap<Id, Id>, element: Id): readonly Id[] {
  const chain: Id[] = [];
  for (let id: Id | undefined = element; id !== undefined; id = parents.get(id)) chain.push(id);
  return chain.reverse();
}

function addInterfaces(context: Context, lines: LineCollector): void {
  const { graph, settings, interfaces, boxes, standInOfElement, add } = context;
  if (settings.relations && !settings.relations.has(interfaces.ends)) return;
  for (const object of graph.objects(interfaces.type)) {
    const ends = graph.linksOf(object.id, { type: interfaces.ends, direction: 'out' });
    const [first, second] = ends;
    if (!first) continue;
    const line = {
      kind: 'interface',
      stands: object.id,
      style: styleOf(object),
      relation: undefined,
      hasArrow: false,
      label: undefined,
    } as const;

    if (!second) {
      const at = boxes.get(first.target);
      if (!at) continue;
      const id = openEndId(object.id);
      add({ ...blank, id, kind: 'open-end', object, parent: at.parent, at: at.id });
      lines.add({ ...line, id: object.id, from: at.id, to: id, label: labelOf(object) });
      continue;
    }
    if (ends.length < JUNCTION_ENDS) {
      const [from, to] = [standInOfElement(first.target), standInOfElement(second.target)];
      if (from === undefined || to === undefined || from === to) continue;
      if (from === first.target && to === second.target) {
        lines.add({ ...line, id: object.id, from, to, label: labelOf(object) });
      } else {
        const hidden = { from: first.target, to: second.target };
        lines.merge({ stands: object.id, relation: interfaces.ends, ...hidden }, from, to);
      }
      continue;
    }

    // The point belongs to the innermost box that holds all ends.
    const parent = boxOf(graph, object.id);
    const isOpen =
      parent === undefined ? settings.scope === undefined : boxes.get(parent)?.kind === 'frame';
    const seen = new Map<string, Id>();
    for (const { id, target } of ends) {
      const box = standInOfElement(target);
      if (box !== undefined && !seen.has(box)) seen.set(box, id);
    }
    if (!isOpen || seen.size < 2) continue;
    add({ ...blank, id: object.id, kind: 'junction', object, parent });
    for (const [to, link] of seen) {
      lines.add({ ...line, id: `${object.id}:${link}`, from: object.id, to });
    }
  }
}

/** Every link but the structure and the ends of interfaces. */
function addRelations(context: Context, lines: LineCollector): void {
  const { graph, settings, interfaces, layers, boxes, standInOfElement } = context;
  const relations = schemaIndex(graph.schema).relations;
  /** A layer says which links to its objects are drawn; one of two layers is enough. */
  const drawnAt = new Map(
    layers.flatMap(({ types, relations: drawn }) => types.map((type) => [type, drawn] as const)),
  );
  const isDrawn = (relation: string, ...ends: readonly (ModelObject | undefined)[]) => {
    const lists = ends
      .map((end) => drawnAt.get(end?.type ?? ''))
      .filter((drawn) => drawn !== undefined);
    return lists.length === 0 || lists.some((drawn) => drawn.includes(relation));
  };

  for (const { id, type, source, target } of graph.links()) {
    if (type === STRUCTURE_RELATION || type === interfaces.ends) continue;
    if (settings.relations && !settings.relations.has(type)) continue;
    const [start, goal] = [graph.object(source), graph.object(target)];
    if (!isDrawn(type, start, goal)) continue;
    const areElements = start?.type === ROOT_TYPE && goal?.type === ROOT_TYPE;
    const from = boxes.has(source) ? source : standInOfElement(source);
    const to = boxes.has(target) ? target : standInOfElement(target);
    if (from === undefined || to === undefined || from === to) continue;
    if (areElements && (from !== source || to !== target)) {
      lines.merge({ stands: id, relation: type, from: source, to: target }, from, to);
      continue;
    }
    lines.add({
      kind: 'relation',
      id,
      from,
      to,
      stands: id,
      style: undefined,
      relation: type,
      hasArrow: relations.get(type)?.symmetric !== true,
      label: undefined,
    });
  }
}

const styles: readonly InterfaceStyle[] = ['data', 'electrical', 'power', 'mechanical'];

/** Without a kind, or with one that nobody knows, it looks like data. */
function styleOf(object: ModelObject): InterfaceStyle {
  const kind = propsOf(object)['kind'];
  return styles.find((style) => style === kind) ?? 'data';
}

function labelOf(object: ModelObject): string | undefined {
  const spec = propsOf(object)['spec'];
  return typeof spec === 'string' && spec !== '' ? spec : titleOf(object);
}

function isSameMap<Value>(a: ReadonlyMap<string, Value>, b: ReadonlyMap<string, Value>): boolean {
  if (a.size !== b.size) return false;
  const others = b.entries();
  for (const [key, value] of a) {
    const next = others.next().value;
    if (!next || next[0] !== key || next[1] !== value) return false;
  }
  return true;
}
