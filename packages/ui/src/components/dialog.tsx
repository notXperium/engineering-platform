import { componentTexts } from '@platform/texts';
import { Dialog as Radix } from 'radix-ui';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { createStore } from 'zustand/vanilla';
import { Button, IconButton } from './button.tsx';
import { classes } from './classes.ts';
import { LetsEscapeThrough } from './fading.tsx';
import { OverlayRootProvider } from './overlay-root.ts';

/**
 * How many dialogs lie over the window: one or none. While one does, no
 * shortcut and no menu reaches what is behind it. One that has been answered
 * and only fades away no longer counts.
 */
export const openDialogs = createStore(() => 0);

export function isDialogOpen(): boolean {
  return openDialogs.getState() > 0;
}

export interface DialogAction {
  /** Names the action: "Delete element". Never "OK" or "Yes". */
  readonly label: string;
  readonly run: () => void;
  /** Red, for what deletes or throws away. */
  readonly danger?: boolean;
  /** Off as long as a required field is empty. */
  readonly disabled?: boolean;
  readonly loading?: boolean;
}

export interface DialogProps {
  readonly open: boolean;
  /** Cancel, the cross and Escape. */
  readonly onClose: () => void;
  /** The question or the action, with the name of the object: "Delete “Mainboard”?" */
  readonly title: string;
  readonly children: ReactNode;
  /** Without one, it only tells something and has nothing but "Close". */
  readonly action?: DialogAction;
  /** Default: "Cancel" next to an action, otherwise "Close". */
  readonly closeLabel?: string;
  /** "md" for a form. */
  readonly size?: 'sm' | 'md';
}

const fields =
  'input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [role="combobox"]:not(:disabled), [role="radio"][aria-checked="true"], [role="checkbox"]:not(:disabled), [role="switch"]:not(:disabled)';

/**
 * A decision that nothing goes on without. The focus stays inside, and what
 * lies behind it does not react. The dark surface behind is an element of our
 * own: the one of the library writes a style block into the page, which the
 * content policy forbids.
 */
export function Dialog(props: DialogProps) {
  const { open, onClose, title, children, action, size = 'sm' } = props;
  const { closeLabel = action ? componentTexts.cancel : componentTexts.close } = props;
  const [content, setContent] = useState<HTMLElement | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  /** Where the focus was. The library only knows it for a dialog with a button of its own. */
  const before = useRef<Element>(null);
  const canRun = action !== undefined && !action.disabled && !action.loading;

  const takeFocus = () => {
    before.current = document.activeElement;
    const field = body.current?.querySelector<HTMLElement>(fields);
    // What deletes is never one careless key away.
    const button = action && !action.danger && canRun ? actionButton : closeButton;
    (field ?? button.current)?.focus();
  };
  const takeFocusAgain = useEffectEvent(() => {
    // Opened again while it was fading: for the library it has never been away.
    if (body.current && !before.current) takeFocus();
  });
  // Not when the last of it is gone, as the library does: the keys would be
  // lost until then, and the user can have gone on in the meantime.
  useEffect(() => {
    if (!open) return;
    takeFocusAgain();
    return () => {
      const { activeElement } = document;
      const isElsewhere =
        activeElement !== document.body && activeElement?.closest('.dialog') === null;
      if (!isElsewhere && before.current instanceof HTMLElement) before.current.focus();
      before.current = null;
    };
  }, [open]);

  return (
    <Radix.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Radix.Portal>
        <Scrim data-state={open ? 'open' : 'closed'} />
        <Radix.Content
          ref={setContent}
          className={classes('dialog', size === 'md' && 'dialog--md')}
          aria-modal="true"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            takeFocus();
          }}
          // A click next to it would throw away what stands in the form.
          onPointerDownOutside={(event) => {
            event.preventDefault();
          }}
          onInteractOutside={(event) => {
            event.preventDefault();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && open && !event.defaultPrevented) {
              // A list in here is closed but still fades, so the library left the key alone.
              event.preventDefault();
              onClose();
            }
            if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
            event.preventDefault();
            if (canRun) action.run();
          }}
        >
          {!open && <LetsEscapeThrough />}
          <div className="dialog__head">
            <Radix.Title className="dialog__title">{title}</Radix.Title>
            <IconButton icon="close" label={closeLabel} onClick={onClose} />
          </div>
          <div className="dialog__body" ref={body}>
            <OverlayRootProvider value={content}>{children}</OverlayRootProvider>
          </div>
          <div className="dialog__foot">
            <Button label={closeLabel} ref={closeButton} onClick={onClose} />
            {action && (
              <Button
                ref={actionButton}
                kind={action.danger ? 'danger' : 'primary'}
                label={action.label}
                disabled={action.disabled ?? false}
                loading={action.loading ?? false}
                onClick={action.run}
              />
            )}
          </div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

/** The dark surface behind a dialog. It is there for as long as the dialog is. */
function Scrim(props: { readonly 'data-state': 'open' | 'closed' }) {
  const isOpen = props['data-state'] === 'open';
  useEffect(() => {
    if (!isOpen) return;
    openDialogs.setState((count) => count + 1);
    return () => {
      openDialogs.setState((count) => count - 1);
    };
  }, [isOpen]);
  return (
    <div
      {...props}
      className="scrim"
      // A click on it would take the focus out of the dialog.
      onMouseDown={(event) => {
        event.preventDefault();
      }}
    />
  );
}

export interface FactListProps {
  /** "10" and "child elements" */
  readonly facts: readonly { readonly count: number; readonly text: string }[];
}

/** What an action takes along, in numbers. */
export function FactList({ facts }: FactListProps) {
  return (
    <ul className="fact-list">
      {facts.map(({ count, text }) => (
        <li key={text}>
          <span className="fact-list__number">{count}</span>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
