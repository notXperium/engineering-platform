// The limits for the lines of the service in 05-teststrategie.md, section 6, and
// what happens to a test when a line is over its limit (L-50, L-52, L-53).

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
  return places <= 500 ? 10 : (15 * places) / 1000;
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

/** So many times its limit is too much on every computer, however slow it is today. */
const FAR_OVER = 2;

/**
 * Prints all times. A median over its limit makes the test fail in the runs at
 * GitHub, for whose computers the limits are made. Everywhere else it is only
 * named, up to twice the limit: how quick this computer is today says nothing
 * about the application, but no computer is that slow.
 */
export function holdAgainstLimits(
  lines: readonly Measured[],
  { environment = process.env, print = console.log }: LimitsOptions = {},
): void {
  const system = `${process.platform} ${process.arch}`;
  // GitHub sets it in every step of every run.
  const isAtGitHub = environment['GITHUB_ACTIONS'] === 'true';
  const named: string[] = [];
  const failing: string[] = [];
  for (const { what, times, limit } of lines) {
    const sorted = times.toSorted((a, b) => a - b);
    const median = sorted[Math.floor((sorted.length - 1) / 2)] ?? Infinity;
    const values = `median ${median.toFixed(1)} ms, longest ${(sorted.at(-1) ?? 0).toFixed(1)} ms`;
    const allowed = limit === undefined ? 'no limit' : `limit ${limit.toFixed(0)} ms`;
    const raw = times.map((time) => time.toFixed(1)).join(' ');
    print(`[limit] ${system} | ${what} | ${values}, ${allowed} | ${raw}`);
    if (limit === undefined || median <= limit) continue;
    const isTooMuch = isAtGitHub || median > FAR_OVER * limit;
    (isTooMuch ? failing : named).push(`${what}: ${values}, ${allowed}`);
  }
  for (const line of named) print(`[limit] !!! OVER THE LIMIT, only named here: ${line}`);
  if (failing.length > 0) throw new Error(`Over the limit:\n${failing.join('\n')}`);
  const border = isAtGitHub ? 'its limit' : `${String(FAR_OVER)} times its limit`;
  print(`[limit] nothing fails; here a median fails over ${border}`);
}
