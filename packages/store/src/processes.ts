// Which processes are running. The lock of a project names the process that
// holds it, and the number of a process that has ended is given to another one
// sooner or later.

import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { systemCode } from './disk.ts';

export interface Processes {
  /** The number of this process. */
  readonly own: number;
  /** When this process started, in milliseconds since 1970 or, with "boot", since the boot. */
  readonly ownStart: number;
  /** Tells one start of the computer from the next, where the system has a name for it. */
  readonly boot?: string;
  /**
   * When the process with this number started, like ownStart. undefined if there is none,
   * "unknown" if there is one and the system does not tell.
   */
  startOf(process: number): Promise<number | 'unknown' | undefined>;
}

/** The state of a process that has ended while the one that started it takes no notice. */
const ENDED = 'Z';

/** Reads a file in "/proc", where Linux shows its processes. Throws if it is not shown. */
type Table = (file: string) => string;

const systemTable: Table = (file) => readFileSync(`/proc/${file}`, 'utf8');

export function createSystemProcesses(table: Table = systemTable): Processes {
  return {
    own: process.pid,
    ...ownStart(table),
    async startOf(number) {
      try {
        process.kill(number, 0); // Sends nothing, only looks.
      } catch (error) {
        // EPERM: it runs and belongs to somebody else.
        if (systemCode(error) !== 'EPERM') return undefined;
      }
      try {
        return await askSystem(number, table);
      } catch {
        return 'unknown';
      }
    },
  };
}

export const systemProcesses = createSystemProcesses();

const run = promisify(execFile);
/** PowerShell can take seconds the first time after the computer was started. */
const limits = { timeout: 20_000, windowsHide: true };

async function askSystem(number: number, table: Table): Promise<number | 'unknown' | undefined> {
  if (process.platform === 'linux') return startFromTable(table(`${number}/stat`));
  if (process.platform !== 'win32') {
    const { stdout } = await run('/bin/ps', ['-o', 'stat=,etime=', '-p', String(number)], limits);
    const [state = '', age = ''] = stdout.trim().split(/\s+/);
    return state.startsWith(ENDED) ? undefined : startFromAge(age);
  }
  const powerShell = path.join(
    process.env['SystemRoot'] ?? 'C:\\Windows',
    'System32/WindowsPowerShell/v1.0/powershell.exe',
  );
  // Not Get-Process: it says nothing about the processes of other users.
  const question = `([wmi]"Win32_Process.Handle='${number}'").CreationDate`;
  const { stdout } = await run(powerShell, ['-NoProfile', '-Command', question], limits);
  return startFromWindows(stdout.trim());
}

/**
 * Linux counts from the start of the computer. Turning that into a time of day
 * would take the clock, and a clock that was set in the meantime would make a
 * running process look like another one.
 */
function ownStart(table: Table): Pick<Processes, 'ownStart' | 'boot'> {
  try {
    const start = startFromTable(table('self/stat'));
    const boot = table('sys/kernel/random/boot_id').trim();
    if (typeof start === 'number') return { ownStart: start, boot };
  } catch {
    // Another system, or a Linux that hides the table.
  }
  return { ownStart: performance.timeOrigin };
}

/** The table of processes that Linux shows as files. */
function startFromTable(stat: string): number | 'unknown' | undefined {
  // The name in brackets can hold spaces and brackets; the state follows it.
  const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  // In hundredths of a second.
  return fields[0] === ENDED ? undefined : known(Number(fields[19]) * 10);
}

/** "ps" tells how long a process has been running: "[[days-]hours:]minutes:seconds". */
function startFromAge(age: string): number | 'unknown' {
  const [, days = '0', hours = '0', minutes, seconds] =
    /^(?:(?:(\d+)-)?(\d+):)?(\d+):(\d+)$/.exec(age) ?? [];
  const inHours = Number(days) * 24 + Number(hours);
  return known(Date.now() - ((inHours * 60 + Number(minutes)) * 60 + Number(seconds)) * 1000);
}

/** Windows writes "20261222011118.123456+060", with the distance to UTC in minutes. */
function startFromWindows(text: string): number | 'unknown' {
  const [, day, time, milliseconds, minutes] =
    /^(\d{8})(\d{6})\.(\d{3})\d*([+-]\d+)$/.exec(text) ?? [];
  if (!day || !time) return 'unknown';
  const date = day.replace(/(....)(..)(..)/, '$1-$2-$3');
  const local = Date.parse(`${date}T${time.replace(/(..)(..)(..)/, '$1:$2:$3')}.${milliseconds}Z`);
  return known(local - Number(minutes) * 60_000);
}

function known(time: number): number | 'unknown' {
  return Number.isFinite(time) ? time : 'unknown';
}
