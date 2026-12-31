import { Tooltip as Radix } from 'radix-ui';
import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { tokens } from '../tokens/values.ts';
import { classes } from './classes.ts';
import { LetsEscapeThrough } from './fading.tsx';
import { Kbd } from './kbd.tsx';

/** Once around everything: a second tooltip appears at once after the first. */
export function TooltipProvider({ children }: { readonly children: ReactNode }) {
  return <Radix.Provider delayDuration={tokens['motion.delay.tooltip']}>{children}</Radix.Provider>;
}

export interface TooltipProps {
  readonly text: string;
  readonly shortcut?: string;
  readonly side?: 'top' | 'right' | 'bottom' | 'left';
  /** One element that takes a ref. */
  readonly children: ReactElement;
  /** Asked before it opens; for texts that are shown only when they do not fit. */
  readonly isNeeded?: () => boolean;
}

/** Says what a control does, or shows a shortened text as a whole. */
export function Tooltip({ text, shortcut, side = 'bottom', children, isNeeded }: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);

  // It is gone as soon as a key is pressed.
  useEffect(() => {
    if (!isOpen) return undefined;
    const close = () => {
      setIsOpen(false);
    };
    window.addEventListener('keydown', close, true);
    return () => {
      window.removeEventListener('keydown', close, true);
    };
  }, [isOpen]);

  return (
    <Radix.Root
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open && (isNeeded?.() ?? true));
      }}
      disableHoverableContent
    >
      <Radix.Trigger asChild>{children}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          className="tooltip"
          side={side}
          sideOffset={tokens['space.2']}
          collisionPadding={tokens['space.2']}
        >
          {!isOpen && <LetsEscapeThrough />}
          {text}
          {shortcut !== undefined && <Kbd>{shortcut}</Kbd>}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

export interface ShortenedProps extends HTMLAttributes<HTMLSpanElement> {
  readonly text: string;
}

/** A text on one line. If it does not fit, it ends in "…" and the tooltip shows all of it. */
export function Shortened({ text, className, ...rest }: ShortenedProps) {
  const element = useRef<HTMLSpanElement>(null);
  return (
    <Tooltip
      text={text}
      isNeeded={() => (element.current?.scrollWidth ?? 0) > (element.current?.clientWidth ?? 0)}
    >
      <span {...rest} ref={element} className={classes('shortened', className)}>
        {text}
      </span>
    </Tooltip>
  );
}
