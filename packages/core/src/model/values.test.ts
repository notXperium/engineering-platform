import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from './index.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the tool for describing values', () => {
  // The window forbids making code out of text and reports every attempt, also one that is
  // caught. Zod tries it once, with the first form of an object: so there is none before this.
  it('never makes code out of text', () => {
    const makeCode = vi.fn();
    vi.stubGlobal('Function', makeCode);
    const form = z.strictObject({ id: z.string(), list: z.array(z.object({ x: z.int() })) });
    expect(form.safeParse({ id: 'a', list: [{ x: 1 }] }).success).toBe(true);
    expect(form.safeParse({ id: 'a', list: [{ x: 1.5 }] }).success).toBe(false);
    expect(makeCode).not.toHaveBeenCalled();
  });
});
