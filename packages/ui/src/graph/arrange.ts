// The automatic arrangement (docs/design.md, section 9.11). ELK does the work,
// in a worker, so that the window stays usable; this file says what it gets and
// what becomes of its answer.

import type { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk-api.js';
import { tokens } from '../tokens/values.ts';
import { boxSize, GRID, PADDING, snap, type Size } from './geometry.ts';
import { FIRST, placeBoxes, placeOf } from './placement.ts';
import type { SceneBox, Structure } from './structure.ts';
import type { Place } from './view-settings.ts';

const CANVAS = 'canvas';
/** Room for a junction and its name. */
const JUNCTION: Size = { w: tokens['graph.edge.label-max-width'], h: 4 * GRID };

/** ELK reads them from every box that has something inside, not only from the outermost one. */
const spacing: Readonly<Record<string, string>> = {
  'elk.spacing.nodeNode': String(3 * PADDING),
  'elk.layered.spacing.nodeNodeBetweenLayers': String(tokens['graph.edge.label-max-width']),
  'elk.layered.spacing.edgeNodeBetweenLayers': String(PADDING),
};
const options: Readonly<Record<string, string>> = {
  ...spacing,
  'elk.algorithm': 'layered',
  'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
  'elk.direction': 'RIGHT',
  'elk.edgeRouting': 'ORTHOGONAL',
  'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
  'elk.aspectRatio': '1.6',
};
const frameOptions = ({ w, h }: Partial<Size>): Readonly<Record<string, string>> => ({
  ...spacing,
  'elk.padding': `[top=${String(FIRST.y)},left=${String(FIRST.x)},bottom=${String(PADDING)},right=${String(PADDING)}]`,
  ...((w !== undefined || h !== undefined) && {
    'elk.nodeSize.constraints': 'MINIMUM_SIZE',
    'elk.nodeSize.minimum': `(${String(w ?? 0)},${String(h ?? 0)})`,
  }),
});

const isArranged = ({ kind }: SceneBox): boolean =>
  kind === 'box' || kind === 'frame' || kind === 'collapsed' || kind === 'junction';

/** What can be seen, for ELK: boxes inside of boxes, and the lines within each device. */
export function graphForElk(
  { boxes, lines }: Structure,
  places: ReadonlyMap<string, Place>,
): ElkNode {
  const nodes = new Map<string, ElkNode>();
  const canvas: ElkNode = { id: CANVAS, layoutOptions: options, children: [], edges: [] };
  for (const box of boxes.values()) {
    if (!isArranged(box)) continue;
    const node: ElkNode =
      box.kind === 'frame'
        ? {
            id: box.id,
            layoutOptions: frameOptions(places.get(box.id) ?? {}),
            children: [],
            edges: [],
          }
        : { id: box.id, ...sizeForElk(box) };
    nodes.set(box.id, node);
    ((box.parent === undefined ? canvas : nodes.get(box.parent))?.children ?? []).push(node);
  }

  const around = (id: string): readonly string[] => {
    const frames: string[] = [];
    let parent = boxes.get(id)?.parent;
    for (; parent !== undefined; parent = boxes.get(parent)?.parent) frames.push(parent);
    return frames;
  };
  const known = new Set<string>();
  for (const { from, to } of lines) {
    const pair = `${from} ${to}`;
    if (!nodes.has(from) || !nodes.has(to) || known.has(pair)) continue;
    known.add(pair);
    const frames = new Set(around(to));
    // Lines between two boxes on the canvas would only pull these around.
    const home = around(from).find((frame) => frames.has(frame));
    const edge: ElkExtendedEdge = { id: `line ${pair}`, sources: [from], targets: [to] };
    if (home !== undefined) nodes.get(home)?.edges?.push(edge);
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
  answer: ElkNode,
  structure: Structure,
  before: ReadonlyMap<string, Place>,
): ReadonlyMap<string, Place> {
  const places = new Map<string, Place>();
  const read = (node: ElkNode) => {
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
