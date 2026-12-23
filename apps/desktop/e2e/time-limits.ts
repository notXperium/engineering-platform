// The limits for the lines of the service in 05-teststrategie.md, section 6, and
// what happens to a test when a line is over its limit (L-49, L-50, L-52).

/**
 * For the median, in milliseconds. Whoever breaks one does not raise it here,
 * but says so.
 */
export const limits = {
  open: 1000,
  write: process.platform === 'win32' ? 200 : 100,
  search: 50,
  snapshot: 300,
} as const;

/** All places of a view are one line of its file, so a command at it takes longer with each. */
export function limitOfCommand(places = 0): number {
  return places <= 500 ? 10 : (20 * places) / 1000;
}

export interface Measured {
  readonly what: string;
  readonly times: readonly number[];
  /** None: the times are only printed. */
  readonly limit: number | undefined;
}

export interface LimitsOptions {
  /** Default: the one of this process. */
  readonly environment?: Readonly<Record<string, string | undefined>>;
  readonly print?: (line: string) => void;
}

/**
 * Prints all times. A median over its limit makes the test fail in the runs at
 * GitHub, for whose computers the limits are made. Everywhere else it is only
 * named: how quick this computer is today says nothing about the application.
 */
export function holdAgainstLimits(
  lines: readonly Measured[],
  { environment = process.env, print = console.log }: LimitsOptions = {},
): void {
  const system = `${process.platform} ${process.arch}`;
  // GitHub sets it in every step of every run.
  const isAtGitHub = environment['GITHUB_ACTIONS'] === 'true';
  const over: string[] = [];
  for (const { what, times, limit } of lines) {
    const sorted = times.toSorted((a, b) => a - b);
    const median = sorted[Math.floor((sorted.length - 1) / 2)] ?? Infinity;
    const values = `median ${median.toFixed(1)} ms, longest ${(sorted.at(-1) ?? 0).toFixed(1)} ms`;
    const allowed = limit === undefined ? 'no limit' : `limit ${limit.toFixed(0)} ms`;
    const raw = times.map((time) => time.toFixed(1)).join(' ');
    print(`[limit] ${system} | ${what} | ${values}, ${allowed} | ${raw}`);
    if (limit !== undefined && median > limit) over.push(`${what}: ${values}, ${allowed}`);
  }
  if (over.length === 0) {
    print(
      `[limit] all within the limits; one over it ${isAtGitHub ? 'fails' : 'does not fail'} here`,
    );
    return;
  }
  if (isAtGitHub) throw new Error(`Over the limit:\n${over.join('\n')}`);
  for (const line of over)
    print(`[limit] !!! OVER THE LIMIT, only named on this computer: ${line}`);
}
