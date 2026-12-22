import { keyOf, titleOf, type Id, type ModelObject } from '@platform/core/model';
import { componentTexts, pickerTexts } from '@platform/texts';
import { Popover } from 'radix-ui';
import { useId, useState, type KeyboardEvent, type ReactElement } from 'react';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { ObjectRef } from './object-ref.tsx';
import { useOverlayRoot } from './overlay-root.ts';
import { ScrollArea } from './scroll-area.tsx';

export interface PickerProps {
  /** Only what is allowed. Objects of hidden modules are not among them. */
  readonly objects: readonly ModelObject[];
  /** Says what is looked for: "Elements that this link allows". */
  readonly placeholder: string;
  /** What was chosen before, the last one first. It stands at the top until something is typed. */
  readonly recent?: readonly Id[];
  readonly onPick: (id: Id) => void;
  /** Escape, a click somewhere else, and after a choice. */
  readonly onClose: () => void;
  /** The element that it hangs on. */
  readonly children: ReactElement;
}

/** More rows than this are found by typing; nobody scrolls through them. */
const MOST_ROWS = 200;

/** The choice of an object to link to (docs/design.md, section 8.9). Open as long as it is there. */
export function Picker(props: PickerProps) {
  const { objects, placeholder, recent = [], onPick, onClose, children } = props;
  const overlayRoot = useOverlayRoot();
  const id = useId();
  const [search, setSearch] = useState('');
  const [marked, setMarked] = useState<Id>();

  const wanted = search.trim().toLowerCase();
  const found = inOrder(objects, wanted === '' ? recent : []).filter((object) =>
    [keyOf(object), titleOf(object)].some((text) => text?.toLowerCase().includes(wanted)),
  );
  const shown = found.slice(0, MOST_ROWS);
  const current = shown.find((object) => object.id === marked) ?? shown[0];
  const rowId = (object: ModelObject) => `${id}-${object.id}`;

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step !== undefined && current) {
      const next = shown[(shown.indexOf(current) + step + shown.length) % shown.length];
      if (next) {
        setMarked(next.id);
        document.getElementById(rowId(next))?.scrollIntoView({ block: 'nearest' });
      }
    } else if (event.key === 'Enter') {
      if (current) onPick(current.id);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <Popover.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Popover.Anchor asChild>{children}</Popover.Anchor>
      <Popover.Portal {...overlayRoot}>
        <Popover.Content
          className="picker"
          align="start"
          sideOffset={tokens['space.1']}
          collisionPadding={tokens['space.2']}
          aria-label={placeholder}
        >
          <div className="picker__search">
            <Icon name="search" />
            <input
              className="field__input"
              role="combobox"
              aria-label={componentTexts.search}
              aria-expanded
              aria-controls={id}
              {...(current && { 'aria-activedescendant': rowId(current) })}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              onKeyDown={onKeyDown}
            />
          </div>
          {shown.length === 0 ? (
            <p className="picker__empty">{pickerTexts.noMatch}</p>
          ) : (
            <ScrollArea className="picker__scroll">
              <div className="picker__list" role="listbox" id={id} aria-label={placeholder}>
                {shown.map((object) => (
                  <div
                    key={object.id}
                    id={rowId(object)}
                    role="option"
                    aria-selected={object === current}
                    className="picker__item"
                    onClick={() => {
                      onPick(object.id);
                    }}
                  >
                    <ObjectRef object={object} />
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

const byKey = new Intl.Collator('en', { numeric: true });

/** The recent ones, then all others by type and key. */
function inOrder(objects: readonly ModelObject[], recent: readonly Id[]): readonly ModelObject[] {
  const place = ({ id }: ModelObject) => {
    const at = recent.indexOf(id);
    return at < 0 ? recent.length : at;
  };
  const nameOf = (object: ModelObject) => keyOf(object) ?? titleOf(object) ?? '';
  return objects.toSorted(
    (a, b) =>
      place(a) - place(b) || byKey.compare(a.type, b.type) || byKey.compare(nameOf(a), nameOf(b)),
  );
}
