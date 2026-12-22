import type { Id } from '../model/identifiers.ts';

/** The only way the core gets new identifiers. */
export interface IdSource {
  /** A new ULID. Each one comes after all the ones given before, also within one millisecond. */
  next(): Id;
}
