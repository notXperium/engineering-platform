import { componentTexts, defaultNameTexts, newText, tableTexts, valueTexts } from '@platform/texts';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { Button, IconButton } from '../components/button.tsx';
import { Dialog } from '../components/dialog.tsx';
import { TextField } from '../components/field.tsx';
import { FilterChip } from '../components/filter-chip.tsx';
import { Menu, type MenuItem } from '../components/menu.tsx';
import { Popover } from '../components/popover.tsx';
import type { Field } from '../fields/field.ts';
import { conditionValueText, needsValue, type Condition } from '../fields/value-text.ts';
import { Icon } from '../icons/icon.tsx';
import { refText } from '../messages/message-text.ts';
import type { IconName } from '../icons/icon-table.ts';
import { leave } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { ColumnList } from './column-list.tsx';
import { conditionTexts, FilterPopover } from './filter-form.tsx';
import type { TableView } from './use-table-view.ts';
import { VIEW, type ConfigChange } from './view-config.ts';

export interface ViewBarProps {
  readonly type: string;
  readonly view: TableView;
  readonly fields: readonly Field[];
  readonly fixed: readonly string[];
  readonly onNew: () => void;
  /** Undefined while nothing is looked for: only the button is there. */
  readonly search: string | undefined;
  readonly onSearch: (text: string | undefined) => void;
  readonly searchRef: Ref<HTMLInputElement & HTMLTextAreaElement>;
  /** From the field of the search back to the rows. */
  readonly onLeaveSearch: () => void;
}

