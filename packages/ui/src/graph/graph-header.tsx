// The head of the graph view (docs/design.md, section 9.11).

import { ROOT_TYPE, STRUCTURE_RELATION, titleOf } from '@platform/core/model';
import {
  actionTexts,
  choiceTexts,
  componentTexts,
  defaultNameTexts,
  fieldTexts,
  graphTexts,
  relationTexts,
} from '@platform/texts';
import { useViewportStore } from '@xyflow/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { shortcutText } from '../actions/shortcuts.ts';
import type { AppActionId } from '../actions/app-actions.ts';
import { Button, IconButton } from '../components/button.tsx';
import { Dialog } from '../components/dialog.tsx';
import { Menu, type MenuItem } from '../components/menu.tsx';
import { objectIcon } from '../components/object-ref.tsx';
import { Popover } from '../components/popover.tsx';
import { Checkbox } from '../components/toggles.tsx';
import { Spinner } from '../components/waiting.tsx';
import { Icon } from '../icons/icon.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { useActionState, useApp, useGraph } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { useEditor, useEditorState } from './editor-context.ts';
import type { Layer } from './structure.ts';

export interface GraphHeaderProps {
  /** Names of the layers, by their id. */
  readonly layerTitle: (id: string) => string;
}

export function GraphHeader({ layerTitle }: GraphHeaderProps) {
  const layers = useEditorState((state) => state.layers);
  const isSearching = useEditorState(({ search }) => search !== undefined);
  const isArranging = useEditorState(({ arrangement }) => arrangement?.kind === 'running');
  const name = useEditorState(({ settings }) => settings.title);
  const content = `${String(isSearching)} ${String(isArranging)} ${name ?? ''}`;
  const { bar, folded } = useFolding(content);
  const has = (part: Foldable) => !folded.includes(part);
  return (
    <div className="view-bar g-header" ref={bar}>
      <ViewMenu />
      <span className="g-header__divider" />
      {has('layers') && (
        <>
          <span className="g-header__word">{graphTexts.layers}</span>
          {layers.map((layer) => (
            <LayerButton key={layer.id} layer={layer} title={layerTitle(layer.id)} />
          ))}
          <span className="g-header__divider" />
        </>
      )}
      <FilterButton />
      <span className="g-header__space" />
      {isSearching && <SearchField />}
      {!isSearching && has('find') && (
        <ActionIcon id="edit.find" icon="search" label={graphTexts.find} />
      )}
      <ArrangeButton isNarrow={!has('tools')} />
      {has('tools') && <ZoomButtons />}
      {folded.length > 0 && <MoreMenu folded={folded} layerTitle={layerTitle} />}
    </div>
  );
}

/** What goes into the menu "More" when the row is full, first what stands furthest right. */
const foldable = ['tools', 'find', 'layers'] as const;
type Foldable = (typeof foldable)[number];

/**
 * How much of the row has to go into the menu so that the rest fits (section
 * 7.9, rule 6). `content` says what else changes the width of the row.
 */
function useFolding(content: string) {
  const bar = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  /** How wide the row was with this much in the menu, when that was too wide. */
  const needed = useRef<readonly number[]>([]);
  useLayoutEffect(() => {
    needed.current = [];
  }, [content]);
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return undefined;
    const measure = () => {
      const { scrollWidth, clientWidth } = element;
      if (scrollWidth > clientWidth && count < foldable.length) {
        needed.current = [...needed.current.slice(0, count), scrollWidth];
        setCount(count + 1);
      } else if (count > 0 && (needed.current[count - 1] ?? 0) <= clientWidth) {
        setCount(count - 1);
      }
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => {
      sizes.disconnect();
    };
  }, [count, content]);
  return { bar, folded: foldable.slice(0, count) };
}

// --------------------------------------------------------------- stored views

