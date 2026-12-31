import { tokens } from '../tokens/values.ts';
import { isTextField } from '../window/text-field-undo.ts';

export interface EarlyKeys {
  /** undefined once it has ended: what was typed for one field is not for the next. */
  readonly typed: () => string | undefined;
  /** From here on the keys go where the focus is. */
  readonly end: () => void;
  /** The same once everything is drawn, for when the field never comes. */
  readonly endSoon: () => void;
}

/**
 * The field is there long before, unless something has gone wrong. From this
 * time on the application itself speaks of waiting (docs/design.md, 16), and
 * nobody believes any more that he types into a name.
 */
const LONGEST = tokens['motion.delay.waiting'];

/**
 * Keeps what is typed for a field that is still on its way: a new interface gets
 * its name only when the service has made it. Until then the keys would mean the
 * box with the focus, and the first letters would be lost.
 */
export function holdKeys(): EarlyKeys {
  let text: string | undefined = '';
  const keep = (event: KeyboardEvent) => {
    const { key, metaKey, ctrlKey, altKey, isComposing, target } = event;
    // Ctrl and Alt together are AltGr, which writes signs.
    if (metaKey || (ctrlKey && !altKey) || isComposing || isTextField(target)) return;
    if (text === undefined) return;
    if (key === 'Backspace') text = text.slice(0, -1);
    // The name of any other key has several letters.
    else if (key.length === 1) text += key;
    else return;
    event.preventDefault();
    event.stopPropagation();
  };
  const end = () => {
    text = undefined;
    window.clearTimeout(limit);
    window.removeEventListener('keydown', keep, true);
    window.removeEventListener('pointerdown', end, true);
  };
  const limit = window.setTimeout(end, LONGEST);
  window.addEventListener('keydown', keep, true);
  // Whoever clicks elsewhere does not mean the name any more.
  window.addEventListener('pointerdown', end, true);
  return {
    typed: () => text,
    end,
    endSoon: () => {
      requestAnimationFrame(() => requestAnimationFrame(end));
    },
  };
}
