// Placeholders in a batch: "$new:<name>" stands for the identifier of something
// that a command of the same batch creates (02-befehle.md, section 7). They are
// replaced only where an identifier is expected: a title may well read "$new:a".

import type { FieldPath, Id, JsonValue, PropDef } from '../model/index.ts';
import { isJsonList, isJsonObject, ownValue } from '../model/json.ts';

const PREFIX = '$new:';

function isPlaceholder(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(PREFIX) && value.length > PREFIX.length;
}

/** A place in an input where an identifier is expected. */
export interface IdPlace {
  readonly at: FieldPath;
  /** It is the name of the field that stands there, not its value. */
  readonly isKey: boolean;
}

/** The names of one batch and the identifiers they stand for. */
export class Placeholders {
  readonly #ids = new Map<string, Id>();
  readonly #newId: () => Id;

  constructor(newId: () => Id) {
    this.#newId = newId;
  }

  /** Which identifier each name got, in the order in which the names turned up. */
  get ids(): Readonly<Record<string, Id>> {
    return Object.fromEntries(this.#ids);
  }

  /** The identifier for a placeholder, always the same for one name. Other texts stay. */
  idFor(text: string): string {
    if (!isPlaceholder(text)) return text;
    const name = text.slice(PREFIX.length);
    const known = this.#ids.get(name);
    if (known !== undefined) return known;
    const id = this.#newId();
    this.#ids.set(name, id);
    return id;
  }

  /** Replaces placeholders where the schema of the model expects an identifier. */
  resolve(value: JsonValue, def: PropDef | undefined): JsonValue {
    if (def?.type === 'ref' && typeof value === 'string') return this.idFor(value);
    if (def?.type === 'list' && isJsonList(value)) {
      return value.map((item) => this.resolve(item, def.of));
    }
    if ((def?.type !== 'object' && def?.type !== 'map') || !isJsonObject(value)) return value;
    const entries = Object.entries(value).map(([key, item]) => {
      const name = def.type === 'map' && def.keys === 'id' ? this.idFor(key) : key;
      const inner = def.type === 'map' ? def.of : ownValue(def.fields, key);
      return [name, item === undefined ? item : this.resolve(item, inner)] as const;
    });
    return Object.fromEntries(entries);
  }

  /** Replaces the placeholders at these places. Gives the same value if there are none. */
  resolveAt(value: JsonValue, places: readonly IdPlace[]): JsonValue {
    if (places.length === 0) return value;
    if (places.some(({ at }) => at.length === 0)) {
      return typeof value === 'string' ? this.idFor(value) : value;
    }
    const byStep = Map.groupBy(places, ({ at }) => at[0]);
    const inside = (step: string | number): IdPlace[] =>
      (byStep.get(step) ?? []).map(({ at, isKey }) => ({ at: at.slice(1), isKey }));
    if (isJsonList(value)) {
      const items = value.map((item, index) => this.resolveAt(item, inside(index)));
      return items.some((item, index) => item !== value[index]) ? items : value;
    }
    if (!isJsonObject(value)) return value;
    let isChanged = false;
    const entries = Object.entries(value).map(([key, item]) => {
      const [names, values] = split(inside(key), ({ at, isKey }) => isKey && at.length === 0);
      const newKey = names.length > 0 ? this.idFor(key) : key;
      const newItem = item === undefined ? item : this.resolveAt(item, values);
      isChanged ||= newKey !== key || newItem !== item;
      return [newKey, newItem] as const;
    });
    return isChanged ? Object.fromEntries(entries) : value;
  }
}

function split<T>(items: readonly T[], isFirst: (item: T) => boolean): [T[], T[]] {
  return [items.filter(isFirst), items.filter((item) => !isFirst(item))];
}