function ViewMenu() {
  const editor = useEditor();
  const views = useEditorState((state) => state.views);
  const settings = useEditorState((state) => state.settings);
  const isNaming = useEditorState(
    ({ naming }) => naming !== undefined && naming.id === settings.id,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const name = settings.title ?? defaultNameTexts.firstGraph;
  if (isNaming && settings.id !== undefined) return <ViewName id={settings.id} value={name} />;

  const { id: current } = settings;
  const isFirst = current === undefined || current === views[0]?.id;
  const items: readonly MenuItem[] = [
    { kind: 'heading', label: graphTexts.views },
    ...(views.length === 0
      ? [{ kind: 'action', label: name, checked: true, run: () => undefined } as const]
      : views.map((view): MenuItem => ({
          kind: 'action',
          label: titleOf(view) ?? '',
          checked: view.id === current,
          run: () => {
            editor.showView(view.id);
          },
        }))),
    { kind: 'separator' },
    {
      kind: 'action',
      label: graphTexts.newView,
      icon: 'add',
      run: () => {
        leave(editor.createView());
      },
    },
    {
      kind: 'action',
      label: graphTexts.renameView,
      icon: 'edit',
      disabled: current === undefined,
      run: () => {
        if (current !== undefined) editor.startNaming(current);
      },
    },
    {
      kind: 'action',
      label: graphTexts.deleteView,
      icon: 'trash',
      disabled: isFirst,
      run: () => {
        setIsDeleting(true);
      },
    },
  ];
  return (
    <>
      <Menu items={items}>
        <button type="button" className="button g-header__view">
          <span className="shortened">{name}</span>
          <Icon name="chevron-down" />
        </button>
      </Menu>
      <Dialog
        open={isDeleting}
        onClose={() => {
          setIsDeleting(false);
        }}
        title={graphTexts.deleteViewTitle}
        action={{
          label: graphTexts.deleteView,
          danger: true,
          run: () => {
            setIsDeleting(false);
            leave(editor.deleteView());
          },
        }}
      >
        <p>{graphTexts.deleteViewText(name)}</p>
      </Dialog>
    </>
  );
}

/** The name of the view, in the place of its button. A new view begins like this. */
function ViewName({ id, value }: { readonly id: string; readonly value: string }) {
  const editor = useEditor();
  const error = useEditorState(({ naming }) => (naming?.id === id ? naming.error : undefined));
  const [text, setText] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    // A menu gives the focus back first.
    const later = requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.select();
    });
    return () => {
      cancelAnimationFrame(later);
    };
  }, []);
  return (
    <span className="field g-header__view" data-invalid={error !== undefined || undefined}>
      <input
        ref={input}
        className="field__input"
        aria-label={fieldTexts.view.title}
        aria-invalid={error !== undefined}
        // It would be lost if the project were closed now (state/leaving.ts).
        data-refused-input={error === undefined ? undefined : ''}
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        onBlur={() => {
          // Another application came to the front; the user comes back to it.
          if (!document.hasFocus()) return;
          leave(editor.submitName(text === '' ? value : text));
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Enter') leave(editor.submitName(text === '' ? value : text));
          if (event.key !== 'Escape') return;
          event.preventDefault();
          editor.cancelNaming();
        }}
      />
    </span>
  );
}

// ---------------------------------------------------------- layers and filter

function LayerButton({ layer, title }: { readonly layer: Layer; readonly title: string }) {
  const editor = useEditor();
  const isOn = useEditorState(({ settings }) => settings.layers.has(layer.id));
  const [type = ''] = layer.types;
  return (
    <Button
      label={title}
      icon={objectIcon({ id: '', type }) satisfies IconName}
      pressed={isOn}
      onClick={() => {
        leave(editor.toggleLayer(layer.id));
      }}
    />
  );
}

const disciplineTexts: Readonly<Record<string, string>> = choiceTexts.element['props.disciplines'];

