import {
  createGraph,
  FORMAT_VERSION,
  formatKey,
  type Graph,
  type Id,
  type JsonObject,
  type Link,
  type ModelObject,
  type Project,
} from '@platform/core/model';
import { referenceSchema } from './comparison-schema.ts';
import { fixedId } from './fixed-ports.ts';

export interface GraphProjectSize {
  readonly elements: number;
  /** Collapses boxes until about as many can be seen. Default: everything is expanded. */
  readonly visible?: number;
}

/** So many are inside of each box, as long as there are enough. */
const INSIDE = 10;
/** How many connections there are for each element (docs/spikes/01-graph-editor.md, 4). */
const CONNECTIONS = 1.5;

/**
 * A project to measure the system graph with, always the same. Unlike
 * `createLargeProject`, whose links lead from anywhere to anywhere, its elements
 * are connected as in a device: 55 of 100 connections stay inside of a box, 25
 * lead to the box next to it, 20 go across. Two of three are interfaces, and
 * some of these have more than two ends.
 */
export function createGraphProject({ elements: count, visible }: GraphProjectSize): Graph {
  const below = createSeries();
  let last = 0;
  const nextId = () => fixedId(++last);
  const objects: ModelObject[] = [];
  const links: Link[] = [];
  const link = (type: string, source: Id, target: Id) => {
    links.push({ id: nextId(), type, source, target });
  };

  const elements = Array.from({ length: count }, (_, index): ModelObject => {
    const isBox = index * INSIDE + 1 < count;
    return {
      id: nextId(),
      type: 'element',
      key: formatKey('EL', index + 1),
      title: `${isBox ? 'Assembly' : 'Component'} ${String(index + 1)}`,
      props: {
        disciplines: ['electronics'],
        label: isBox ? 'Assembly' : 'Component',
        ...(index % 7 === 3 && { quantity: 2 }),
      },
    };
  });
  objects.push(...elements);
  const idAt = (index: number): Id => elements[index]?.id ?? fixedId(1);
  const boxOf = (index: number) => Math.floor((index - 1) / INSIDE);
  for (let index = 1; index < count; index++) link('contains', idAt(boxOf(index)), idAt(index));

  /** Another element inside of the box with this number. */
  const oneInside = (box: number, except: number): number | undefined => {
    const first = box * INSIDE + 1;
    const size = Math.min(INSIDE, count - first);
    if (size < 1) return undefined;
    const found = first + below(size);
    return found === except ? undefined : found;
  };
  const other = (from: number): number | undefined => {
    const chance = below(100);
    if (chance < 55) return oneInside(boxOf(from), from);
    if (chance < 80) return oneInside(boxOf(from) + 1, from);
    return 1 + below(count - 1);
  };
  let interfaces = 0;
  for (let made = 0; made < count * CONNECTIONS;) {
    const from = 1 + below(count - 1);
    const to = other(from);
    if (to === undefined || to === from) continue;
    made++;
    if (made % 3 === 0) {
      // Only from the smaller to the larger number, so nothing runs in a circle.
      link('depends-on', idAt(Math.min(from, to)), idAt(Math.max(from, to)));
      continue;
    }
    const id = nextId();
    const kind = ['data', 'electrical', 'power', 'mechanical'][made % 4] ?? 'data';
    interfaces++;
    objects.push({
      id,
      type: 'interface',
      key: formatKey('IF', interfaces),
      title: `Connection ${String(interfaces)}`,
      props: { kind, ...(made % 2 === 0 && { spec: `Type ${String(made)}` }) },
    });
    const ends = new Set([from, to]);
    if (made % 20 === 1) {
      const third = oneInside(boxOf(from), from);
      if (third !== undefined) ends.add(third);
    }
    for (const end of ends) link('connects', id, idAt(end));
  }

  objects.push({
    id: nextId(),
    type: 'view',
    title: 'System graph',
    props: { kind: 'graph', nodes: collapsedUntil(visible ?? count, count, idAt) },
  });
  const project: Project = {
    formatVersion: FORMAT_VERSION,
    id: fixedId(0),
    title: 'Graph to measure',
    root: idAt(0),
    phases: [{ id: 'concept', title: 'Concept' }],
    counters: { EL: count, FN: 0, IF: interfaces, REQ: 0 },
  };
  const unique = new Map(links.map((one) => [`${one.type} ${one.source} ${one.target}`, one]));
  return createGraph({ schema: referenceSchema, project, objects, links: [...unique.values()] });
}

/**
 * The entries of the view: boxes are expanded from the outside to the inside as
 * long as not too many can be seen; the others are collapsed.
 */
function collapsedUntil(visible: number, count: number, idAt: (index: number) => Id): JsonObject {
  const nodes: Record<string, JsonObject> = {};
  let seen = 1;
  const inOrder = [0];
  for (const index of inOrder) {
    const first = index * INSIDE + 1;
    const inside = Math.max(0, Math.min(INSIDE, count - first));
    if (inside === 0) continue;
    if (seen + inside <= visible) {
      seen += inside;
      inOrder.push(...Array.from({ length: inside }, (_, place) => first + place));
      continue;
    }
    const place = (index - 1) % INSIDE;
    const [column, row] = [place % 4, Math.floor(place / 4)];
    nodes[idAt(index)] = { x: 16 + column * 304, y: 48 + row * 104, collapsed: true };
  }
  // As the files have it: in the order of the ids.
  return Object.fromEntries(Object.entries(nodes).toSorted(([a], [b]) => (a < b ? -1 : 1)));
}

/** Whole numbers that look like chance and are the same every time (Lehmer). */
function createSeries(): (limit: number) => number {
  let state = 20_261_222;
  return (limit) => {
    state = (state * 48_271) % 2_147_483_647;
    return state % limit;
  };
}
