import {
  createGraph,
  FORMAT_VERSION,
  formatKey,
  linkProblem,
  type Graph,
  type Link,
  type ModelObject,
  type Project,
} from '@platform/core/model';
import { fixedId } from './fixed-ports.ts';
import { referenceSchema } from './comparison-schema.ts';

export interface LargeProjectSize {
  readonly objects: number;
  readonly links: number;
  readonly seed?: number;
}

/**
 * A valid project of the given size, always the same for the same seed: a tree
 * of elements, with interfaces, functions, requirements and notes around it.
 */
export function createLargeProject(size: LargeProjectSize): Graph {
  const random = createRandom(size.seed ?? 20_261_221);
  const counters = { EL: 0, FN: 0, IF: 0, REQ: 0 };
  const byType = new Map<string, ModelObject[]>();
  const objects: ModelObject[] = [];

  const add = (type: keyof typeof shares, props: ModelObject['props']): void => {
    const number = objects.length;
    const prefix = prefixes[type];
    const object: ModelObject = {
      id: fixedId(number + 1),
      type,
      ...(prefix && { key: formatKey(prefix, ++counters[prefix]) }),
      title: `${type} ${number} – ${random.pick(words)} ${random.pick(words)}`,
      ...(type === 'requirement' && { status: random.pick(['draft', 'approved']) }),
      ...(props !== undefined && { props }),
      ...(random.below(2) === 0 && {
        description: Array.from({ length: 12 }, () => random.pick(words)).join(' '),
      }),
    };
    objects.push(object);
    byType.set(type, [...(byType.get(type) ?? []), object]);
  };

  add('element', { label: 'System' });
  while (objects.length < size.objects) {
    const type = random.pickShare(shares);
    add(type, propsOfType[type](random));
  }

  const elements = byType.get('element') ?? [];
  const links: Link[] = [];
  const put = (type: string, source: ModelObject, target: ModelObject, props?: Link['props']) => {
    const id = fixedId(size.objects + 1 + links.length);
    const link = { id, type, source: source.id, target: target.id };
    links.push(props === undefined ? link : { ...link, props });
  };
  // Ten elements in each box.
  for (const [index, element] of elements.entries()) {
    const parent = elements[Math.floor((index - 1) / 10)];
    if (parent && links.length < size.links) put('contains', parent, element);
  }
  const pairs = new Set<string>();
  while (links.length < size.links) {
    const { type, from, to } = random.pick(relations);
    const source = random.pick(byType.get(from) ?? elements);
    const target = random.pick(byType.get(to) ?? elements);
    const pair = `${type} ${source.id} ${target.id}`;
    // Only from younger to older objects, so nothing runs in a circle.
    if (source.id <= target.id || pairs.has(pair)) continue;
    pairs.add(pair);
    put(type, source, target, type === 'connects' ? { port: `J${random.below(40)}` } : undefined);
  }

  const project: Project = {
    formatVersion: FORMAT_VERSION,
    id: fixedId(0),
    title: 'Large project',
    root: fixedId(1),
    phases: [{ id: 'concept', title: 'Concept' }],
    counters,
  };
  return createGraph({ schema: referenceSchema, project, objects, links });
}

/** True if every link fulfils the rules; for the test of the generator itself. */
export function hasOnlyValidLinks(graph: Graph): boolean {
  return graph.links().every((link) => linkProblem(graph, link) === undefined);
}

const shares = { element: 50, interface: 18, requirement: 18, function: 8, note: 6 };
const prefixes = {
  element: 'EL',
  interface: 'IF',
  requirement: 'REQ',
  function: 'FN',
  note: undefined,
} as const;
const words = 'board sensor housing Prüfung power cable “bus” limit µC mount display'.split(' ');
const relations = [
  { type: 'connects', from: 'interface', to: 'element' },
  { type: 'connects', from: 'interface', to: 'element' },
  { type: 'satisfies', from: 'element', to: 'requirement' },
  { type: 'realizes', from: 'element', to: 'function' },
  { type: 'derives-from', from: 'requirement', to: 'requirement' },
  { type: 'depends-on', from: 'element', to: 'element' },
  { type: 'concerns', from: 'note', to: 'element' },
] as const;

const propsOfType: Record<keyof typeof shares, (random: Random) => ModelObject['props']> = {
  element: (random) => ({
    disciplines: [random.pick(['electronics', 'mechanical', 'software'])],
    label: random.pick(['Component', 'Assembly']),
    metrics: { mass: { unit: 'g', value: random.below(5000) / 10 } },
    phase: 'concept',
  }),
  interface: (random) => ({ kind: random.pick(['data', 'electrical', 'mechanical', 'power']) }),
  requirement: (random) => ({
    kind: random.pick(['constraint', 'functional']),
    priority: random.pick(['could', 'must', 'should']),
  }),
  function: () => undefined,
  note: () => ({ date: '2026-12-21T08:00:00Z' }),
};

interface Random {
  below(limit: number): number;
  pick<T>(items: readonly T[]): T;
  pickShare<K extends string>(shares: Readonly<Record<K, number>>): K;
}

/** Numbers that look like chance and are the same every time (mulberry32). */
function createRandom(seed: number): Random {
  let state = seed;
  const below = (limit: number): number => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) % limit;
  };
  const pick = <T>(items: readonly T[]): T => {
    const item = items[below(items.length)];
    if (item === undefined) throw new Error('Nothing to pick from.');
    return item;
  };
  return {
    below,
    pick,
    pickShare: <K extends string>(shares: Readonly<Record<K, number>>) => {
      const names = Object.keys(shares) as K[];
      return pick(names.flatMap((name) => Array.from({ length: shares[name] }, () => name)));
    },
  };
}
