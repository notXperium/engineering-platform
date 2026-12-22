import { createElement } from 'react';
import { iconTable, type IconName } from './icon-table.ts';

export interface IconProps {
  /** What it stands for, as listed in docs/design/muster/symbole.json. */
  readonly name: IconName;
  /** 32 only in empty states. There is nothing in between (docs/design.md, section 6.1). */
  readonly size?: 16 | 32;
}

/**
 * A drawing in the color of its text. It says nothing to a screen reader: the
 * word stands next to it or in the name of the control around it.
 */
export function Icon({ name, size = 16 }: IconProps) {
  const { attrs, content } = iconTable[name][size];
  return (
    <svg
      className={size === 32 ? 'icon icon--lg' : 'icon'}
      viewBox={attrs.viewBox}
      data-icon={name}
      aria-hidden="true"
    >
      {content.map(({ elem, attrs: own }, index) =>
        createElement(elem, { key: index, ...forReact(own) }),
      )}
    </svg>
  );
}

/** React wants "strokeWidth" where the drawing says "stroke-width". */
function forReact(attributes: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(attributes).map(([name, value]) => [
      name.startsWith('data-')
        ? name
        : name.replaceAll(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase()),
      value,
    ]),
  );
}

/** Modules name their icons as plain strings, because their contract knows no icons. */
export function isIconName(name: string): name is IconName {
  return Object.hasOwn(iconTable, name);
}
