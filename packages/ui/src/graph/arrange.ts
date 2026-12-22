// The automatic arrangement (docs/design.md, section 9.11). ELK does the work,
// in a worker, so that the window stays usable; this file says what it gets and
// what becomes of its answer.

import { tokens } from '../tokens/values.ts';
import { boxSize, GRID, PADDING, snap, type Size } from './geometry.ts';
import { FIRST, placeBoxes, placeOf } from './placement.ts';
import type { SceneBox, Structure } from './structure.ts';
import type { Place } from './view-settings.ts';

/**
 * What is arranged, and the answer. It has the form that ELK reads and writes;
 * only "arranger.ts" knows the library.
 */
export interface ArrangedBox {
  id: string;
  width?: number;
  height?: number;
  /** From the corner of the box around it; only in the answer. */
  x?: number;
  y?: number;
  layoutOptions?: Record<string, string>;
  children?: ArrangedBox[];
  edges?: ArrangedLine[];
}
export interface ArrangedLine {
  id: string;
  sources: string[];
  targets: string[];
}

const CANVAS = 'canvas';
/** Room for a junction and its name. */
const JUNCTION: Size = { w: tokens['graph.edge.label-max-width'], h: 4 * GRID };

/**
 * For every box that has something inside. Each is arranged on its own, from
 * the inside to the outside: that is many times faster than all in one, and
 * keeps the boxes compact.
 */
const options: Record<string, string> = {
  'elk.algorithm': 'layered',
  'elk.edgeRouting': 'ORTHOGONAL',
  'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
  'elk.aspectRatio': '1.6',
  'elk.spacing.nodeNode': String(3 * PADDING),
  'elk.layered.spacing.nodeNodeBetweenLayers': String(tokens['graph.edge.label-max-width']),
  'elk.layered.spacing.edgeNodeBetweenLayers': String(PADDING),
};
const frameOptions = ({ w, h }: Partial<Size>, depth: number): Record<string, string> => ({
  ...options,
  // One level to the right, the next one down. All in one direction, a big
  // project becomes a strip twelve times wider than high.
  'elk.direction': depth % 2 === 0 ? 'RIGHT' : 'DOWN',
  'elk.padding': `[top=${String(FIRST.y)},left=${String(FIRST.x)},bottom=${String(PADDING)},right=${String(PADDING)}]`,
  ...((w !== undefined || h !== undefined) && {
    'elk.nodeSize.constraints': 'MINIMUM_SIZE',
    'elk.nodeSize.minimum': `(${String(w ?? 0)},${String(h ?? 0)})`,
  }),
});

const isArranged = ({ kind }: SceneBox): boolean =>
  kind === 'box' || kind === 'frame' || kind === 'collapsed' || kind === 'junction';

/** What can be seen, for ELK: boxes inside of boxes, and which of them are connected. */
export function graphForElk(
  { boxes, lines }: Structure,
  places: ReadonlyMap<string, Place>,
): ArrangedBox {
  const nodes = new Map<string, ArrangedBox>();
  /** The box itself and all around it, from the inside to the outside. */
  const chainOf = (id: string): readonly string[] => {
    const chain: string[] = [];
    for (let at: string | undefined = id; at !== undefined; at = boxes.get(at)?.parent) {
      chain.push(at);
    }
    return chain;
  };
  const canvas: ArrangedBox = { id: CANVAS, layoutOptions: options, children: [], edges: [] };
  for (const box of boxes.values()) {
    if (!isArranged(box)) continue;
    const node: ArrangedBox =
      box.kind === 'frame'
        ? {
            id: box.id,
            layoutOptions: frameOptions(places.get(box.id) ?? {}, chainOf(box.id).length - 1),
            children: [],
            edges: [],
          }
        : { id: box.id, ...sizeForElk(box) };
    nodes.set(box.id, node);
    ((box.parent === undefined ? canvas : nodes.get(box.parent))?.children ?? []).push(node);
  }

  const known = new Set<string>();
  const turnedLast = new Map<string, boolean>();
  for (const { from, to } of lines) {
    const [chain, other] = [chainOf(from), chainOf(to)];
    // The two boxes side by side that the line leads from and to.
    const home = chain.find((id) => other.includes(id));
    const source = chain[home === undefined ? -1 : chain.indexOf(home) - 1];
    const target = other[home === undefined ? -1 : other.indexOf(home) - 1];
    // Lines between two boxes on the canvas would only pull these around.
    if (home === undefined || source === undefined || target === undefined) continue;
    const pair = source < target ? `${source} ${target}` : `${target} ${source}`;
    if (!nodes.has(source) || !nodes.has(target) || known.has(pair)) continue;
    known.add(pair);
    // A junction belongs between its ends: every other line leads out of it.
    const isTurned = boxes.get(source)?.kind === 'junction' && turnedLast.get(source) !== true;
    turnedLast.set(source, isTurned);
    const [first, second] = isTurned ? [target, source] : [source, target];
    const edge: ArrangedLine = { id: `line ${pair}`, sources: [first], targets: [second] };
    nodes.get(home)?.edges?.push(edge);
  }
  return canvas;
}

const sizeForElk = ({ kind }: SceneBox) => {
  const { w, h } = kind === 'junction' ? JUNCTION : boxSize;
  return { width: w, height: h };
};

/**
 * The places that the answer gives to everything in the view. The device stays
 * where it is; what lies around it lines up anew.
 */
export function placesFromElk(
  answer: ArrangedBox,
  structure: Structure,
  before: ReadonlyMap<string, Place>,
): ReadonlyMap<string, Place> {
  const places = new Map<string, Place>();
  const read = (node: ArrangedBox) => {
    for (const child of node.children ?? []) {
      const box = structure.boxes.get(child.id);
      if (!box) continue;
      const { w, h, collapsed } = before.get(box.id) ?? {};
      const kept = {
        ...(w !== undefined && { w }),
        ...(h !== undefined && { h }),
        ...(collapsed && { collapsed }),
      };
      const at = { x: snap(child.x ?? 0), y: snap(child.y ?? 0) };
      if (box.kind === 'junction') {
        places.set(box.id, { x: at.x + 2 * GRID, y: at.y + JUNCTION.h / 2 });
      } else if (box.parent !== undefined) {
        places.set(box.id, { ...kept, ...at });
      } else if (box.isRoot) {
        const { x = 0, y = 0 } = before.get(box.id) ?? {};
        places.set(box.id, { ...kept, x, y });
      }
      read(child);
    }
  };
  read(answer);

  // Everything else takes the place that it gets without a stored one.
  const { inFrame } = placeBoxes(structure, places);
  for (const box of structure.boxes.values()) {
    const rect = inFrame.get(box.id);
    if (!rect || places.has(box.id) || box.kind === 'open-end' || box.kind === 'draft') continue;
    places.set(box.id, placeOf(box, rect));
  }
  return places;
}
