import {
  keyOf,
  ROOT_TYPE,
  titleOf,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { newText, pageTexts, tableTexts, valueTexts } from '@platform/texts';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { AppActionId } from '../actions/app-actions.ts';
import { Button } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { ObjectRef } from '../components/object-ref.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { ObjectMenu } from '../context-menu/object-menu.tsx';
import { fieldsOf } from '../fields/field.ts';
import { FieldInput, type FieldEndedBy } from '../fields/field-input.tsx';
import { useVisibleRows } from '../fields/visible-rows.ts';
import { Icon } from '../icons/icon.tsx';
import { useAction, useApp, useGraph, useSelection, useSession } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { objectArea } from '../window/reach.ts';
import { CursorTooltip } from './cursor-tooltip.tsx';
import {
  canMove,
  canTakeOut,
  NOT_PLACED,
  parentsOf,
  treeLines,
  type TreeLine,
} from './tree-rows.ts';

interface Command {
  readonly name: string;
  readonly input: JsonValue;
}

export interface StructureTreeProps {
  /** Elements without a parent, except the device. The module knows the rule. */
  readonly unplaced: readonly ModelObject[];
  /** null: out of its place, into none. */
  readonly move: (id: Id, parent: Id | null) => Command;
  readonly create: (title: string) => Command;
  readonly newAction: AppActionId;
}

const ROW = tokens['size.row.md'];
const NEW = 'new';
/** A row is pulled only when the pointer has moved this far; less is a click. */
const PULL = tokens['space.2'];

/** Which elements are closed belongs to this window; it lasts as long as the project is open. */
const remembered = new WeakMap<Session, ReadonlySet<Id>>();

/** What is on its way to another parent. */
interface Carried {
  readonly id: Id;
  /** With the keys, the cursor is the target; with the pointer, what lies under it. */
  readonly by: 'keys' | 'pointer';
  /** An element, or `NOT_PLACED`: the group of those that nobody has placed. */
  readonly target?: Id | undefined;
}

/** What contains what, and a way to change it (docs/design.md, 10.8). */
export function StructureTree({ unplaced, move, create, newAction }: StructureTreeProps) {
  const app = useApp();
  const session = useSession();
  const graph = useGraph();
  const selection = useSelection();
  const treeId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [closed, setClosedState] = useState(() => remembered.get(session) ?? new Set<Id>());
  const setClosed = (make: (now: ReadonlySet<Id>) => ReadonlySet<Id>) => {
    const next = make(closed);
    remembered.set(session, next);
    setClosedState(next);
  };
  const [cursor, setCursor] = useState<{ readonly row: Id; readonly selection: readonly Id[] }>();
  const [carried, setCarried] = useState<Carried>();
  /** The title that is a field: of an element, or of a new one. */
  const [editing, setEditing] = useState<{ readonly row: string; readonly sentence?: string }>();
  const [hasKeys, setHasKeys] = useState(false);
  const anchor = useRef<Id>(undefined);
  const lastPlace = useRef(0);
  const pull = useRef<{ readonly id: Id; readonly y: number } | undefined>(undefined);
  const wasPulled = useRef(false);

  const isNew = editing?.row === NEW;
  // What is pulled can also be taken out of its place. For that the group is there.
  const isTaking = carried?.by === 'pointer' && canTakeOut(graph, carried.id);
  const lines = useMemo(
    () => treeLines(graph, unplaced, closed, isNew || isTaking),
    [graph, unplaced, closed, isNew, isTaking],
  );
  const places = useMemo(
    () => new Map(lines.map((line, index) => [line.key, index] as const)),
    [lines],
  );
  const selected = useMemo(() => new Set(selection), [selection]);
  const { schema, project } = graph;
  const titleField = useMemo(
    () => fieldsOf({ schema, project }, ROOT_TYPE).find(({ path }) => path === 'title'),
    [schema, project],
  );

  const isMoved = cursor !== undefined && cursor.selection !== selection;
  const row = cursor && !isMoved ? cursor.row : selection.find((id) => places.has(id));
  const place = row === undefined ? undefined : places.get(row);
  const line = place === undefined ? undefined : lines[place];
  const count = lines.length + (isNew ? 1 : 0);
  const visible = useVisibleRows({ count, viewport, rowHeight: ROW });
  const { scrollTo } = visible;

  const latest = useRef({ place, graph });
  useLayoutEffect(() => {
    latest.current = { place, graph };
    if (place !== undefined) lastPlace.current = place;
  });
  useEffect(() => {
    if (latest.current.place !== undefined) scrollTo(latest.current.place);
  }, [row, scrollTo]);
  useEffect(() => {
    if (isNew) scrollTo(count - 1);
  }, [isNew, count, scrollTo]);

  // An element that was selected elsewhere can lie in one that is closed.
  const [onlySelected] = selection.length === 1 ? selection : [];
  useEffect(() => {
    if (onlySelected === undefined || !latest.current.graph.object(onlySelected)) return;
    const parents = parentsOf(latest.current.graph, onlySelected);
    setClosedState((now) =>
      parents.some((id) => now.has(id))
        ? new Set([...now].filter((id) => !parents.includes(id)))
        : now,
    );
  }, [onlySelected]);

  const focus = () => {
    viewport.current?.focus({ preventScroll: true });
  };
  const open = (id: Id, isOpen: boolean) => {
    setClosed((now) => new Set(isOpen ? [...now].filter((one) => one !== id) : [...now, id]));
  };
  const select = (ids: readonly Id[], to: Id) => {
    session.select(ids);
    setCursor({ row: to, selection: ids });
  };
  const goTo = (id: Id, extend = false) => {
    const from = extend && anchor.current !== undefined ? places.get(anchor.current) : undefined;
    const to = places.get(id);
    if (from === undefined || to === undefined) {
      anchor.current = id;
      select([id], id);
      return;
    }
    const between = lines.slice(Math.min(from, to), Math.max(from, to) + 1);
    select(
      between.flatMap((one) => (one.kind === 'element' ? [one.key] : [])),
      id,
    );
  };
  const show = (id: Id) => {
    goTo(id);
    session.frame.setState({ inspector: true });
    // It may only now come onto the screen.
    window.setTimeout(() => {
      app.zones.focus('inspector');
    });
  };

  const put = async (id: Id, parent: Id | null) => {
    setCarried(undefined);
    if ((parentsOf(graph, id)[0] ?? null) === parent) return;
    const { name, input } = move(id, parent);
    const outcome = await session.execute(name, input);
    if (!outcome.ok) return;
    if (parent !== null) open(parent, true);
    anchor.current = id;
    select([id], id);
  };

  // ------------------------------------------------------------------- titles

  const startNew = () => {
    setCarried(undefined);
    setEditing({ row: NEW });
  };
  useAction(newAction, { run: startNew });
  const isOne = selection.length === 1 && line?.kind === 'element' && selected.has(line.key);
  useAction('object.rename', {
    enabled: isOne,
    run: () => {
      if (row !== undefined) setEditing({ row });
    },
  });
  const isBusy = useRef(false);
  const nameOf = (id: string) => {
    const element = graph.object(id);
    return element && titleOf(element);
  };
  const save = async (now: string, value: JsonValue | null | undefined, by: FieldEndedBy) => {
    if (isBusy.current) return;
    if (value !== undefined) {
      const command =
        now === NEW
          ? create(typeof value === 'string' ? value : '')
          : { name: 'object.update', input: { id: now, patch: { title: value } } };
      isBusy.current = true;
      const outcome = await session.execute(command.name, command.input, ['title']);
      isBusy.current = false;
      if (!outcome.ok) {
        const sentence = outcome.atFields['title'];
        if (by === 'gone' && sentence !== undefined) {
          const text =
            now === NEW
              ? tableTexts.notCreated(ROOT_TYPE, sentence)
              : valueTexts.notChanged(titleField?.name ?? '', sentence, nameOf(now));
          app.messages.toast({ kind: 'refusal', text });
        }
        setEditing((one) =>
          one?.row === now ? { row: now, ...(sentence !== undefined && { sentence }) } : one,
        );
        return;
      }
      if (now === NEW) {
        const { id } = outcome.result as { readonly id: Id };
        anchor.current = id;
        select([id], id);
      }
    }
    setEditing((one) => (one?.row === now ? undefined : one));
    if (by !== 'leave' && by !== 'gone') focus();
  };
  const input = (value: JsonValue | undefined) =>
    titleField &&
    editing && (
      <span
        className={classes('tree__field', editing.sentence !== undefined && 'tree__field--error')}
      >
        <FieldInput
          field={titleField}
          objectName={nameOf(editing.row)}
          value={value}
          errorId={editing.sentence === undefined ? undefined : `${treeId}-why`}
          onFinish={(by, next) => {
            leave(save(editing.row, next, by));
          }}
          onCancel={() => {
            setEditing(undefined);
            focus();
          }}
          onProblem={(sentence) => {
            setEditing({ row: editing.row, ...(sentence !== undefined && { sentence }) });
          }}
        />
        {editing.sentence !== undefined && (
          <span className="table__cell-message" id={`${treeId}-why`} role="alert">
            <Icon name="problem" />
            {editing.sentence}
          </span>
        )}
      </span>
    );

  // ------------------------------------------------------------- the keyboard

  /** The next element from here on; the heading is none. */
  const elementFrom = (at: number, step: 1 | -1): Id | undefined => {
    for (let index = at; index >= 0 && index < lines.length; index += step) {
      const one = lines[index];
      if (one?.kind === 'element') return one.key;
    }
    return undefined;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget || event.nativeEvent.isComposing) return;
    setHasKeys(true);
    const { key, shiftKey, altKey } = event;
    const main = app.system === 'mac' ? event.metaKey : event.ctrlKey;
    const isPlain = !(event.metaKey || event.ctrlKey || altKey);
    const letter = main && !altKey && !shiftKey ? key.toLowerCase() : undefined;
    const take = () => {
      event.preventDefault();
    };
    const to = (id: Id | undefined) => {
      if (id === undefined) return;
      // On the way to another parent, the selection stays with what is carried.
      if (carried) {
        setCarried({ ...carried, target: id });
        setCursor({ row: id, selection });
      } else goTo(id, shiftKey);
    };
    const page = Math.max(1, Math.floor((viewport.current?.clientHeight ?? 0) / ROW) - 1);
    const element = line?.kind === 'element' ? line : undefined;

    if (isPlain && (key === 'ArrowDown' || key === 'ArrowUp')) {
      take();
      const step = key === 'ArrowDown' ? 1 : -1;
      if (place === undefined) {
        to(elementFrom(Math.min(cursor ? lastPlace.current : 0, lines.length - 1), -1));
      } else to(elementFrom(place + step, step));
    } else if (isPlain && (key === 'PageDown' || key === 'PageUp')) {
      take();
      const step = key === 'PageDown' ? 1 : -1;
      const at = Math.max(0, Math.min((place ?? 0) + step * page, lines.length - 1));
      to(elementFrom(at, step) ?? elementFrom(at, step === 1 ? -1 : 1));
    } else if (isPlain && (key === 'Home' || key === 'End')) {
      take();
      to(key === 'Home' ? elementFrom(0, 1) : elementFrom(lines.length - 1, -1));
    } else if (isPlain && !shiftKey && key === 'ArrowRight' && element) {
      take();
      if (element.children > 0 && !element.isOpen) open(element.key, true);
      else if (element.isOpen && place !== undefined) to(elementFrom(place + 1, 1));
    } else if (isPlain && !shiftKey && key === 'ArrowLeft' && element) {
      take();
      if (element.isOpen) open(element.key, false);
      else to(parentsOf(graph, element.key)[0]);
    } else if (isPlain && !shiftKey && key === 'Enter' && element && !carried) {
      take();
      show(element.key);
    } else if (isPlain && key === 'Escape' && carried) {
      take();
      setCarried(undefined);
      goTo(carried.id);
    } else if (letter === 'a') {
      take();
      const ids = lines.flatMap((one) => (one.kind === 'element' ? [one.key] : []));
      select(ids, row ?? ids[0] ?? '');
    } else if (letter === 'x' && element && element.key !== project.root) {
      take();
      goTo(element.key);
      setCarried({ id: element.key, by: 'keys' });
    } else if (letter === 'v' && carried?.by === 'keys' && row !== undefined) {
      take();
      leave(put(carried.id, row));
    }
  };

  // -------------------------------------------------------------- the pointer

  const targetAt = (event: PointerEvent): Id | undefined => {
    const under = document.elementFromPoint(event.clientX, event.clientY);
    if (!under || !viewport.current?.contains(under)) return undefined;
    const row = under.closest<HTMLElement>('.tree__row');
    // As long as the group has nothing in it, all the free place below belongs to it.
    if (!row) return unplaced.length === 0 ? NOT_PLACED : undefined;
    return row.dataset['row'] ?? NOT_PLACED;
  };
  const isPossible = (id: Id, target: Id): boolean =>
    target === NOT_PLACED ? canTakeOut(graph, id) : canMove(graph, id, target);
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const { current } = pull;
    if (!current) return;
    if (!wasPulled.current && Math.abs(event.clientY - current.y) < PULL) return;
    if (!wasPulled.current) event.currentTarget.setPointerCapture(event.pointerId);
    wasPulled.current = true;
    setCarried({ id: current.id, by: 'pointer', target: targetAt(event) });
    // Near the edge, the tree moves on.
    const { top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientY < top + ROW) event.currentTarget.scrollBy({ top: -ROW });
    else if (event.clientY > bottom - ROW) event.currentTarget.scrollBy({ top: ROW });
  };
  const endPull = (event: PointerEvent<HTMLElement>, isDropped: boolean) => {
    pull.current = undefined;
    if (carried?.by !== 'pointer') return;
    const target = isDropped ? targetAt(event) : undefined;
    // A target that is not possible was never marked, and nothing happens on it.
    if (target !== undefined && isPossible(carried.id, target)) {
      leave(put(carried.id, target === NOT_PLACED ? null : target));
    } else setCarried(undefined);
  };

  const activeRow = row !== undefined && place !== undefined ? `${treeId}-${row}` : undefined;
  const isTarget = (target: Id): boolean =>
    carried?.target === target && isPossible(carried.id, target);

  return (
    <ObjectMenu isObject={(target) => target.closest('[role="treeitem"]') !== null}>
      <div className="view-bar">
        <span className="view-bar__room" />
        <Button icon="add" label={newText(ROOT_TYPE)} onClick={startNew} />
      </div>
      <ScrollArea
        {...objectArea(...(line?.kind === 'element' ? ['object.delete', 'object.rename'] : []))}
        viewportRef={viewport}
        className={classes(
          'tree',
          hasKeys && 'tree--keys',
          row === undefined && 'tree--without-cursor',
        )}
        role="tree"
        tabIndex={0}
        aria-label={pageTexts['page.structure']}
        aria-multiselectable="true"
        aria-activedescendant={activeRow}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          wasPulled.current = false;
          if (event.button !== 0 || !(event.target instanceof Element)) return;
          if (event.target.closest('.tree__toggle, .tree__field, .scrollbar')) return;
          const id = event.target.closest<HTMLElement>('[role="treeitem"]')?.dataset['row'];
          if (id !== undefined && id !== project.root) pull.current = { id, y: event.clientY };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => {
          endPull(event, true);
        }}
        onPointerCancel={(event) => {
          endPull(event, false);
        }}
        onClick={(event) => {
          setHasKeys(false);
          if (wasPulled.current || !(event.target instanceof Element)) return;
          if (event.target.closest('.tree__field')) return;
          const id = event.target.closest<HTMLElement>('[role="treeitem"]')?.dataset['row'];
          const hit = lines[places.get(id ?? '') ?? -1];
          if (hit?.kind !== 'element') return;
          if (event.target.closest('.tree__toggle')) {
            if (hit.children > 0) open(hit.key, !hit.isOpen);
            return;
          }
          setCarried(undefined);
          if (app.system === 'mac' ? event.metaKey : event.ctrlKey) {
            anchor.current = hit.key;
            const others = selection.filter((one) => one !== hit.key);
            select(selected.has(hit.key) ? others : [...selection, hit.key], hit.key);
          } else goTo(hit.key, event.shiftKey);
        }}
        onContextMenu={(event) => {
          if (!(event.target instanceof Element)) return;
          const id = event.target.closest<HTMLElement>('[role="treeitem"]')?.dataset['row'];
          if (id !== undefined && !selected.has(id)) goTo(id);
        }}
      >
        <div className="tree__rows" style={{ height: visible.height }}>
          {visible.rows.map(({ index, start }) => {
            const one = lines[index];
            if (!one) {
              return (
                <div key={NEW} className="tree__row" style={{ top: start }}>
                  <span className="tree__toggle" />
                  <Icon name="unplaced" />
                  {input(undefined)}
                </div>
              );
            }
            if (one.kind === 'heading') {
              return (
                <div
                  key={NOT_PLACED}
                  role="none"
                  className={classes(
                    'tree__row tree__row--heading',
                    isTarget(NOT_PLACED) && 'tree__row--drop-target',
                  )}
                  style={{ top: start }}
                >
                  <span className="table__group-title">{tableTexts.notPlaced}</span>
                  <span className="table__group-count">{one.count}</span>
                </div>
              );
            }
            return (
              <TreeRow
                key={one.key}
                id={`${treeId}-${one.key}`}
                line={one}
                top={start}
                isSelected={selected.has(one.key)}
                isCursor={one.key === row}
                isCarried={carried?.id === one.key}
                isTarget={isTarget(one.key)}
                field={editing?.row === one.key ? input(one.element.title) : undefined}
              />
            );
          })}
        </div>
      </ScrollArea>
      <CursorTooltip target={activeRow} isOn={hasKeys && !editing} />
    </ObjectMenu>
  );
}

