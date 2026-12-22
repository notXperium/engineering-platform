import type { MouseEvent, ReactNode } from 'react';
import { useSession } from '../state/context.ts';
import { ObjectMenu, type ObjectMenuProps } from './object-menu.tsx';

const objectAt = (target: EventTarget): string | undefined =>
  target instanceof Element
    ? target.closest<HTMLElement>('[data-object]')?.dataset['object']
    : undefined;

export interface ReferenceMenuProps extends Pick<ObjectMenuProps, 'carryOut'> {
  readonly children: ReactNode;
}

/**
 * The context menu of the objects that something refers to: what bears their
 * identifier as "data-object" (docs/design.md, 8.8).
 */
export function ReferenceMenu({ carryOut, children }: ReferenceMenuProps) {
  const session = useSession();
  const select = ({ target, currentTarget }: MouseEvent) => {
    const id = objectAt(target);
    if (id === undefined || !(target instanceof Element) || !currentTarget.contains(target)) return;
    // With another object, everything in the inspector is replaced, also what has
    // the focus. The panel itself stays, so the menu gives the focus back to it.
    currentTarget.closest<HTMLElement>('[data-zone]')?.focus({ preventScroll: true });
    session.select([id]);
  };
  return (
    <ObjectMenu
      kind="panel"
      isObject={(target) => objectAt(target) !== undefined}
      carryOut={carryOut}
    >
      <div className="object-menu" onContextMenu={select}>
        {children}
      </div>
    </ObjectMenu>
  );
}
