// The limits of 05-teststrategie.md, section 6, as far as they are the same for
// all tests that measure, and what they allow on this computer (L-50 to L-53; AP1
// of v0.1b).

import { medianOf, usual, type Speed } from './computer-speed.ts';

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
  return Math.max(10, (15 * places) / 1000);
}

type Environment = Readonly<Record<string, string | undefined>>;

/** GitHub sets it in every step of every run. */
export const isAtGitHub = (environment: Environment = process.env): boolean =>
  environment['GITHUB_ACTIONS'] === 'true';

/**
 * Up to here the comparison was seen to grow as the measured work does, at the
 * calculating and the writing of the service: between three and four times as well
 * as between two and three. Beyond that hardly anything was measured, and for
 * drawing nothing beyond three times; so it says nothing there
 * (docs/plan/v0.1b/ap01-messwerte.md, section 14).
 */
export const TOO_BUSY = 4;

/** How many times as long as usual this kind of work takes now. */
const slownessOf = ({ work, now }: Speed) => now / usual[work];

/** Also when there is no comparison at all. */
const isTooBusy = (speed: Speed) => !(slownessOf(speed) <= TOO_BUSY);

const inWords = (speed: Speed) =>
  `${speed.work} takes ${speed.now.toFixed(1)} ms, ` +
  `${slownessOf(speed).toFixed(2)} times as long as usual`;

const complaintAbout = (speed: Speed) =>
  `This computer is too busy to measure anything: ${inWords(speed)}, and beyond ` +
  `${String(TOO_BUSY)} times nobody can tell. This says nothing about the application. ` +
  'Measure again when less runs beside.';

/**
 * What a limit allows on this computer at this time. In the runs at GitHub that
 * is the limit itself: for those computers they are made. Everywhere else it is
 * as much more as the computer is slower now, and never less than the limit.
 */
export function limitHere(
  limit: number,
  speed: Speed,
  environment: Environment = process.env,
): number {
  if (isAtGitHub(environment)) return limit;
  if (isTooBusy(speed)) throw new Error(complaintAbout(speed));
  return limit * Math.max(1, slownessOf(speed));
}

/** For the log, also at GitHub: there it shows whether `usual` is still right. */
export function describeSpeed(speed: Speed): string {
  const words = Number.isNaN(speed.now) ? `${speed.work} was not compared` : inWords(speed);
  return `[computer] ${process.platform} ${process.arch} | ${words}`;
}

export interface Measured {
  readonly what: string;
  readonly times: readonly number[];
  /** None: the times are only printed. */
  readonly limit: number | undefined;
  /** How quick the computer was at the same time, at the same kind of work. */
  readonly speed: Speed;
}

export interface LimitsOptions {
  /** Default: the one of this process. */
  readonly environment?: Environment;
  readonly print?: (line: string) => void;
}

/** Prints all times. A median over what its limit allows here makes the test fail. */
export function holdAgainstLimits(
  lines: readonly Measured[],
  { environment = process.env, print = console.log }: LimitsOptions = {},
): void {
  const system = `${process.platform} ${process.arch}`;
  for (const words of new Set(lines.map(({ speed }) => describeSpeed(speed)))) print(words);
  const over: string[] = [];
  const unknown = new Set<string>();
  for (const { what, times, limit, speed } of lines) {
    const median = medianOf(times);
    const values = `median ${median.toFixed(1)} ms, longest ${Math.max(0, ...times).toFixed(1)} ms`;
    const raw = times.map((time) => time.toFixed(1)).join(' ');
    let allowed = 'no limit';
    if (limit !== undefined) {
      allowed = `limit ${limit.toFixed(0)} ms`;
      try {
        const here = limitHere(limit, speed, environment);
        if (here > limit) allowed += `, here ${here.toFixed(1)} ms`;
        if (!(median <= here)) over.push(`${what}: ${values}, ${allowed}`);
      } catch (cause) {
        unknown.add(cause instanceof Error ? cause.message : String(cause));
      }
    }
    print(`[limit] ${system} | ${what} | ${values}, ${allowed} | ${raw}`);
  }
  const failing = [...unknown, ...(over.length > 0 ? ['Over the limit:', ...over] : [])];
  if (failing.length > 0) throw new Error(failing.join('\n'));
}
