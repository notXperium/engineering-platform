import type { Id } from '@platform/core/model';
import { inspectorTexts } from '@platform/texts';
import { useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { IconButton } from '../components/button.tsx';
import { Menu, type MenuItem } from '../components/menu.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import type { App } from '../state/app.ts';
import { useStandingAction } from '../delete/use-standing-action.ts';
import { useApp } from '../state/context.ts';
import { LinkTo } from './link-to.tsx';

interface HeadProps {
  /** Of the type of what is selected. */
  readonly icon: IconName | undefined;
  /** Next to the icon: the key, or how many objects are selected. */
  readonly name: ReactNode;
  readonly menu: ReactNode;
  /** The title, and below it the state. */
  readonly children: ReactNode;
}

/** Stays where it is while everything below it scrolls (docs/design.md, 11.1). */
export function InspectorHead({ icon, name, menu, children }: HeadProps) {
  return (
    <div className="insp-head">
      <div className="insp-head__line">
        {icon && <Icon name={icon} />}
        {name}
        <span className="insp-head__more">{menu}</span>
      </div>
      {children}
    </div>
  );
}

const moreButton = <IconButton icon="more" label={inspectorTexts.moreActions} />;

/** For what cannot be linked. */
export function MoreActions({ items }: { readonly items: (app: App) => readonly MenuItem[] }) {
  const app = useApp();
  // An action is registered, switched on or off.
  useStore(app.actions.store);
  return (
    <Menu align="end" items={items(app)}>
      {moreButton}
    </Menu>
  );
}

export interface ObjectActionsProps {
  readonly objects: readonly Id[];
  readonly isLinking: boolean;
  readonly onLinkingChange: (isLinking: boolean) => void;
  readonly items: (app: App) => readonly MenuItem[];
}

/** The same button for objects: "Link to" hangs on it as well. */
export function ObjectActions(props: ObjectActionsProps) {
  const { objects, isLinking, onLinkingChange, items } = props;
  const app = useApp();
  useStore(app.actions.store);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // In the graph, "Link to" opens at the box, not in here.
  useStandingAction('object.link-to', {
    run: () => {
      onLinkingChange(true);
    },
  });
  return (
    <LinkTo
      objects={objects}
      open={isLinking}
      onOpenChange={onLinkingChange}
      items={items(app)}
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
    >
      {moreButton}
    </LinkTo>
  );
}
