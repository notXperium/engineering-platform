import type { Id } from '@platform/core/model';
import { inspectorTexts } from '@platform/texts';
import { useMemo, useRef, useState } from 'react';
import { IconButton } from '../components/button.tsx';
import { ObjectPicker } from '../fields/object-picker.tsx';
import { useGraph, useSession } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { giveFocusBack } from './give-focus-back.ts';
import { linkInput, searchTextOf, targetsFor, type LinkSide } from './link-choices.ts';

export interface AddLinkProps {
  readonly object: Id;
  /** Type of the object. */
  readonly type: string;
  readonly side: LinkSide;
  /** The link is there. */
  readonly onAdded?: () => void;
}

/** The plus of a group: chooses among what this link allows, and links it (11.5). */
export function AddLink({ object, type, side, onAdded }: AddLinkProps) {
  const session = useSession();
  const graph = useGraph();
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const change = (open: boolean) => {
    setIsOpen(open);
    if (!open) giveFocusBack(() => button.current);
  };
  const objects = useMemo(
    () => (isOpen ? targetsFor(graph, [object], side) : []),
    [isOpen, graph, object, side],
  );
  const add = async (other: Id) => {
    const outcome = await session.execute('link.create', linkInput(side, object, other));
    if (outcome.ok) onAdded?.();
  };
  return (
    <ObjectPicker
      open={isOpen}
      onOpenChange={change}
      placeholder={searchTextOf(graph.schema, side, type, 1)}
      objects={objects}
      onPick={(other) => {
        change(false);
        leave(add(other));
      }}
    >
      <IconButton
        ref={button}
        small
        icon="add"
        label={inspectorTexts.addLink}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          change(!isOpen);
        }}
      />
    </ObjectPicker>
  );
}
