// From what the editor shows to what React Flow draws. An entry that says the
// same as before stays the same object; React Flow then leaves it alone (AP10,
// rule 1 from trial 1).

import { keyOf, titleOf } from '@platform/core/model';
import { graphTexts, relationTexts } from '@platform/texts';
import type { Edge, Node } from '@xyflow/react';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EditorState } from './editor.ts';
import type { Rect } from './geometry.ts';
import type { MergedLine, SceneBox, SceneLine, SingleLine, Structure } from './structure.ts';

export type FlowNode = Node<{ readonly box: SceneBox }, SceneBox['kind']>;
export type SingleEdge = Edge<{ readonly line: SingleLine }, 'single'>;
export type MergedEdge = Edge<{ readonly line: MergedLine }, 'merged'>;
export type FlowEdge = SingleEdge | MergedEdge;

export interface Flow {
  readonly nodes: FlowNode[];
  readonly edges: FlowEdge[];
}

/** What lies above what. A line never runs below the surface of a frame; a name is being typed. */
const stack = ['frame', 'line', 'label', 'box', 'name'] as const;
export const levelOf = (what: (typeof stack)[number]): number => stack.indexOf(what);

export interface FlowStore extends StoreApi<Flow> {
  readonly dispose: () => void;
}

export function createFlow(editor: StoreApi<EditorState>): FlowStore {
  const nodes = createNodeCache();
  const edges = createEdgeCache();
  const read = (state: EditorState): Flow => ({ nodes: nodes(state), edges: edges(state) });
  const store = createStore<Flow>(() => read(editor.getState()));
  const stop = editor.subscribe((state) => {
    const before = store.getState();
    const now = read(state);
    if (now.nodes !== before.nodes || now.edges !== before.edges) store.setState(now);
  });
  return { ...store, dispose: stop };
}

type NodeInputs = readonly [SceneBox, Rect, boolean, boolean];

function createNodeCache(): (state: EditorState) => FlowNode[] {
  let known = new Map<string, { readonly inputs: NodeInputs; readonly node: FlowNode }>();
  let list: FlowNode[] = [];
  return ({ structure, placement, selection, arrangement }) => {
    const isLocked = arrangement?.kind === 'shown';
    const next: typeof known = new Map();
    for (const box of structure.boxes.values()) {
      const rect = placement.inFrame.get(box.id);
      if (!rect) continue;
      const isSelected = box.object !== undefined && selection.has(box.object.id);
      const inputs: NodeInputs = [box, rect, isSelected, isLocked];
      const before = known.get(box.id);
      const isSame = before?.inputs.every((one, index) => one === inputs[index]) === true;
      next.set(box.id, isSame ? before : { inputs, node: nodeOf(inputs, before?.node) });
    }
    known = next;
    list = keepList(
      list,
      [...next.values()].map(({ node }) => node),
    );
    return list;
  };
}

function nodeOf([box, rect, isSelected, isLocked]: NodeInputs, before?: FlowNode): FlowNode {
  const isFrame = box.kind === 'frame';
  const isObject = box.kind !== 'open-end' && box.kind !== 'draft';
  return {
    id: box.id,
    type: box.kind,
    data: before?.data.box === box ? before.data : { box },
    position: { x: rect.x, y: rect.y },
    width: rect.w,
    height: rect.h,
    // Known from the start, so nothing has to be measured before it can be seen.
    measured: { width: rect.w, height: rect.h },
    ...(box.parent !== undefined && { parentId: box.parent }),
    selected: isSelected,
    selectable: isObject,
    // Otherwise the canvas decides: while the space bar is down, it is pulled itself.
    ...((!isObject || isLocked) && { draggable: false }),
    focusable: isObject,
    zIndex: levelOf(isFrame ? 'frame' : 'box'),
    ...(isFrame && {
      dragHandle: '.g-sub__head',
      // The free canvas inside of a frame is canvas; only its header is not.
      style: { pointerEvents: 'none' },
    }),
    ariaLabel: nameOf(box),
    domAttributes: { 'aria-roledescription': undefined, 'aria-current': isSelected },
  };
}

