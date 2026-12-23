// Compares two projects the way the acceptance of the stage does it
// (05-teststrategie.md, section 5): by short name, title, status, properties,
// description and links with all they say. Identifiers differ by nature; in
// their place stands the name of what they belong to. The counters of the short
// names are left out as well. Everything else has to be the same.

import {
  keyOf,
  titleOf,
  type Graph,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';

export interface ComparisonOptions {
  /** What the stage has no way to make in the window (same section, the table). */
  readonly without?: {
    /** The variants themselves, and at which objects and links they are noted. */
    readonly variants?: boolean;
    /** Where the boxes stand in a graph view, and whether they are collapsed. */
    readonly positions?: boolean;
  };
}

/** What a record says, by the path to it: "props.metrics.mass.value" and 150. */
type Content = ReadonlyMap<string, JsonValue>;

/** One line for each difference; none if both are the same. */
export function differencesBetween(
  found: Graph,
  wanted: Graph,
  options: ComparisonOptions = {},
): readonly string[] {
  const [is, shouldBe] = [recordsOf(found, options), recordsOf(wanted, options)];
  return [...new Set([...shouldBe.keys(), ...is.keys()])].toSorted().flatMap((name) => {
    const [one, other] = [is.get(name), shouldBe.get(name)];
    if (!one) return [`${name}: is missing`];
    if (!other) return [`${name}: does not belong here`];
    return [...new Set([...other.keys(), ...one.keys()])].flatMap((path) => {
      const [value, right] = [one.get(path), other.get(path)].map((each) => JSON.stringify(each));
      return value === right
        ? []
        : [`${name}: ${path} is ${value ?? 'missing'} instead of ${right ?? 'nothing'}`];
    });
  });
}

function recordsOf(graph: Graph, { without = {} }: ComparisonOptions): Map<string, Content> {
  const nameOf = (object: ModelObject): string =>
    `${String(object.type)} ${keyOf(object) ?? titleOf(object) ?? '(no name)'}`;
  const nameFor = (id: Id): string => {
    const object = graph.object(id);
    return object ? nameOf(object) : `nothing with the identifier ${id}`;
  };
  const named = (value: unknown): JsonValue =>
    JSON.parse(
      JSON.stringify(value).replaceAll(/\b[0-9A-HJKMNP-TV-Z]{26}\b/g, (id) =>
        // Names can have quotation marks.
        JSON.stringify(nameFor(id)).slice(1, -1),
      ),
    ) as JsonValue;

  const records: [string, object][] = [['the project', omit(graph.project, 'id', 'counters')]];
  for (const object of graph.objects()) {
    if (without.variants && object.type === 'variant') continue;
    records.push([nameOf(object), omit(object, 'id')]);
  }
  for (const link of graph.links()) {
    const name = `${link.type} from ${nameFor(link.source)} to ${nameFor(link.target)}`;
    records.push([name, omit(link, 'id', 'source', 'target')]);
  }

  const isLeftOut = (path: string) =>
    (without.variants && /^variants(\.|$)/.test(path)) ||
    (without.positions && /^props\.nodes(\.|$)/.test(path));
  const all = new Map<string, Content>();
  // Two of the same name keep both; their content gives them an order.
  const contents = records.map(
    ([name, record]) =>
      [name, [...leaves(named(record))].filter(([path]) => !isLeftOut(path))] as const,
  );
  contents.sort(([, a], [, b]) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
  for (const [name, content] of contents) {
    let unique = name;
    for (let count = 2; all.has(unique); count++) unique = `${name}, number ${String(count)}`;
    all.set(unique, new Map(content));
  }
  return all;
}

const omit = (record: object, ...names: readonly string[]): object =>
  Object.fromEntries(Object.entries(record).filter(([name]) => !names.includes(name)));

/** Every value in there with its path, sorted by it. A list is one value; its order counts. */
function leaves(value: JsonValue, path = ''): [string, JsonValue][] {
  const isInside = typeof value === 'object' && value !== null && !Array.isArray(value);
  const entries = isInside ? Object.entries(value as Readonly<Record<string, JsonValue>>) : [];
  // Also what is empty is there.
  if (entries.length === 0) return [[path, value]];
  return entries
    .flatMap(([key, inner]) => leaves(inner, path === '' ? key : `${path}.${key}`))
    .sort(([a], [b]) => (a < b ? -1 : 1));
}
