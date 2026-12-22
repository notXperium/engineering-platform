// Which processes are running. The lock of a project names the process that
// holds it, and the number of a process that has ended is given to another one
// sooner or later.

import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { systemCode } from './disk.ts';

export interface Processes {
  /** The number of this process. */
  readonly own: number;
  /** When this process started, in milliseconds since 1970. */
  readonly ownStart: number;
  /**
   * When the process with this number started. undefined if there is none,
   * "unknown" if there is one and the system does not tell.
   */
  startOf(process: number): Promise<number | 'unknown' | undefined>;
}

export const systemProcesses: Processes = {
  own: process.pid,
  ownStart: performance.timeOrigin,
  async startOf(number) {
    try {
      process.kill(number, 0); // Sends nothing, only looks.
    } catch (error) {
      // EPERM: it runs and belongs to somebody else.
      if (systemCode(error) !== 'EPERM') return undefined;
    }
    try {
      return await askSystem(number);
    } catch {
      return 'unknown';
    }
  },
};

const run = promisify(execFile);
/** PowerShell can take seconds the first time after the computer was started. */
const limits = { timeout: 20_000, windowsHide: true };

async function askSystem(number: number): Promise<number | 'unknown' | undefined> {
  if (process.platform === 'linux') return askLinux(number);
  if (process.platform !== 'win32') {
    const { stdout } = await run('/bin/ps', ['-o', 'etime=', '-p', String(number)], limits);
    return startFromAge(stdout.trim());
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

/** The table of processes that Linux shows as files. */
async function askLinux(number: number): Promise<number | 'unknown' | undefined> {
  const stat = await readFile(`/proc/${number}/stat`, 'utf8');
  const uptime = Number.parseFloat(await readFile('/proc/uptime', 'utf8'));
  // The name in brackets can hold spaces and brackets; the state follows it.
  const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  if (fields[0] === 'Z') return undefined; // It has ended, but nobody has taken notice.
  const secondsAfterBoot = Number(fields[19]) / 100;
  return known(Date.now() - (uptime - secondsAfterBoot) * 1000);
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