function FilterButton() {
  const editor = useEditor();
  const graph = useGraph();
  const settings = useEditorState((state) => state.settings);
  const layers = useEditorState((state) => state.layers);
  const ends = useEditorState(({ structure }) => structure.interfaces.ends);
  const { relations, disciplines } = settings;
  const isOn = relations !== undefined || disciplines !== undefined;
  /** Those that a graph can draw, in the order of the schema. */
  const drawn = graph.schema.relations
    .map(({ id }) => id)
    .filter((id) => id !== STRUCTURE_RELATION)
    .filter(
      (id) =>
        id === ends ||
        graph.schema.relations.some(
          (relation) => relation.id === id && isBetweenBoxes(relation, layers),
        ),
    );
  const toggle = (set: ReadonlySet<string> | undefined, all: readonly string[], id: string) =>
    all.filter((one) => (one === id ? !set?.has(id) : set?.has(one)));

  return (
    <Popover
      title={graphTexts.filter}
      trigger={<Button label={graphTexts.filter} icon="filter" kind="subtle" pressed={isOn} />}
      {...(isOn && {
        actions: (
          <Button
            label={graphTexts.clearFilter}
            onClick={() => {
              leave(editor.setFilter({ relations: [], disciplines: [] }));
            }}
          />
        ),
      })}
    >
      <CheckList
        title={graphTexts.disciplines}
        names={disciplineTexts}
        values={disciplines}
        onToggle={(id) => {
          const list = toggle(disciplines, Object.keys(disciplineTexts), id);
          leave(editor.setFilter({ disciplines: list }));
        }}
      />
      <CheckList
        title={graphTexts.relations}
        names={Object.fromEntries(drawn.map((id) => [id, nameOfRelation(id, ends)]))}
        values={relations}
        onToggle={(id) => {
          leave(editor.setFilter({ relations: toggle(relations, drawn, id) }));
        }}
      />
    </Popover>
  );
}

/** An interface is a line of its own; every other relation has the name of its reading. */
function nameOfRelation(id: string, ends: string): string {
  const texts: Readonly<Record<string, { readonly forward: string; readonly backward: string }>> =
    relationTexts;
  const text = Object.hasOwn(texts, id) ? texts[id] : undefined;
  return (id === ends ? text?.backward : text?.forward) ?? id;
}

function isBetweenBoxes(
  { from, to }: { readonly from: unknown; readonly to: unknown },
  layers: readonly Layer[],
): boolean {
  const types = new Set([ROOT_TYPE, ...layers.flatMap((layer) => layer.types)]);
  const has = (end: unknown) =>
    !Array.isArray(end) || (end as readonly string[]).some((type) => types.has(type));
  return has(from) && has(to);
}

interface CheckListProps {
  readonly title: string;
  readonly names: Readonly<Record<string, string>>;
  /** undefined: none is chosen, and nothing is left out. */
  readonly values: ReadonlySet<string> | undefined;
  readonly onToggle: (id: string) => void;
}

