import { Popover as Radix } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { LetsEscapeThrough, useOpen, whileFading } from './fading.tsx';
import { useOverlayRoot } from './overlay-root.ts';
import { tokens } from '../tokens/values.ts';

export interface PopoverProps {
  /** The button that it hangs on and that opens it. */
  readonly trigger: ReactElement;
  readonly title?: string;
  /** Read aloud if there is no title. */
  readonly label?: string;
  readonly children: ReactNode;
  /** Buttons below, as in a dialog. */
  readonly actions?: ReactNode;
  readonly align?: 'start' | 'end';
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

/**
 * A small surface with controls. Escape and a click next to it close it; the
 * focus goes back to the button. After its action, close it with "open".
 */
export function Popover(props: PopoverProps) {
  const { trigger, title, label, children, actions, align = 'start', onOpenChange } = props;
  const [open, setOpen] = useOpen(props.open, onOpenChange);
  const overlayRoot = useOverlayRoot();
  return (
    <Radix.Root open={open} onOpenChange={setOpen}>
      <Radix.Trigger asChild>{trigger}</Radix.Trigger>
      <Radix.Portal {...overlayRoot}>
        <Radix.Content
          className="popover"
          align={align}
          sideOffset={tokens['space.1']}
          collisionPadding={tokens['space.2']}
          aria-label={title ?? label}
          {...whileFading(open)}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !open || event.defaultPrevented) return;
            // As in a dialog: a list in here is closed but still fades.
            event.preventDefault();
            setOpen(false);
          }}
        >
          {!open && <LetsEscapeThrough />}
          {title !== undefined && <h2 className="popover__title">{title}</h2>}
          {children}
          {actions !== undefined && <div className="popover__actions">{actions}</div>}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
