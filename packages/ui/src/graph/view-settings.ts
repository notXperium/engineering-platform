// What a stored graph view says (01-datenschema.md, section 7.6). Whatever is
// faulty in the file is left out here; the review names it.

import { propsOf, titleOf, type Id, type JsonValue, type ModelObject } from '@platform/core/model';
import type { Point } from './geometry.ts';

/** Where an object lies, counted from the corner of its box. */
export interface Place extends Point {
  /** Only for a box that the user has made bigger. */
  readonly w?: number;
  readonly h?: number;
  readonly collapsed?: true;
}

export interface GraphViewSettings {
  /** undefined as long as the project has no graph view; the first change creates one. */
  readonly id: Id | undefined;
  readonly title: string | undefined;
  /** The outermost box. Without it: everything that has no parent. */
  readonly scope: Id | undefined;
  readonly places: ReadonlyMap<Id, Place>;
  readonly layers: ReadonlySet<string>;
  /** undefined: no filter. */
  readonly relations: ReadonlySet<string> | undefined;
  readonly disciplines: ReadonlySet<string> | undefined;
}

export const VIEW_TYPE = 'view';

export function isGraphView(object: ModelObject): boolean {
  return object.type === VIEW_TYPE && propsOf(object)['kind'] === 'graph';
}

const noView: GraphViewSettings = {
  id: undefined,
  title: undefined,
  scope: undefined,
  places: new Map(),
  layers: new Set(),
  relations: undefined,
  disciplines: undefined,
};

export function settingsOf(view: ModelObject | undefined): GraphViewSettings {
  if (!view) return noView;
  const { scope, nodes, layers, relations, disciplines } = propsOf(view);
  return {
    id: view.id,
    title: titleOf(view),
    scope: typeof scope === 'string' ? scope : undefined,
    places: placesOf(nodes),
    layers: new Set(textsIn(layers)),
    relations: filterOf(relations),
    disciplines: filterOf(disciplines),
  };
}

/** An empty list restricts nothing. */
function filterOf(value: JsonValue | undefined): ReadonlySet<string> | undefined {
  const texts = textsIn(value);
  return texts.length > 0 ? new Set(texts) : undefined;
}

function textsIn(value: JsonValue | undefined): readonly string[] {
  if (!Array.isArray(value)) return [];
  return (value as readonly JsonValue[]).filter((entry) => typeof entry === 'string');
}

function placesOf(value: JsonValue | undefined): ReadonlyMap<Id, Place> {
  const places = new Map<Id, Place>();
  for (const [id, entry] of Object.entries(fieldsOf(value))) {
    const { x, y, w, h, collapsed } = fieldsOf(entry);
    if (typeof x !== 'number' || typeof y !== 'number') continue;
    places.set(id, {
      x,
      y,
      ...(typeof w === 'number' && { w }),
      ...(typeof h === 'number' && { h }),
      ...(collapsed === true && { collapsed }),
    });
  }
  return places;
}

function fieldsOf(value: JsonValue | undefined): Readonly<Record<string, JsonValue>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, JsonValue>>)
    : {};
}
