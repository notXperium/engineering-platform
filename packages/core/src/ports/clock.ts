/** The only way the core learns the time. */
export interface Clock {
  /** Now, in UTC and to the second, as the data files write it: "2026-12-21T20:15:00Z". */
  now(): string;
}
