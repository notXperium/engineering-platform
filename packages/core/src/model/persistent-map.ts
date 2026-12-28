/**
 * A map that never changes. A change gives a new map that shares what stayed
 * the same: the large part is common, a small list of changes lies on top and
 * is worked in from time to time.
 */
export class PersistentMap<K, V> {
  readonly #base: ReadonlyMap<K, V>;
  /** undefined: the entry is gone. */
  readonly #changes: ReadonlyMap<K, V | undefined>;

  private constructor(base: ReadonlyMap<K, V>, changes: ReadonlyMap<K, V | undefined>) {
    this.#base = base;
    this.#changes = changes;
  }

  static empty<K, V>(): PersistentMap<K, V> {
    return new PersistentMap<K, V>(new Map(), new Map());
  }

  get(key: K): V | undefined {
    return this.#changes.has(key) ? this.#changes.get(key) : this.#base.get(key);
  }

  /** undefined removes the entry. */
  with(changes: ReadonlyMap<K, V | undefined>): PersistentMap<K, V> {
    if (changes.size === 0) return this;
    const all = new Map(this.#changes);
    for (const [key, value] of changes) all.set(key, value);
    if (all.size <= 32 + 4 * Math.sqrt(this.#base.size)) return new PersistentMap(this.#base, all);
    const base = new Map(this.#base);
    for (const [key, value] of all) {
      if (value === undefined) base.delete(key);
      else base.set(key, value);
    }
    return new PersistentMap<K, V>(base, new Map());
  }
}
