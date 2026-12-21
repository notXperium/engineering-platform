import { describe, expect, it } from 'vitest';
import { report, runsOf, usageOf } from './ci-cost.ts';
import type { Job } from './ci-cost.ts';

function job(label: string, seconds: number, conclusion = 'success'): Job {
  const start = Date.UTC(2026, 11, 20, 12);
  return {
    labels: [label],
    conclusion,
    started_at: new Date(start).toISOString(),
    completed_at: new Date(start + seconds * 1000).toISOString(),
  };
}

// Run 4 of the trial in stage 0: 1 minute Linux, 5 minutes macOS, 3 minutes
// Windows make 0.346 US dollars (docs/spikes/04-testversion-probelauf.md, 7).
const trial = [job('ubuntu-latest', 2), job('macos-15', 275), job('windows-2025', 132)];

describe('usageOf', () => {
  it('calculates the known example', () => {
    const { minutes, dollars } = usageOf(trial);
    expect(minutes).toEqual({ linux: 1, macos: 5, windows: 3 });
    expect(dollars).toBeCloseTo(0.346, 10);
  });

  it('rounds every job up on its own', () => {
    const jobs = [job('ubuntu-24.04', 61), job('ubuntu-24.04', 60), job('ubuntu-24.04', 1)];
    expect(usageOf(jobs).minutes.linux).toBe(4);
  });

  it('counts failed jobs, but neither skipped nor running ones', () => {
    const running: Job = {
      labels: ['macos-15'],
      conclusion: null,
      started_at: '2026-12-20T12:00:00Z',
      completed_at: null,
    };
    const jobs = [job('macos-15', 30, 'failure'), job('macos-15', 30, 'skipped'), running];
    expect(usageOf(jobs)).toMatchObject({ minutes: { macos: 1 }, running: 1 });
  });
});

describe('runsOf', () => {
  /** Answers like GitHub, which serves at most 1,000 runs for one question. */
  function gitHubWith(perDay: number): (address: string) => unknown {
    return (address) => {
      const { searchParams } = new URL(address, 'https://api.github.test');
      const [from = '', to = ''] = (searchParams.get('created') ?? '').split('..');
      const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
      const first = Date.parse(from) / 1000;
      const page = Number(searchParams.get('page') ?? 1);
      const served = Math.min(days * perDay, 1000);
      const ids = Array.from({ length: served }, (_, index) => ({ id: first + index }));
      return {
        total_count: days * perDay,
        workflow_runs: ids.slice((page - 1) * 100, page * 100),
      };
    };
  }

  it('finds every run of a month with more than 1,000', () => {
    const runs = runsOf(gitHubWith(50), 'owner/name', '2026-12', '2026-12-31');
    expect(new Set(runs).size).toBe(31 * 50);
  });

  it('asks for no day after today', () => {
    expect(runsOf(gitHubWith(1), 'owner/name', '2026-12', '2026-12-03')).toHaveLength(3);
  });

  it('fails if one day has more runs than GitHub serves', () => {
    expect(() => runsOf(gitHubWith(1001), 'owner/name', '2026-12', '2026-12-01')).toThrow(
      'GitHub serves only 1000 of 1001 runs on 2026-12-01',
    );
  });
});

describe('report', () => {
  it('says that a public repository is charged nothing', () => {
    const text = report('2026-12', usageOf(trial), 1, false);
    expect(text).toContain('Sum at the prices of a private repository: 0.35 US dollars');
    expect(text).toContain('Charged: nothing, because the repository is public');
  });

  it('asks to tell the user from 9 US dollars on, in a private repository', () => {
    const under = report('2026-12', usageOf([job('macos-15', 145 * 60)]), 1, true);
    const over = report('2026-12', usageOf([job('macos-15', 146 * 60)]), 1, true);
    expect(under).toContain('Sum: 8.99 US dollars');
    expect(under).not.toContain('tell the user');
    expect(over).toContain('tell the user');
  });
});