/** What is shown and how, above a table (docs/design.md, 7.9 and 10.4 to 10.6). */
export function ViewBar(props: ViewBarProps) {
  const { type, view, fields, fixed, onNew, search, onSearch, searchRef, onLeaveSearch } = props;
  const { config } = view;
  const { bar, ruler, room } = useRoom();
  const [open, setOpen] = useState<'columns' | 'filter' | number>();
  const more = useRef<HTMLButtonElement>(null);
  const change = (next: ConfigChange) => {
    leave(view.change(() => next));
  };
  const setColumns = (make: (now: typeof config.columns) => typeof config.columns) => {
    leave(view.change((now) => ({ columns: make(now.columns) })));
  };
  const setFilter = (make: (now: readonly Condition[]) => readonly Condition[]) => {
    leave(view.change((now) => ({ filter: make(now.filter) })));
  };

  const groupItems: readonly MenuItem[] = [
    {
      kind: 'action',
      label: valueTexts.none,
      checked: config.group === undefined,
      run: () => {
        change({ group: undefined });
      },
    },
    { kind: 'separator' },
    ...fields.filter(canGroup).map((field): MenuItem => ({
      kind: 'action',
      label: field.name,
      checked: config.group === field.path,
      run: () => {
        change({ group: field.path });
      },
    })),
  ];

  const conditions = config.filter;
  const { chips, tools } = room(conditions.length);
  const chip = (condition: Condition, index: number) => {
    const field = fields.find(({ path }) => path === condition.field);
    return (
      <FilterPopover
        // Two conditions can be alike.
        key={index}
        fields={fields}
        condition={condition}
        open={open === index}
        onOpenChange={(isOpen) => {
          setOpen(isOpen ? index : undefined);
        }}
        onApply={(next) => {
          setFilter((now) => now.map((one, place) => (place === index ? next : one)));
        }}
        trigger={
          <FilterChip
            {...chipTexts(condition, field)}
            onRemove={() => {
              setFilter((now) => now.filter((_, place) => place !== index));
            }}
          />
        }
      />
    );
  };
  const columnList = (
    <ColumnList fields={fields} columns={config.columns} fixed={fixed} onChange={setColumns} />
  );
  const setColumnsOpen = (isOpen: boolean) => {
    setOpen(isOpen ? 'columns' : undefined);
  };
  const addFilter = (trigger: ReactElement) => (
    <FilterPopover
      fields={fields}
      open={open === 'filter'}
      onOpenChange={(isOpen) => {
        setOpen(isOpen ? 'filter' : undefined);
      }}
      onApply={(next) => {
        setFilter((now) => [...now, next]);
      }}
      trigger={trigger}
    />
  );
  const hiddenTools: readonly MenuItem[] = [
    ...(tools < 1
      ? [
          {
            kind: 'action',
            label: tableTexts.addFilter,
            run: () => {
              setOpen('filter');
            },
          } as const,
        ]
      : []),
    ...(tools < 2
      ? [{ kind: 'submenu', label: tableTexts.group, items: groupItems } as const]
      : []),
    ...(tools < 3
      ? [
          {
            kind: 'action',
            label: tableTexts.columns,
            run: () => {
              setOpen('columns');
            },
          } as const,
        ]
      : []),
  ];
  const spareAnchor = <span className="view-bar__anchor" aria-hidden="true" />;
  /** What is opened from the menu hangs on its button, and gives the focus back to it. */
  const backToMore = (isOpen: boolean) => {
    if (!isOpen) window.setTimeout(() => more.current?.focus());
  };

  return (
    <div className="view-bar view-bar--table" ref={bar}>
      <ViewMenu view={view} />
      <span className="view-bar__divider" />
      {conditions.slice(0, chips).map(chip)}
      {chips < conditions.length && (
        <Popover
          label={tableTexts.filter}
          trigger={
            <button type="button" className="chip chip--more">
              {tableTexts.moreFilters(conditions.length - chips)}
            </button>
          }
        >
          <div className="view-bar__chips">
            {conditions.slice(chips).map((condition, index) => chip(condition, chips + index))}
          </div>
        </Popover>
      )}
      {tools >= 1 && addFilter(<Button kind="subtle" icon="filter" label={tableTexts.addFilter} />)}
      <span className="view-bar__room" />
      {search === undefined ? (
        <IconButton
          icon="search"
          label={tableTexts.find}
          onClick={() => {
            onSearch('');
          }}
        />
      ) : (
        <div
          className="view-bar__search"
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key !== 'Escape' && event.key !== 'Enter' && event.key !== 'ArrowDown')
              return;
            event.preventDefault();
            if (event.key === 'Escape') onSearch(undefined);
            onLeaveSearch();
          }}
          onBlur={() => {
            if (search === '') onSearch(undefined);
          }}
        >
          <TextField
            ref={searchRef}
            label={tableTexts.find}
            hideLabel
            icon="search"
            placeholder={tableTexts.find}
            value={search}
            onEdit={onSearch}
            onCommit={onSearch}
          />
        </div>
      )}
      {tools >= 2 && (
        <Menu items={groupItems} align="end">
          <Button kind="subtle" icon="group" label={tableTexts.group} />
        </Menu>
      )}
      {tools >= 3 ? (
        <Popover
          title={tableTexts.columns}
          align="end"
          open={open === 'columns'}
          onOpenChange={setColumnsOpen}
          trigger={<Button kind="subtle" icon="columns" label={tableTexts.columns} />}
        >
          {columnList}
        </Popover>
      ) : (
        <span className="view-bar__more">
          <Menu items={hiddenTools} align="end">
            <Button ref={more} kind="subtle" icon="more" label={tableTexts.more} />
          </Menu>
          <Popover
            title={tableTexts.columns}
            align="end"
            open={open === 'columns'}
            onOpenChange={(isOpen) => {
              setColumnsOpen(isOpen);
              backToMore(isOpen);
            }}
            trigger={spareAnchor}
          >
            {columnList}
          </Popover>
          {tools < 1 && addFilter(spareAnchor)}
        </span>
      )}
      <Button icon="add" label={newText(type)} onClick={onNew} />
      <Ruler
        ref={ruler}
        name={view.current.name}
        chips={conditions.map((condition) =>
          chipTexts(
            condition,
            fields.find(({ path }) => path === condition.field),
          ),
        )}
        isSearching={search !== undefined}
        newLabel={newText(type)}
      />
    </div>
  );
}

