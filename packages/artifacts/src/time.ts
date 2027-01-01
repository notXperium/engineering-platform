/** The clock and the timers. Tests let time pass as they need it. */
export interface Time {
  /** In milliseconds since 1970, as the disk counts the times of its files. */
  now(): number;
  /**
   * Calls after so many milliseconds. Gives a function that calls it off. What the
   * action gives back ends with its work and never fails; a test can wait for it.
   */
  after(milliseconds: number, action: () => unknown): () => void;
}

export const realTime: Time = {
  now: () => Date.now(),
  after: (milliseconds, action) => {
    const timer = setTimeout(action, milliseconds);
    return () => {
      clearTimeout(timer);
    };
  },
};
