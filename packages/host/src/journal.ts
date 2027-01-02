// The log of the service (04-code-aufbau.md, section 8): names of calls and
// commands, errors and times. Never the content of a project, a path of this
// computer or a secret. Therefore nothing goes in as it comes: names have to be
// known ones, and of an error only its name and the places in the code are kept,
// because its message can quote anything.

import type { FilesProblem, MoveProblem, StoreProblem, Clock } from '@platform/core/ports';
import type { LogFile, Timer } from './surroundings.ts';

export interface JournalOptions {
  readonly log: LogFile;
  readonly clock: Clock;
  readonly timer: Timer;
  /** The names of all commands. Any other name could say something about the user. */
  readonly commands: ReadonlySet<string>;
}

type Entry = Readonly<Record<string, unknown>>;

export class Journal {
  readonly #options: JournalOptions;

  constructor(options: JournalOptions) {
    this.#options = options;
  }

  #add(event: string, entry: Entry): void {
    const { log, clock } = this.#options;
    log.add(JSON.stringify({ time: clock.now(), event, ...entry }));
  }

  started(versions: Entry): void {
    this.#add('start', versions);
  }

  /**
   * Begins to measure a call. The function that this gives writes down how it
   * ended. Of a call that comes very often only a failure is worth a line.
   */
  call(
    method: string,
    commands: readonly string[],
    { onlyFailures = false }: { readonly onlyFailures?: boolean } = {},
  ): (outcome: string) => void {
    const { timer } = this.#options;
    const start = timer.elapsed();
    return (outcome) => {
      if (onlyFailures && outcome === 'ok') return;
      this.#add('call', {
        method,
        ...(commands.length > 0 && { commands: this.#known(commands) }),
        ms: Math.round(timer.elapsed() - start),
        outcome,
      });
    };
  }

  /** Each name once. */
  #known(commands: readonly string[]): readonly string[] {
    const isKnown = (name: string) => this.#options.commands.has(name);
    return [...new Set(commands.map((name) => (isKnown(name) ? name : 'unknown')))];
  }

  saved(problem?: StoreProblem): void {
    this.#add('save', problem ? describeProblem(problem) : { outcome: 'ok' });
  }

  reloaded(skipped: number, problem?: StoreProblem): void {
    this.#add('reload', problem ? describeProblem(problem) : { outcome: 'ok', skipped });
  }

  /** Something the store has refused, with what the user interface does not get. */
  problem(where: string, problem: StoreProblem): void {
    this.#add('problem', { where, ...describeProblem(problem) });
  }

  /**
   * The disk below the files of the user. Neither a path nor a name: of what the
   * port tells, only which problem it was.
   */
  files(what: 'read' | 'remember' | 'disk', problem: FilesProblem): void {
    this.#add('files', { what, ...describeCodes(problem) });
  }

  /** Without it changes outside are found when the window comes to the front. */
  watch(isRunning: boolean): void {
    this.#add('files', { what: 'watch', outcome: isRunning ? 'ok' : 'not-possible' });
  }

  /** How moving all projects has ended. It names no folder. */
  moved(problem?: MoveProblem | { readonly code: 'old-folders-kept' }): void {
    if (!problem) this.#add('move', { outcome: 'ok' });
    else if (problem.code === 'unexpected') this.#add('move', describeProblem(problem));
    else this.#add('move', describeCodes(problem));
  }

  /** Something the service wanted to enter by itself. */
  refused(where: string, code: string): void {
    this.#add('problem', { where, outcome: code });
  }

  /** A mistake in the program, or something the system did not do. */
  crash(where: string, cause: unknown): void {
    this.#add('crash', { where, cause: describeCause(cause) });
  }
}

function describeProblem(problem: StoreProblem): Entry {
  return {
    outcome: problem.code,
    ...('system' in problem && { system: codeIn(problem.system) }),
    ...('cause' in problem && { cause: describeCause(problem.cause) }),
  };
}

function describeCodes(problem: { readonly code: string }): Entry {
  return {
    outcome: problem.code,
    ...('system' in problem && { system: codeIn(problem.system) }),
  };
}

/** Codes such as "ENOSPC", "ERR_FS_FILE_TOO_LARGE", "older-format". */
function codeIn(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : undefined;
}

export function describeCause(cause: unknown): Entry {
  if (typeof cause !== 'object' || cause === null) return { type: typeof cause };
  const code = 'code' in cause ? codeIn(cause.code) : undefined;
  return {
    ...(cause instanceof Error ? { type: codeIn(cause.name) ?? 'Error' } : { type: 'object' }),
    ...(code !== undefined && { code }),
    ...(cause instanceof Error && { at: placesIn(cause) }),
  };
}

const MAX_PLACES = 12;

/** Where in the code it happened: "write (service.js:12:34)", without any folder. */
function placesIn({ name, message, stack = '' }: Error): readonly string[] {
  // The message stands at the beginning and can have lines of its own.
  const head = message === '' ? name : `${name}: ${message}`;
  if (!stack.startsWith(head)) return [];
  return stack
    .slice(head.length)
    .split('\n')
    .flatMap((line) => {
      const place = /^\s*at (?:(?:async )?([\w$.#<>]+) \()?(.*):(\d+):(\d+)\)?$/.exec(line);
      if (!place) return [];
      const [, action = '', file = '', row = '', column = ''] = place;
      const position = `${file.split(/[\\/]/).at(-1) ?? ''}:${row}:${column}`;
      return [action === '' ? position : `${action} (${position})`];
    })
    .slice(0, MAX_PLACES);
}