/** Not by what is different in every object, and not by whole texts. */
const canGroup = ({ kind, path }: Field): boolean =>
  !['key', 'text', 'other', 'datetime'].includes(kind) && path !== 'title';

function chipTexts(condition: Condition, field: Field | undefined) {
  const { op, value = '' } = condition;
  return {
    field: field?.name ?? condition.field,
    condition: conditionTexts[op],
    ...(needsValue(op) && {
      value: field && op !== 'contains' ? conditionValueText(field, value) : value,
    }),
  };
}

// ----------------------------------------------------------------- the views

/** The button with the name of the view, and its menu (docs/design.md, 10.6). */
function ViewMenu({ view }: { readonly view: TableView }) {
  const { views, current } = view;
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<'new' | 'rename' | 'delete'>();
  const close = () => {
    setOpen(undefined);
    window.setTimeout(() => button.current?.focus());
  };
  const items: readonly MenuItem[] = [
    { kind: 'heading', label: tableTexts.views },
    ...views.map(({ id, name }): MenuItem => ({
      kind: 'action',
      label: name,
      checked: id === current.id,
      run: () => {
        view.choose(id);
      },
    })),
    { kind: 'separator' },
    {
      kind: 'action',
      label: tableTexts.newView,
      icon: 'add',
      run: () => {
        setOpen('new');
      },
    },
    {
      kind: 'action',
      label: tableTexts.rename,
      icon: 'edit',
      run: () => {
        setOpen('rename');
      },
    },
    {
      kind: 'action',
      label: tableTexts.deleteView,
      icon: 'trash',
      disabled: current.isFirst,
      run: () => {
        setOpen('delete');
      },
    },
  ];
  return (
    <span className="view-bar__more">
      <Menu items={items}>
        <button type="button" ref={button} className="button">
          <span className="view-bar__name">{current.name}</span>
          <Icon name="chevron-down" />
        </button>
      </Menu>
      <NamePopover
        title={tableTexts.newView}
        action={tableTexts.createView}
        name={defaultNameTexts.view}
        open={open === 'new'}
        onClose={close}
        onApply={view.create}
      />
      <NamePopover
        title={tableTexts.renameView}
        action={tableTexts.renameView}
        name={current.name}
        open={open === 'rename'}
        onClose={close}
        onApply={view.rename}
      />
      <Dialog
        open={open === 'delete'}
        onClose={close}
        title={tableTexts.deleteViewQuestion}
        action={{
          label: tableTexts.deleteView,
          danger: true,
          run: () => {
            view.remove();
            close();
          },
        }}
      >
        <p>{tableTexts.deleteViewText(current.name)}</p>
      </Dialog>
    </span>
  );
}

interface NamePopoverProps {
  readonly title: string;
  readonly action: string;
  /** Stands in the field, marked, so that typing replaces it (docs/design.md, 17.2). */
  readonly name: string;
  readonly open: boolean;
  readonly onClose: () => void;
  /** Gives back why the name was refused. */
  readonly onApply: (name: string) => Promise<string | undefined>;
}

function NamePopover({ title, open, onClose, ...form }: NamePopoverProps) {
  return (
    <Popover
      title={title}
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      trigger={<span className="view-bar__anchor" aria-hidden="true" />}
    >
      <NameForm {...form} onClose={onClose} />
    </Popover>
  );
}

function NameForm(props: Omit<NamePopoverProps, 'title' | 'open'>) {
  const { action, name: before, onClose, onApply } = props;
  const [name, setName] = useState(before);
  const [error, setError] = useState<string>();
  const apply = () => {
    if (name.trim() === '') {
      const message = { key: 'error.constraint.required', params: { field: 'title' } };
      setError(refText(message, { type: VIEW }));
      return;
    }
    onApply(name.trim())
      .then((refusal) => {
        setError(refusal);
        if (refusal === undefined) onClose();
      })
      .catch((cause: unknown) => {
        // Refusals are values; this is a mistake in the code.
        window.reportError(cause);
      });
  };
  return (
    <div
      className="filter-form"
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
        event.preventDefault();
        apply();
      }}
    >
      <TextField
        label={tableTexts.viewName}
        value={name}
        onEdit={(next) => {
          setName(next);
          setError(undefined);
        }}
        onCommit={setName}
        {...(error !== undefined && { error })}
      />
      <div className="popover__actions">
        <Button label={componentTexts.cancel} onClick={onClose} />
        <Button kind="primary" label={action} onClick={apply} />
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- little room

