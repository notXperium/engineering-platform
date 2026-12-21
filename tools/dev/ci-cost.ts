import { execFileSync } from 'node:child_process';

/** US dollars per minute, December 2026 (05-teststrategie.md, section 7, rule 3). */
const prices = { linux: 0.006, windows: 0.01, macos: 0.062 } as const;
const freePerMonth = 12;
/** From this sum on the user is told (05-teststrategie.md, section 7, rule 4). */
const tellUserAt = 9;

export type System = keyof typeof prices;

/** The part of a job in the REST interface of GitHub that matters here. */
export interface Job {
  readonly labels: readonly string[];
  readonly conclusion: string | null;
  readonly started_at: string;
  readonly completed_at: string | null;
}

export interface Usage {
  readonly minutes: Readonly<Record<System, number>>;
  readonly dollars: number;
  /** Jobs that have not ended; their cost is not known yet. */
  readonly running: number;
}

/** GitHub bills every job on its own, rounded up to full minutes. */
export function usageOf(jobs: readonly Job[]): Usage {
  const minutes = { linux: 0, windows: 0, macos: 0 };
  let running = 0;
  for (const { labels, conclusion, started_at, completed_at } of jobs) {
    if (conclusion === 'skipped') continue;
    if (completed_at === null) {
      running++;
      continue;
    }
    const seconds = (Date.parse(completed_at) - Date.parse(started_at)) / 1000;
    minutes[systemOf(labels)] += Math.max(0, Math.ceil(seconds / 60));
  }
  const dollars =
    minutes.linux * prices.linux + minutes.windows * prices.windows + minutes.macos * prices.macos;
  return { minutes, dollars, running };
}

function systemOf(labels: readonly string[]): System {
  const label = labels.join(' ');
  if (label.includes('macos')) return 'macos';
  if (label.includes('windows')) return 'windows';
  return 'linux';
}

export function report(month: string, usage: Usage, runs: number, isPrivate: boolean): string {
  const { minutes, dollars, running } = usage;
  const sum = `${dollars.toFixed(2)} US dollars`;
  return [
    `GitHub runs in ${month}: ${String(runs)} runs`,
    `Minutes: Linux ${String(minutes.linux)}, Windows ${String(minutes.windows)}, macOS ${String(minutes.macos)}`,
    ...(running > 0 ? [`Not counted: ${String(running)} jobs that have not ended`] : []),
    ...(isPrivate
      ? [
          `Sum: ${sum}, of which ${String(freePerMonth)} are free each month`,
          ...(dollars >= tellUserAt
            ? ['Three quarters of the free amount are used: tell the user (05-teststrategie.md, 7)']
            : []),
        ]
      : [
          `Sum at the prices of a private repository: ${sum}`,
          'Charged: nothing, because the repository is public',
        ]),
  ].join('\n');
}

function read(address: string, filter: string): unknown[] {
  const output = execFileSync('gh', ['api', '--paginate', address, '--jq', filter], {
    encoding: 'utf8',
    maxBuffer: 2 ** 28,
  });
  return output
    .split('\n')
    .filter((line) => line !== '')
    .map((line): unknown => JSON.parse(line));
}

/** "owner/name" of the repository this working directory belongs to. */
function repository(): string {
  const address = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' });
  const name = /([^/:]+\/[^/]+?)(\.git)?$/.exec(address.trim())?.[1];
  if (!name) throw new Error(`No GitHub repository in "${address.trim()}"`);
  return name;
}

if (import.meta.main) {
  const month = process.argv[2] ?? new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('The month has the form YYYY-MM');
  const base = `repos/${repository()}`;
  const [isPrivate] = read(base, '.private') as boolean[];
  const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0));
  const created = `${month}-01..${last.toISOString().slice(0, 10)}`;
  const runs = read(
    `${base}/actions/runs?per_page=100&created=${created}`,
    '.workflow_runs[].id',
  ) as number[];
  const jobs = runs.flatMap(
    (run) =>
      read(
        `${base}/actions/runs/${String(run)}/jobs?per_page=100&filter=all`,
        '.jobs[] | {labels, conclusion, started_at, completed_at}',
      ) as Job[],
  );
  console.log(report(month, usageOf(jobs), runs.length, isPrivate ?? true));
}
