import { componentTexts } from '@platform/texts';
import { Toast as Radix } from 'radix-ui';
import { useEffect, useEffectEvent, useState } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { IconButton, LinkButton } from './button.tsx';

export interface ToastProps {
  readonly id: number;
  readonly kind: 'success' | 'refusal' | 'undo' | 'redo' | 'info';
  readonly text: string;
  readonly action?: { readonly label: string; readonly run: () => void };
}

const icons: Readonly<Record<ToastProps['kind'], IconName>> = {
  success: 'ok',
  refusal: 'problem',
  undo: 'undo',
  redo: 'redo',
  info: 'info',
};

export interface ToastsProps {
  /** The newest one last. */
  readonly toasts: readonly ToastProps[];
  readonly onClose: (id: number) => void;
}

/**
 * What just happened, at the bottom right. They go away by themselves, but not
 * while the pointer or the focus is on them, and never take the focus.
 */
export function Toasts({ toasts, onClose }: ToastsProps) {
  return (
    <Radix.Provider
      label={componentTexts.notifications}
      duration={tokens['motion.duration.toast']}
      swipeDirection="right"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={onClose} />
      ))}
      {/* No key of its own: F8, which the library suggests, is in no list of shortcuts. */}
      <Radix.Viewport className="toasts" hotkey={[]} label={componentTexts.notifications} />
    </Radix.Provider>
  );
}

function Toast(props: ToastProps & Pick<ToastsProps, 'onClose'>) {
  const { id, kind, text, action, onClose } = props;
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Radix.Root className={`toast toast--${kind}`} open={isOpen} onOpenChange={setIsOpen}>
      <WhenGone
        run={() => {
          if (!isOpen) onClose(id);
        }}
      />
      <Icon name={icons[kind]} />
      <Radix.Description className="toast__text">{text}</Radix.Description>
      <span className="toast__actions">
        {action && (
          <Radix.Action asChild altText={action.label}>
            <LinkButton strong label={action.label} onClick={action.run} />
          </Radix.Action>
        )}
        <Radix.Close asChild>
          <IconButton small icon="close" label={componentTexts.close} />
        </Radix.Close>
      </span>
    </Radix.Root>
  );
}

/** Closed is not gone: it still fades away. Only then it is taken out of the list. */
function WhenGone({ run }: { readonly run: () => void }) {
  const gone = useEffectEvent(run);
  useEffect(
    () => () => {
      gone();
    },
    [],
  );
  return null;
}