/** "EL-003 ESP32 module" */
export function nameOf({ object }: SceneBox): string {
  return object ? [keyOf(object), titleOf(object)].filter((part) => part).join(' ') : '';
}

/** Not where it runs: each line asks for that itself (line-views.tsx). */
type EdgeInputs = readonly [SceneLine, boolean, SceneBox | undefined, SceneBox | undefined];

/**
 * Merged lines lie below all others: their light core would cover whatever runs
 * on the same way, and that line would end in the middle of nowhere.
 */
function inOrder(lines: Structure['lines']): Structure['lines'] {
  const isMerged = ({ kind }: SceneLine) => kind === 'merged';
  return [...lines.filter(isMerged), ...lines.filter((line) => !isMerged(line))];
}

function createEdgeCache(): (state: EditorState) => FlowEdge[] {
  let known = new Map<string, { readonly inputs: EdgeInputs; readonly edge: FlowEdge }>();
  let list: FlowEdge[] = [];
  return ({ structure, routes, selection, openLine }) => {
    const next: typeof known = new Map();
    for (const line of inOrder(structure.lines)) {
      if (!routes.has(line.id)) continue;
      const isSelected =
        line.kind === 'merged'
          ? openLine === line.id || line.links.some(({ stands }) => selection.has(stands))
          : selection.has(line.stands);
      const ends = [structure.boxes.get(line.from), structure.boxes.get(line.to)] as const;
      const inputs: EdgeInputs = [line, isSelected, ...ends];
      const before = known.get(line.id);
      const isSame = before?.inputs.every((one, index) => one === inputs[index]) === true;
      next.set(line.id, isSame ? before : { inputs, edge: edgeOf(inputs, structure) });
    }
    known = next;
    list = keepList(
      list,
      [...next.values()].map(({ edge }) => edge),
    );
    return list;
  };
}

function edgeOf([line, isSelected]: EdgeInputs, structure: Structure): FlowEdge {
  const shared = {
    id: line.id,
    source: line.from,
    target: line.to,
    selected: isSelected,
    // The editor selects lines itself: a line stands for an interface or a link.
    selectable: false,
    focusable: false,
    zIndex: levelOf('line'),
    ariaRole: 'group',
    ariaLabel: lineName(line, structure),
    domAttributes: {
      tabIndex: -1,
      'aria-roledescription': undefined,
      'aria-current': isSelected,
    },
  } as const;
  return line.kind === 'merged'
    ? { ...shared, type: 'merged', data: { line } }
    : { ...shared, type: 'single', data: { line } };
}

export function titleIn({ boxes }: Structure, id: string): string {
  const object = boxes.get(id)?.object;
  return object ? (titleOf(object) ?? keyOf(object) ?? '') : '';
}

/** How a relation reads on a line: "runs on". */
export function readingOf(relation: string): string {
  const texts: Readonly<Record<string, { readonly forward: string }>> = relationTexts;
  const reading =
    (Object.hasOwn(texts, relation) ? texts[relation]?.forward : undefined) ?? relation;
  return reading.charAt(0).toLowerCase() + reading.slice(1);
}

/** What stands on a line, or would if it was selected. A leg of a junction has nothing to say. */
export const textOn = ({ relation, label }: SingleLine): string | undefined =>
  relation === undefined ? label : readingOf(relation);

export function lineName(line: SceneLine, structure: Structure): string {
  const [from, to] = [titleIn(structure, line.from), titleIn(structure, line.to)];
  if (line.kind === 'merged') return graphTexts.linksBetween(line.links.length, from, to);
  const what = line.relation === undefined ? line.label : readingOf(line.relation);
  const ends = graphTexts.ends(from, to);
  return what === undefined ? ends : `${what}: ${ends}`;
}

/** The old list if every entry is still the same. */
function keepList<Entry>(before: Entry[], now: Entry[]): Entry[] {
  const isSame = before.length === now.length && now.every((entry, at) => entry === before[at]);
  return isSame ? before : now;
}