interface RulerProps {
  readonly ref: Ref<HTMLDivElement>;
  readonly name: string;
  readonly chips: readonly {
    readonly field: string;
    readonly condition: string;
    readonly value?: string;
  }[];
  readonly isSearching: boolean;
  readonly newLabel: string;
}

/** The parts of the bar once more, out of sight: how wide each of them wants to be. */
function Ruler({ ref, name, chips, isSearching, newLabel }: RulerProps) {
  const button = (icon: IconName, label: string) => (
    <span className="button">
      <Icon name={icon} />
      {label}
    </span>
  );
  return (
    <div className="view-bar__ruler" ref={ref} aria-hidden="true">
      <span className="button">
        <span className="view-bar__name">{name}</span>
        <Icon name="chevron-down" />
      </span>
      {button('add', newLabel)}
      <span className={isSearching ? 'view-bar__search' : 'icon-button'} />
      {button('filter', tableTexts.addFilter)}
      {button('group', tableTexts.group)}
      {button('columns', tableTexts.columns)}
      {button('more', tableTexts.more)}
      <span className="chip chip--more">{tableTexts.moreFilters(chips.length)}</span>
      {chips.map((one, index) => (
        <span className="chip" key={index}>
          <span>{one.field}</span>
          <span>{one.condition}</span>
          {one.value !== undefined && <span className="chip__value">{one.value}</span>}
          <Icon name="close" />
        </span>
      ))}
    </div>
  );
}

const GAP = tokens['space.4'];

/**
 * How many marks and tools have room (docs/design.md, 7.9, rules 5 and 6). The
 * marks give way first, then the tools from the right. 3 tools are all.
 */
export function roomFor(
  parts: readonly number[],
  available: number,
): { readonly chips: number; readonly tools: number } {
  const [name = 0, add = 0, find = 0, filter = 0, group = 0, columns = 0, more = 0, rest = 0] =
    parts;
  const chips = parts.slice(8);
  const sum = (widths: readonly number[]) => widths.reduce((all, width) => all + width + GAP, 0);
  // The line behind the name, with the distances around it.
  const always = sum([name, 1, add, find]);
  const all = sum([filter, group, columns]);
  for (let count = chips.length; count >= 0; count--) {
    const spare = count < chips.length ? [rest] : [];
    if (always + all + sum([...chips.slice(0, count), ...spare]) <= available) {
      return { chips: count, tools: 3 };
    }
  }
  const marks = sum(chips.length > 0 ? [rest, more] : [more]);
  if (always + marks + sum([filter, group]) <= available) return { chips: 0, tools: 2 };
  if (always + marks + sum([filter]) <= available) return { chips: 0, tools: 1 };
  return { chips: 0, tools: 0 };
}

function useRoom() {
  const bar = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<{ chips: number; tools: number; of: number }>();
  useEffect(() => {
    const [outer, inner] = [bar.current, ruler.current];
    if (!outer || !inner) return undefined;
    const sizes = new ResizeObserver(() => {
      const widths = [...inner.children].map((part) => part.getBoundingClientRect().width);
      const available = outer.clientWidth - 2 * tokens['space.5'] + GAP;
      setMeasured({ ...roomFor(widths, available), of: widths.length - 8 });
    });
    sizes.observe(outer);
    sizes.observe(inner);
    return () => {
      sizes.disconnect();
    };
  }, []);
  return {
    bar,
    ruler,
    /** Until it is measured, everything is there. */
    room: (count: number) => ({
      chips: measured?.of === count ? measured.chips : count,
      tools: measured?.tools ?? 3,
    }),
  };
}