interface TreeRowProps {
  readonly id: string;
  readonly line: Extract<TreeLine, { kind: 'element' }>;
  readonly top: number;
  readonly isSelected: boolean;
  readonly isCursor: boolean;
  readonly isCarried: boolean;
  readonly isTarget: boolean;
  /** In the place of the title while that is edited. */
  readonly field: React.ReactNode;
}

function TreeRow(props: TreeRowProps) {
  const { id, line, top, isSelected, isCursor, isCarried, isTarget, field } = props;
  const { element, level, children, isOpen, isPlaced, position, siblings } = line;
  return (
    <div
      id={id}
      role="treeitem"
      aria-level={level + 1}
      aria-selected={isSelected}
      aria-expanded={children > 0 ? isOpen : undefined}
      aria-posinset={position}
      aria-setsize={siblings}
      data-row={element.id}
      className={classes(
        'tree__row',
        isSelected && 'tree__row--selected',
        isCursor && 'tree__row--focus',
        isCarried && 'tree__row--dragging',
        isTarget && 'tree__row--drop-target',
      )}
      style={{ top, '--tree-level': level } as CSSProperties}
    >
      <span className="tree__toggle">
        {children > 0 && <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} />}
      </span>
      {isPlaced && field === undefined ? (
        <ObjectRef object={element} />
      ) : (
        <span className="objref">
          <Icon name={isPlaced ? 'element' : 'unplaced'} />
          <span className="key">{keyOf(element)}</span>
          {field ?? <Shortened text={titleOf(element) ?? ''} className="objref__title" />}
        </span>
      )}
      {children > 0 && <span className="tree__count">{children}</span>}
    </div>
  );
}
