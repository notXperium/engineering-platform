// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { tokens } from '../tokens/values.ts';
import { holdKeys, type EarlyKeys } from './early-keys.ts';

let keys: EarlyKeys | undefined;
afterEach(() => {
  keys?.end();
  document.body.replaceChildren();
});

const press = (key: string, more: KeyboardEventInit = {}, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });
  target.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('what is typed for a field that is still on its way', () => {
  it('is kept for a while only, whoever has forgotten to end it', () => {
    vi.useFakeTimers();
    try {
      keys = holdKeys();
      press('a');
      vi.advanceTimersByTime(tokens['motion.delay.waiting'] - 1);
      expect(press('b')).toBe(true);
      expect(keys.typed()).toBe('ab');
      vi.advanceTimersByTime(1);
      expect(keys.typed()).toBeUndefined();
      expect(press(' ')).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('is kept, and nobody else gets it', () => {
    const others = vi.fn();
    window.addEventListener('keydown', others);
    keys = holdKeys();
    for (const key of ['I', '2', 'S', ' ', 'x', 'Backspace', 'a']) expect(press(key)).toBe(true);
    expect(keys.typed()).toBe('I2S a');
    expect(others).not.toHaveBeenCalled();
    window.removeEventListener('keydown', others);
  });

  it('is no shortcut, no other key, and nothing that another field gets', () => {
    keys = holdKeys();
    const field = document.body.appendChild(document.createElement('input'));
    expect(press('k', { ctrlKey: true })).toBe(false);
    expect(press('k', { metaKey: true })).toBe(false);
    expect(press('Escape')).toBe(false);
    expect(press('a', {}, field)).toBe(false);
    expect(keys.typed()).toBe('');
  });

  it('is forgotten once it has ended: by the field, by a click, or as nobody came', async () => {
    for (const end of [
      () => keys?.end(),
      () => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })),
      () => keys?.endSoon(),
    ]) {
      keys = holdKeys();
      press('a');
      expect(keys.typed()).toBe('a');
      end();
      await vi.waitFor(() => {
        expect(keys?.typed()).toBeUndefined();
      });
      expect(press('b')).toBe(false);
    }
  });
});
