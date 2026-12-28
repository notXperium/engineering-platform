// Shortcuts: how they are written down, shown and recognized
// (docs/design.md, sections 2.5 and 14.3).

import type { System } from '@platform/texts';

type Modifier = 'Mod' | 'Ctrl' | 'Alt' | 'Shift';

/**
 * Modifiers and then the key, joined by "+": "Mod+Shift+Z", "Shift+F6",
 * "Mod+Plus". "Mod" is the main key: Command on a Mac, Ctrl elsewhere.
 */
export type Shortcut = string;

export interface ShortcutSet {
  /** The first one is shown, all of them work. */
  readonly mac?: readonly Shortcut[];
  readonly windows?: readonly Shortcut[];
}

/** What of a pressed key matters here; every KeyboardEvent has it. */
export interface KeyPress {
  readonly key: string;
  readonly code: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
}

interface Parts {
  readonly modifiers: ReadonlySet<Modifier>;
  readonly key: string;
}

function partsOf(shortcut: Shortcut): Parts {
  const parts = shortcut.split('+');
  return { modifiers: new Set(parts.slice(0, -1) as Modifier[]), key: parts.at(-1) ?? '' };
}

export function shortcutsFor(set: ShortcutSet | undefined, system: System): readonly Shortcut[] {
  return set?.[system] ?? [];
}

export function matchesShortcut(press: KeyPress, shortcut: Shortcut, system: System): boolean {
  const { modifiers, key } = partsOf(shortcut);
  const meta = system === 'mac' && modifiers.has('Mod');
  const ctrl = modifiers.has('Ctrl') || (system === 'windows' && modifiers.has('Mod'));
  if (press.metaKey !== meta || press.ctrlKey !== ctrl) return false;
  if (press.altKey !== modifiers.has('Alt')) return false;
  // Where the plus sign stands above another one, reaching it takes Shift.
  if (key !== 'Plus' && press.shiftKey !== modifiers.has('Shift')) return false;
  return isKey(press, key);
}

function isKey({ key, code }: KeyPress, wanted: string): boolean {
  if (/^[A-Z]$/.test(wanted)) {
    // A letter is the key that carries it in the layout of the user: on a
    // German keyboard "Z" lies elsewhere than on an American one. Only a layout
    // without Latin letters is read by the place of the key.
    return /^[a-z]$/i.test(key) ? key.toUpperCase() === wanted : code === `Key${wanted}`;
  }
  // A digit is the place in the upper row: with Shift it gives another sign.
  if (/^\d$/.test(wanted)) return code === `Digit${wanted}`;
  if (wanted === 'Plus') return key === '+' || key === '=' || code === 'NumpadAdd';
  if (wanted === 'Minus') return key === '-' || code === 'NumpadSubtract';
  if (wanted === 'Comma') return key === ',';
  return key === wanted;
}

/** Works also while the user types in a field (section 14.3, rule 4). */
export function worksInFields(shortcut: Shortcut): boolean {
  const { modifiers, key } = partsOf(shortcut);
  return modifiers.has('Mod') || modifiers.has('Ctrl') || /^F(6|10|11)$/.test(key);
}

const macSigns: Readonly<Record<string, string>> = {
  Ctrl: '⌃',
  Alt: '⌥',
  Shift: '⇧',
  Mod: '⌘',
  Tab: '⇥',
  Enter: '↵',
  Backspace: '⌫',
  Delete: '⌦',
  Plus: '+',
  Minus: '−',
  Comma: ',',
  ArrowLeft: '←',
  ArrowRight: '→',
};

const windowsNames: Readonly<Record<string, string>> = {
  Mod: 'Ctrl',
  Plus: '+',
  Minus: '−',
  Comma: ',',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
};

/** "⇧⌘Z" on a Mac, "Ctrl+Shift+Z" elsewhere. */
export function shortcutText(shortcut: Shortcut, system: System): string {
  const { modifiers, key } = partsOf(shortcut);
  const order: readonly Modifier[] =
    system === 'mac' ? ['Ctrl', 'Alt', 'Shift', 'Mod'] : ['Mod', 'Ctrl', 'Alt', 'Shift'];
  const names = system === 'mac' ? macSigns : windowsNames;
  return [...order.filter((modifier) => modifiers.has(modifier)), key]
    .map((part) => names[part] ?? part)
    .join(system === 'mac' ? '' : '+');
}

/** As Electron wants it for the menu of the system: "CommandOrControl+Shift+Z". */
export function accelerator(shortcut: Shortcut): string {
  const names: Readonly<Record<string, string>> = {
    Mod: 'CommandOrControl',
    Ctrl: 'Control',
    Minus: '-',
    Comma: ',',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
  };
  return shortcut
    .split('+')
    .map((part) => names[part] ?? part)
    .join('+');
}
