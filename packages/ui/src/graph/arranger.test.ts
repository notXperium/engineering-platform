import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createArranger, LONGEST_MS } from './arranger.ts';

/** A worker that answers when the test says so. */
class SlowWorker {
  static readonly all: SlowWorker[] = [];
  onmessage: ((event: { data: unknown }) => void) | null = null;
  isGone = false;
  readonly #asked: { readonly id: number; readonly cmd: string }[] = [];

  constructor() {
    SlowWorker.all.push(this);
  }
  postMessage(message: { id: number; cmd: string }): void {
    this.#asked.push(message);
  }
  terminate(): void {
    this.isGone = true;
  }
  answer(content: object): void {
    for (const { id } of this.#asked.filter(({ cmd }) => cmd === 'layout')) {
      this.onmessage?.({ data: { id, ...content } });
    }
  }
}
const start = () => {
  const arranger = createArranger(() => new SlowWorker() as unknown as Worker);
  const first = arranger.arrange({ id: 'canvas' });
  const worker = SlowWorker.all.at(-1);
  if (!worker) throw new Error('No worker');
  return { arranger, first, worker };
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('arranging in the worker', () => {
  it('gives the answer, and lets the worker go', async () => {
    const { first, worker } = start();
    const graph = { id: 'canvas', width: 10 };
    worker.answer({ data: graph });
    // The library passes it on a moment later.
    await vi.advanceTimersByTimeAsync(0);
    expect(await first).toEqual({ kind: 'done', graph });
    expect(worker.isGone).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('is given up after five seconds', async () => {
    const { first, worker } = start();
    await vi.advanceTimersByTimeAsync(LONGEST_MS - 1);
    expect(worker.isGone).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await first).toEqual({ kind: 'stopped' });
    expect(worker.isGone).toBe(true);
  });

  it('ends at once when the user cancels it, or starts anew', async () => {
    const { arranger, first, worker } = start();
    const second = arranger.arrange({ id: 'canvas' });
    expect(await first).toEqual({ kind: 'canceled' });
    expect(worker.isGone).toBe(true);
    arranger.cancel();
    expect(await second).toEqual({ kind: 'canceled' });
    // Nothing is running any more.
    arranger.cancel();
  });

  it('passes on what went wrong', async () => {
    const { first, worker } = start();
    const failed = expect(first).rejects.toThrow();
    worker.answer({ error: { message: 'Broken' } });
    await vi.advanceTimersByTimeAsync(0);
    await failed;
    expect(worker.isGone).toBe(true);
  });
});