function CheckList({ title, names, values, onToggle }: CheckListProps) {
  return (
    <div className="g-check-list" role="group" aria-label={title}>
      <span className="g-check-list__title">{title}</span>
      {Object.entries(names).map(([id, name]) => (
        <Checkbox
          key={id}
          label={name}
          checked={values?.has(id) === true}
          onChange={() => {
            onToggle(id);
          }}
        />
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ the tools

function useShortcutText(id: AppActionId): { readonly shortcut?: string } {
  const { system } = useApp();
  const [shortcut] = useActionState(id).shortcuts;
  return shortcut === undefined ? {} : { shortcut: shortcutText(shortcut, system) };
}

function ActionIcon({
  id,
  icon,
  label = actionTexts[id],
}: {
  readonly id: AppActionId;
  readonly icon: IconName;
  readonly label?: string;
}) {
  const { actions } = useApp();
  const { enabled } = useActionState(id);
  return (
    <IconButton
      icon={icon}
      label={label}
      {...useShortcutText(id)}
      disabled={!enabled}
      onClick={() => {
        actions.run(id);
      }}
    />
  );
}

function SearchField() {
  const editor = useEditor();
  const search = useEditorState((state) => state.search);
  const count = search?.matches.length ?? 0;
  const hasText = (search?.text.trim() ?? '') !== '';
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    input.current?.focus();
  }, []);
  return (
    <span className="field g-search">
      <Icon name="search" />
      <input
        ref={input}
        className="field__input"
        aria-label={graphTexts.find}
        autoComplete="off"
        spellCheck={false}
        value={search?.text ?? ''}
        onChange={(event) => {
          editor.setSearch(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Enter') editor.nextMatch(event.shiftKey ? -1 : 1);
          else if (event.key === 'Escape') editor.setSearch(undefined);
          else return;
          event.preventDefault();
        }}
      />
      {hasText && (
        <span className="g-search__count" role="status">
          {graphTexts.match(count === 0 ? 0 : (search?.current ?? 0) + 1, count)}
        </span>
      )}
      <IconButton
        icon="close"
        small
        label={componentTexts.close}
        onClick={() => {
          editor.setSearch(undefined);
        }}
      />
    </span>
  );
}

function ArrangeButton({ isNarrow }: { readonly isNarrow: boolean }) {
  const editor = useEditor();
  const { actions } = useApp();
  const { enabled } = useActionState('graph.arrange');
  const isRunning = useEditorState(({ arrangement }) => arrangement?.kind === 'running');
  if (isRunning) {
    return (
      <>
        {/* It can take a while, and then there is a way out from the start. */}
        <span className="waiting" role="status">
          <Spinner />
          {graphTexts.arranging}
        </span>
        <Button label={componentTexts.cancel} onClick={editor.endArrangement} />
      </>
    );
  }
  if (isNarrow) return null;
  return (
    <Button
      label={graphTexts.arrange}
      icon="arrange"
      disabled={!enabled}
      onClick={() => {
        actions.run('graph.arrange');
      }}
    />
  );
}

function ZoomButtons() {
  const percent = useViewportStore(({ transform }) => Math.round(transform[2] * 100));
  return (
    <span className="g-zoom">
      <ActionIcon id="graph.zoom-out" icon="zoom-out" />
      <span className="g-zoom__value">{graphTexts.zoom(percent)}</span>
      <ActionIcon id="graph.zoom-in" icon="zoom-in" />
      <ActionIcon id="graph.zoom-to-fit" icon="fit" />
    </span>
  );
}

interface MoreMenuProps extends GraphHeaderProps {
  readonly folded: readonly Foldable[];
}

/** What does not fit into the row. */
function MoreMenu({ folded, layerTitle }: MoreMenuProps) {
  const { actions, system } = useApp();
  const editor = useEditor();
  const layers = useEditorState((state) => state.layers);
  const settings = useEditorState((state) => state.settings);
  const isSearching = useEditorState(({ search }) => search !== undefined);
  const entry = (id: AppActionId, icon: IconName, label: string = actionTexts[id]): MenuItem => {
    const { enabled, shortcuts } = actions.state(id);
    const [shortcut] = shortcuts;
    return {
      kind: 'action',
      label,
      icon,
      disabled: !enabled,
      ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, system) }),
      run: () => {
        actions.run(id);
      },
    };
  };
  const items: readonly MenuItem[] = [
    ...(folded.includes('layers')
      ? [
          { kind: 'heading', label: graphTexts.layers } as const,
          ...layers.map(({ id }): MenuItem => ({
            kind: 'action',
            label: layerTitle(id),
            checked: settings.layers.has(id),
            run: () => {
              leave(editor.toggleLayer(id));
            },
          })),
          { kind: 'separator' } as const,
        ]
      : []),
    ...(folded.includes('find') && !isSearching
      ? [entry('edit.find', 'search', graphTexts.find)]
      : []),
    entry('graph.arrange', 'arrange'),
    { kind: 'separator' },
    entry('graph.zoom-out', 'zoom-out'),
    entry('graph.zoom-in', 'zoom-in'),
    entry('graph.zoom-to-fit', 'fit'),
  ];
  return (
    <Menu align="end" items={items}>
      <button type="button" className="icon-button g-more" aria-label={graphTexts.more}>
        <Icon name="more" />
      </button>
    </Menu>
  );
}
