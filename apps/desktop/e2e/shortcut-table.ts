// The table of the shortcuts in docs/design.md, section 14.4, as something that a
// test can compare with what it has pressed. Every word of a cell is understood,
// or reading it fails: so nothing in the table changes unnoticed.

export type KeySystem = 'mac' | 'windows';

export interface ShortcutRow {
  readonly name: string;
  readonly mac: string;
  readonly windows: string;
}

/** The rows, without the headings between them. */
export function readShortcutTable(design: string): readonly ShortcutRow[] {
  const table = /### 14\.4 [^\n]*\s+((?:\|[^\n]*\n)+)/.exec(design)?.[1] ?? '';
  return table
    .split('\n')
    .slice(2)
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .map(([, name = '', mac = '', windows = '']) => ({ name, mac, windows }))
    .filter(({ name }) => name !== '' && !name.startsWith('**'));
}

const order = ['Control', 'Alt', 'Shift', 'Meta'];
const written = (modifiers: readonly string[], key: string) =>
  [...order.filter((one) => modifiers.includes(one)), key].join('+');

const names: Readonly<Record<string, string>> = {
  '⌫': 'Backspace',
  '⌦': 'Delete',
  '⇥': 'Tab',
  '↵': 'Enter',
  '↑': 'ArrowUp',
  '↓': 'ArrowDown',
  '←': 'ArrowLeft',
  '→': 'ArrowRight',
  Up: 'ArrowUp',
  Down: 'ArrowDown',
  Left: 'ArrowLeft',
  Right: 'ArrowRight',
  Esc: 'Escape',
  'Page Up': 'PageUp',
  'Page Down': 'PageDown',
  // A Mac without these keys has them on the arrows.
  'Fn←': 'Home',
  'Fn→': 'End',
  '+': 'Plus',
  '−': 'Minus',
  ',': 'Comma',
};
/** The same keys as Playwright calls them. */
const pressedNames: Readonly<Record<string, string>> = {
  Equal: 'Plus',
  NumpadAdd: 'Plus',
  NumpadSubtract: 'Minus',
};
const macSigns: Readonly<Record<string, string>> = {
  '⌃': 'Control',
  '⌥': 'Alt',
  '⇧': 'Shift',
  '⌘': 'Meta',
};
const windowsSigns: Readonly<Record<string, string>> = {
  Ctrl: 'Control',
  Alt: 'Alt',
  Shift: 'Shift',
};

/** "⇧⌘Z" and "Ctrl+Shift+Z", as the design and the menus write them: "Shift+Meta+Z". */
export function keyOf(text: string, system: KeySystem): string {
  const modifiers: string[] = [];
  let rest = text;
  for (;;) {
    const [sign = '', name = ''] =
      system === 'mac' ? [rest.charAt(0)] : (/^(Ctrl|Alt|Shift)(?:\+|$)/.exec(rest) ?? []);
    const modifier = system === 'mac' ? macSigns[sign] : windowsSigns[name];
    if (modifier === undefined) break;
    modifiers.push(modifier);
    rest = rest.slice(sign.length);
  }
  return written(modifiers, names[rest] ?? rest);
}

/** What Playwright has pressed, "Meta+Shift+z", in the same form. */
export function pressedKey(keys: string): string {
  const parts = keys.split('+');
  const key = parts.at(-1) ?? '';
  const digit = /^Digit(\d)$/.exec(key)?.[1];
  const letter = /^[a-z]$/.test(key) ? key.toUpperCase() : key;
  return written(parts.slice(0, -1), digit ?? pressedNames[key] ?? letter);
}

/** Words that mean a key or a gesture. */
const words: readonly (readonly [RegExp, (did: readonly string[]) => boolean, string])[] = [
  [/^Pfeiltasten/, (did) => did.some((one) => one.startsWith('Arrow')), 'an arrow'],
  [/^Leertaste/, (did) => did.includes('Space'), 'Space'],
  [/^plus Ziehen/, (did) => did.some((one) => /(^|\+)drag$/.test(one)), 'drag'],
  [/^plus Klick/, (did) => did.some((one) => /(^|\+)click$/.test(one)), 'click'],
  [/^mittlere Maustaste/, (did) => did.includes('middle button'), 'middle button'],
  [/^Rollen/, (did) => did.includes('wheel'), 'wheel'],
  [/^Doppelklick/, (did) => did.includes('double click'), 'double click'],
  [/^einfach tippen \(ersetzt den Wert\)/, (did) => did.includes('type'), 'type'],
  // A Mac has none, so a test cannot press it there.
  [
    /^Menü-Taste/,
    (did) => did.includes('ContextMenu') || process.platform === 'darwin',
    'ContextMenu',
  ],
];
/** Words that only say when. */
const others =
  /^(?:[\s,;:–()]|oder|mit|vier|ein Rasterschritt|Mac|im mehrzeiligen Feld|auf freier Fläche|weiter in die Zeile darunter|weiter nach rechts|nach links|ebenso)/;

/** What this cell names and nobody has done. Empty: everything was pressed as it stands there. */
export function missingFrom(
  cell: string,
  system: KeySystem,
  did: readonly string[],
): readonly string[] {
  const missing: string[] = [];
  const need = (isThere: boolean, what: string) => {
    if (!isThere) missing.push(what);
  };
  let rest = cell;
  while (rest !== '') {
    const range = /^`([^`]+)` … `([^`]+)`/.exec(rest);
    const [token, text = ''] = /^`([^`]+)`/.exec(rest) ?? [];
    const word = words.find(([pattern]) => pattern.test(rest));
    if (range) {
      // As many as there are; the first one is always there.
      const [whole, from = '', to = ''] = range;
      const [first, last] = [keyOf(from, system), keyOf(to, system)];
      need(did.includes(first), first);
      const start = first.slice(0, -1);
      const beyond = did.filter(
        (one) =>
          one.startsWith(start) && one.length === first.length && !(first <= one && one <= last),
      );
      need(last.startsWith(start) && beyond.length === 0, last);
      rest = rest.slice(whole.length);
    } else if (token !== undefined) {
      const key = keyOf(text, system);
      // A modifier alone belongs to the arrow or the click that is named beside it.
      const isThere = key.endsWith('+')
        ? did.some((one) => one.startsWith(key))
        : did.includes(key);
      need(isThere, key);
      rest = rest.slice(token.length);
    } else if (word) {
      const [pattern, isThere, what] = word;
      need(isThere(did), what);
      rest = rest.replace(pattern, '');
    } else {
      const [filler] = others.exec(rest) ?? [];
      if (filler === undefined) throw new Error(`Nobody knows what this means: "${rest}"`);
      rest = rest.slice(filler.length);
    }
  }
  return missing;
}
