// "Link to" (docs/design.md, 11.5): asks for the relation first, then for the
// object. The inspector hangs it on its button "More actions"; the context menu
// (AP11) can hang it on whatever was clicked.

import type { Id } from '@platform/core/model';
import { useMemo, useRef, useState, type ReactElement } from 'react';
import { Menu, type MenuItem } from '../components/menu.tsx';
import { ObjectPicker } from '../fields/object-picker.tsx';
import { useGraph, useSession, useVisibleModel } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { giveFocusBack } from './give-focus-back.ts';
import {
  hasTargets,
  loosenable,
  nameOfSide,
  readingOf,
  searchTextOf,
  sidesOf,
  stepFor,
  targetsFor,
  type LinkSide,
} from './link-choices.ts';
import { useLinkLooks } from './use-link-sides.ts';

export interface LinkToProps {
  /** The selected objects. All of them are linked, in one step. */
  readonly objects: readonly Id[];
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Shown while it is closed: another menu on the same button. */
  readonly items?: readonly MenuItem[];
  readonly isMenuOpen?: boolean;
  readonly onMenuOpenChange?: (open: boolean) => void;
  /** The button that it hangs on: one element that takes a ref. */
  readonly children: ReactElement;
}

export function LinkTo(props: LinkToProps) {
  const { objects, open, onOpenChange, children } = props;
  const { items = [], isMenuOpen = false, onMenuOpenChange } = props;
  const session = useSession();
  const graph = useGraph();
  const { type, sides } = useSides(objects, open);
  const [chosen, setChosen] = useState<LinkSide>();
  const frame = useRef<HTMLSpanElement>(null);
  // With one possible relation there is nothing to ask.
  const [first, ...others] = sides.filter(({ isPossible }) => isPossible);
  const side = open
    ? (chosen ?? (first && others.length === 0 ? first.side : undefined))
    : undefined;
  const isAsking = open && !side;

  const targets = useMemo(
    () => (side ? targetsFor(graph, objects, side) : []),
    [graph, objects, side],
  );
  /** Those that "None" takes out of where they are. */
  const placed = side ? loosenable(graph, objects, side) : [];
  const link = (way: LinkSide, own: readonly Id[], other: Id | null) => {
    const { name, input } = stepFor(way, own, other, type);
    leave(session.execute(name, input).then(() => undefined));
  };
  const close = () => {
    setChosen(undefined);
    onOpenChange(false);
    giveFocusBack(() => frame.current?.querySelector('button'));
  };
  const relations: readonly MenuItem[] = sides.map((one) => ({
    kind: 'action',
    label: readingOf(one.side),
    disabled: !one.isPossible,
    run: () => {
      setChosen(one.side);
      onOpenChange(true);
    },
  }));
  return (
    <ObjectPicker
      open={side !== undefined}
      onOpenChange={(isOpen) => {
        if (!isOpen) close();
      }}
      placeholder={side ? searchTextOf(graph.schema, side, type, objects.length) : ''}
      objects={targets}
      onPick={(other) => {
        close();
        if (side) link(side, objects, other);
      }}
      {...(side &&
        placed.length > 0 && {
          onClear: () => {
            close();
            link(side, placed, null);
          },
        })}
    >
      <span className="link-to" ref={frame}>
        <Menu
          align="end"
          items={isAsking ? relations : items}
          open={isAsking || (isMenuOpen && !open)}
          onOpenChange={(isOpen) => {
            if (isAsking) {
              if (!isOpen) close();
            } else onMenuOpenChange?.(isOpen);
          }}
        >
          {children}
        </Menu>
      </span>
    </ObjectPicker>
  );
}

interface KnownSide {
  readonly side: LinkSide;
  /** Whether it leads anywhere. */
  readonly isPossible: boolean;
}

/** What all of the objects can be linked by. Relations of hidden modules are left out. */
function useSides(
  objects: readonly Id[],
  isNeeded: boolean,
): { readonly type: string; readonly sides: readonly KnownSide[] } {
  const { graph, isModuleVisible } = useVisibleModel();
  const looks = useLinkLooks();
  return useMemo(() => {
    const types = [...new Set(objects.map((id) => graph.object(id)?.type ?? ''))];
    const [only = '', ...others] = types;
    const type = others.length === 0 ? only : 'object';
    if (!isNeeded) return { type, sides: [] };
    const ofEach = others.map((one) => new Set(sidesOf(graph.schema, one, looks).map(nameOfSide)));
    const sides = sidesOf(graph.schema, only, looks)
      .filter((side) => isModuleVisible(side.relation.module))
      .filter((side) => ofEach.every((names) => names.has(nameOfSide(side))))
      .map((side) => ({
        side,
        isPossible: loosenable(graph, objects, side).length > 0 || hasTargets(graph, objects, side),
      }));
    return { type, sides };
  }, [graph, isModuleVisible, looks, objects, isNeeded]);
}
