import { ContextMenu as RadixContext, DropdownMenu as RadixDropdown } from 'radix-ui';
import { useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { classes } from './classes.ts';
import { LetsEscapeThrough, useOpen, whileFading } from './fading.tsx';
import { useOverlayRoot } from './overlay-root.ts';

export interface MenuAction {
  readonly kind: 'action';
  readonly label: string;
  /** Runs once the menu is closed and the focus is back where it was. */
  readonly run: () => void;
  /** Runs at once when it is picked, for what must not wait until the menu is gone. */
  readonly onPick?: () => void;
  readonly icon?: IconName;
  /** As the system writes it. */
  readonly shortcut?: string;
  /** Not hidden, only switched off. */
  readonly disabled?: boolean;
  /** For an entry that is on or off. All entries of the menu then leave room for the check mark. */
  readonly checked?: boolean;
  /** Deletes something: the last entry, after a line. */
  readonly danger?: boolean;
}

export type MenuItem =
  | MenuAction
  | { readonly kind: 'separator' }
  | { readonly kind: 'heading'; readonly label: string }
  | { readonly kind: 'submenu'; readonly label: string; readonly items: readonly MenuItem[] };

/** Both kinds of menus consist of the same parts. */
type Parts = Pick<
  typeof RadixDropdown,
  'Item' | 'CheckboxItem' | 'Separator' | 'Label' | 'Sub' | 'SubTrigger' | 'SubContent' | 'Portal'
>;

interface ItemsProps {
  readonly items: readonly MenuItem[];
  readonly parts: Parts;
  readonly pick: (action: MenuAction) => void;
}

function MenuItems({ items, parts, pick }: ItemsProps) {
  const overlayRoot = useOverlayRoot();
  const hasChecks = items.some((item) => item.kind === 'action' && item.checked !== undefined);
  return items.map((item, index) => {
    if (item.kind === 'separator') {
      return <parts.Separator key={index} className="menu__separator" />;
    }
    if (item.kind === 'heading') {
      return (
        <parts.Label key={index} className="menu__label">
          {item.label}
        </parts.Label>
      );
    }
    const check = hasChecks && (
      <span className="menu__check">
        {item.kind === 'action' && item.checked && <Icon name="check" />}
      </span>
    );
    if (item.kind === 'submenu') {
      return (
        <parts.Sub key={index}>
          <parts.SubTrigger className="menu__item">
            {check}
            <span className="menu__text">{item.label}</span>
            <span className="menu__arrow">
              <Icon name="chevron-right" />
            </span>
          </parts.SubTrigger>
          <parts.Portal {...overlayRoot}>
            <parts.SubContent className="menu" collisionPadding={tokens['space.2']}>
              <MenuItems items={item.items} parts={parts} pick={pick} />
            </parts.SubContent>
          </parts.Portal>
        </parts.Sub>
      );
    }
    const shared = {
      className: classes('menu__item', item.danger && 'menu__item--danger'),
      disabled: item.disabled ?? false,
      onSelect: () => {
        pick(item);
      },
    };
    const content = (
      <>
        {check}
        {item.icon && <Icon name={item.icon} />}
        <span className="menu__text">{item.label}</span>
        {item.shortcut !== undefined && <span className="menu__shortcut">{item.shortcut}</span>}
      </>
    );
    return item.checked === undefined ? (
      <parts.Item key={index} {...shared}>
        {content}
      </parts.Item>
    ) : (
      <parts.CheckboxItem key={index} {...shared} checked={item.checked}>
        {content}
      </parts.CheckboxItem>
    );
  });
}

/**
 * Keeps the picked action until the menu has given the focus back. Without
 * "modal", because the library would then write a style block into the page,
 * which the content policy forbids.
 */
function usePicked() {
  const picked = useRef<MenuAction>(undefined);
  return {
    pick: (action: MenuAction) => {
      picked.current = action;
      action.onPick?.();
    },
    runPicked: () => {
      const action = picked.current;
      picked.current = undefined;
      // The library moves the focus right after this.
      if (action) window.setTimeout(action.run);
    },
  };
}

export interface MenuProps {
  readonly items: readonly MenuItem[];
  /** The button that opens it. */
  readonly children: ReactElement;
  readonly align?: 'start' | 'end';
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

export function Menu({ items, children, align = 'start', ...props }: MenuProps) {
  const [open, setOpen] = useOpen(props.open, props.onOpenChange);
  const { pick, runPicked } = usePicked();
  const overlayRoot = useOverlayRoot();
  const fading = whileFading(open);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <RadixDropdown.Root
      modal={false}
      open={open}
      onOpenChange={(isOpen) => {
        // Opened again before what was picked could run: it is not forgotten.
        if (isOpen) runPicked();
        setOpen(isOpen);
      }}
    >
      <RadixDropdown.Trigger asChild ref={trigger}>
        {children}
      </RadixDropdown.Trigger>
      <RadixDropdown.Portal {...overlayRoot}>
        <RadixDropdown.Content
          className="menu"
          align={align}
          sideOffset={tokens['space.1']}
          collisionPadding={tokens['space.2']}
          loop
          onInteractOutside={(event) => {
            fading.onInteractOutside(event);
            // The button opens and closes the menu on its own. It has opened a
            // menu that still faded before this is called.
            const { originalEvent } = event.detail;
            const isByButton =
              originalEvent instanceof MouseEvent &&
              originalEvent.button === 0 &&
              !originalEvent.ctrlKey &&
              trigger.current?.contains(originalEvent.target as Node);
            if (isByButton) event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            fading.onCloseAutoFocus(event);
            runPicked();
          }}
        >
          {!open && <LetsEscapeThrough />}
          <MenuItems items={items} parts={RadixDropdown} pick={pick} />
        </RadixDropdown.Content>
      </RadixDropdown.Portal>
    </RadixDropdown.Root>
  );
}

export interface ContextMenuProps {
  readonly items: readonly MenuItem[];
  /** What the menu belongs to: one element that takes a ref. */
  readonly children: ReactNode;
}

/**
 * Opens with the right button, with Shift+F10 and with the key for menus. On a
 * Mac also with a click while Ctrl is held; that one comes from the system.
 */
export function ContextMenu({ items, children }: ContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { pick, runPicked } = usePicked();
  const overlayRoot = useOverlayRoot();
  const fading = whileFading(isOpen);
  return (
    <RadixContext.Root
      modal={false}
      onOpenChange={(isNowOpen) => {
        if (isNowOpen) runPicked();
        setIsOpen(isNowOpen);
      }}
    >
      <RadixContext.Trigger asChild onKeyDown={askForMenu}>
        {children}
      </RadixContext.Trigger>
      <RadixContext.Portal {...overlayRoot}>
        <RadixContext.Content
          className="menu"
          collisionPadding={tokens['space.2']}
          loop
          onInteractOutside={fading.onInteractOutside}
          onCloseAutoFocus={(event) => {
            fading.onCloseAutoFocus(event);
            runPicked();
          }}
        >
          {!isOpen && <LetsEscapeThrough />}
          <MenuItems items={items} parts={RadixContext} pick={pick} />
        </RadixContext.Content>
      </RadixContext.Portal>
    </RadixContext.Root>
  );
}

/**
 * Elsewhere the browser turns Shift+F10 into the event for a context menu by
 * itself. On a Mac it does not, although the design has the same keys there
 * (docs/design.md, 2.5 and 14.4).
 */
function askForMenu(event: KeyboardEvent): void {
  if (event.key !== 'F10' || !event.shiftKey || event.defaultPrevented) return;
  if (!navigator.platform.startsWith('Mac')) return;
  event.preventDefault();
  const { target } = event;
  if (!(target instanceof Element)) return;
  // Where the browser puts it elsewhere: at the element with the focus.
  const { left, bottom } = target.getBoundingClientRect();
  target.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: left,
      clientY: bottom,
    }),
  );
}
