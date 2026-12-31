import { keyOf, titleOf, type Id, type ModelObject } from '@platform/core/model';
import { componentTexts, valueTexts } from '@platform/texts';
import { Popover } from 'radix-ui';
import { useId, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { classes } from '../components/classes.ts';
import { ObjectRef } from '../components/object-ref.tsx';
import { LetsEscapeThrough } from '../components/fading.tsx';
import { useOverlayRoot } from '../components/overlay-root.ts';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Icon } from '../icons/icon.tsx';
import { useSession } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { useVisibleRows } from './visible-rows.ts';

export interface ObjectPickerProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Says what is looked for: "Elements that can satisfy this requirement". */
  readonly placeholder: string;
  /**
   * Only what may be chosen, in the order in which it is shown. What was chosen
   * last, here or in another picker, stands above until something is typed.
   */
  readonly objects: readonly ModelObject[];
  readonly onPick: (id: Id) => void;
  /**
   * An entry above all others that means no object. Then nothing is marked at
   * first: Enter alone must not take anything away.
   */
  readonly onClear?: () => void;
  /** What it hangs on: one element that takes a ref. */
  readonly children: ReactElement;
}

/** Choosing an object, for a link or a reference (docs/design.md, 8.9). */
export function ObjectPicker({ children, open, onOpenChange, ...list }: ObjectPickerProps) {
  const overlayRoot = useOverlayRoot();
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Anchor asChild>{children}</Popover.Anchor>
      <Popover.Portal {...overlayRoot}>
        <Popover.Content
          className="picker"
          align="start"
          sideOffset={tokens['space.1']}
          collisionPadding={tokens['space.2']}
          aria-label={list.placeholder}
        >
          {!open && <LetsEscapeThrough />}
          <Candidates
            {...list}
            onClose={() => {
              onOpenChange(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The last one first. It belongs to this window and lasts as long as the project is open. */
const chosenLast = new WeakMap<Session, readonly Id[]>();
/** As many as can be seen at once. */
const MOST_REMEMBERED = 10;

function rememberChoice(session: Session, id: Id): void {
  const others = (chosenLast.get(session) ?? []).filter((other) => other !== id);
  chosenLast.set(session, [id, ...others].slice(0, MOST_REMEMBERED));
}

function lastChosenFirst(session: Session, objects: readonly ModelObject[]) {
  const last = (chosenLast.get(session) ?? []).flatMap(
    (id) => objects.find((object) => object.id === id) ?? [],
  );
  return last.length === 0 ? objects : [...last, ...objects.filter((one) => !last.includes(one))];
}

interface CandidatesProps extends Omit<ObjectPickerProps, 'open' | 'onOpenChange' | 'children'> {
  readonly onClose: () => void;
}

function Candidates({ placeholder, objects, onPick, onClear, onClose }: CandidatesProps) {
  const session = useSession();
  const id = useId();
  const [search, setSearch] = useState('');
  const firstMarked = (text: string) => (onClear && text.trim() === '' ? undefined : 0);
  const [marked, setMarked] = useState(() => firstMarked(''));
  const viewport = useRef<HTMLDivElement>(null);
  const wanted = search.trim().toLowerCase();
  const inOrder = wanted === '' ? lastChosenFirst(session, objects) : objects;
  const found = inOrder.filter((object) =>
    `${keyOf(object) ?? ''} ${titleOf(object) ?? ''}`.toLowerCase().includes(wanted),
  );
  const entries: readonly (ModelObject | undefined)[] =
    onClear && wanted === '' ? [undefined, ...found] : found;
  const visible = useVisibleRows({
    count: entries.length,
    viewport,
    rowHeight: tokens['size.row.md'],
  });
  const pick = (index: number) => {
    const entry = entries[index];
    if (entry) {
      rememberChoice(session, entry.id);
      onPick(entry.id);
    } else if (index < entries.length) onClear?.();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // From nowhere, the first one is next, or the last one.
      const from = marked ?? (step === 1 ? -1 : 0);
      const next = (from + step + entries.length) % Math.max(1, entries.length);
      setMarked(next);
      visible.scrollTo(next);
    } else if (event.key === 'Enter') {
      if (marked === undefined) onClose();
      else pick(marked);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      <div className="picker__search">
        <Icon name="search" />
        <input
          className="field__input"
          role="combobox"
          aria-expanded="true"
          aria-label={componentTexts.search}
          aria-controls={id}
          aria-activedescendant={
            entries.length > 0 && marked !== undefined ? `${id}-${String(marked)}` : undefined
          }
          placeholder={placeholder}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setMarked(firstMarked(event.target.value));
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      {entries.length === 0 ? (
        <p className="picker__empty">{valueTexts.noObjects}</p>
      ) : (
        <ScrollArea viewportRef={viewport} className="picker__list">
          <div role="listbox" id={id} style={{ height: visible.height }} className="picker__rows">
            {visible.rows.map(({ index, start }) => {
              const object = entries[index];
              return (
                <div
                  key={object?.id ?? ''}
                  id={`${id}-${String(index)}`}
                  role="option"
                  aria-selected={index === marked}
                  aria-setsize={entries.length}
                  aria-posinset={index + 1}
                  className={classes('picker__item', index === marked && 'picker__item--active')}
                  style={{ top: start }}
                  onClick={() => {
                    pick(index);
                  }}
                >
                  {object ? <ObjectRef object={object} /> : valueTexts.none}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </>
  );
}
