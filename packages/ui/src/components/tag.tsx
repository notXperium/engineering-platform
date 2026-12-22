import { componentTexts } from '@platform/texts';
import { Icon } from '../icons/icon.tsx';

export interface TagProps {
  readonly text: string;
  /** With it, the tag ends in a cross. */
  readonly onRemove?: () => void;
}

/** A short value without a judgment, such as a discipline. Never for a state. */
export function Tag({ text, onRemove }: TagProps) {
  return (
    <span className="tag">
      {text}
      {onRemove && (
        <button
          type="button"
          className="tag__remove"
          // The field around it is one stop; there, Backspace removes the last value.
          tabIndex={-1}
          aria-label={componentTexts.remove(text)}
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}
