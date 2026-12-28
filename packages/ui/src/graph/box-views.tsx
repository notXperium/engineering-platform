// The boxes of the graph (docs/design.md, sections 9.2, 9.3, 9.6 and 9.9).

import { keyOf, propsOf, titleOf } from '@platform/core/model';
import { countOf, graphTexts } from '@platform/texts';
import { Handle, Position, type NodeProps, type NodeTypes } from '@xyflow/react';
import { memo, type ReactNode } from 'react';
import { classes } from '../components/classes.ts';
import { EmptyState } from '../components/empty-state.tsx';
import { objectIcon } from '../components/object-ref.tsx';
import { Shortened, Tooltip } from '../components/tooltip.tsx';
import { Icon } from '../icons/icon.tsx';
import { leave } from '../state/session.ts';
import { useEditor, useEditorState, useIsHovered } from './editor-context.ts';
import type { FlowNode } from './flow.ts';
import { NameField } from './name-field.tsx';
import { ResizeEdges } from './resize-edges.tsx';
import type { SceneBox } from './structure.ts';

interface BoxProps {
  readonly box: SceneBox;
  readonly selected: boolean;
}

const sides = [Position.Top, Position.Right, Position.Bottom, Position.Left];

/** Always there and only invisible: React Flow measures where the lines begin. */
function Handles() {
  return sides.map((side) => (
    <Handle key={side} id={side} type="source" position={side} className="g-handle" />
  ));
}

/** What the gestures and the search do to a box. */
function useLook(id: string): string {
  return useEditorState(({ target, search }) => {
    const look: string[] = [];
    if (target === id) look.push('is-target');
    if (search && search.matches.length + search.text.trim().length > 0) {
      if (search.matches[search.current] === id) look.push('is-match');
      else if (!search.matches.includes(id)) look.push('is-dimmed');
    }
    return look.join(' ');
  });
}

/** The title, or the field to change it. Only the box below the pointer needs a tooltip. */
function Title({ box, className }: { readonly box: SceneBox; readonly className: string }) {
  const isNaming = useEditorState(({ naming }) => naming?.id === box.id);
  const isHovered = useIsHovered(box.id);
  const title = (box.object && titleOf(box.object)) ?? '';
  if (isNaming) return <NameField id={box.id} value={title} />;
  const all = classes(className, 'g-title');
  return isHovered ? (
    <Shortened className={all} text={title} />
  ) : (
    <span className={all}>{title}</span>
  );
}

function FoldButton({ box }: { readonly box: SceneBox }) {
  const editor = useEditor();
  const isHovered = useIsHovered(box.id);
  const isOpen = box.kind === 'frame';
  const label = isOpen ? graphTexts.collapse : graphTexts.expand;
  const button = (
    <button
      type="button"
      className="icon-button icon-button--sm nodrag"
      // From box to box with Tab; the keys for this are Alt and the arrows.
      tabIndex={-1}
      aria-label={label}
      aria-expanded={isOpen}
      onClick={(event) => {
        event.stopPropagation();
        leave(editor.fold([box.id], isOpen));
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
      }}
    >
      <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} />
    </button>
  );
  return isHovered ? <Tooltip text={label}>{button}</Tooltip> : button;
}

function Key({ box }: { readonly box: SceneBox }) {
  const key = box.object && keyOf(box.object);
  return key === undefined ? null : <span className="key">{key}</span>;
}

function SecondRow({ box }: { readonly box: SceneBox }): ReactNode {
  if (box.kind === 'draft' || !box.object) return null;
  if (box.kind === 'collapsed') {
    return (
      <>
        <Key box={box} />
        <span className="g-node__label">{countOf('element', box.childCount)}</span>
      </>
    );
  }
  const { label } = propsOf(box.object);
  return (
    <>
      <Icon name={box.isUnplaced ? 'unplaced' : objectIcon(box.object)} />
      <Key box={box} />
      <span className="g-node__label">
        {box.isUnplaced ? graphTexts.notPlaced : typeof label === 'string' ? label : null}
      </span>
    </>
  );
}

function Box({ box, selected }: BoxProps) {
  const look = useLook(box.id);
  const { quantity } = box.object ? propsOf(box.object) : {};
  const isCollapsed = box.kind === 'collapsed';
  return (
    <div
      className={classes(
        'g-node nokey',
        isCollapsed && 'g-node--collapsed',
        box.isUnplaced && 'g-node--unplaced',
        selected && 'g-node--selected',
        look,
      )}
    >
      <div className="g-node__row">
        {isCollapsed && <FoldButton box={box} />}
        <Title box={box} className="g-node__title" />
        {typeof quantity === 'number' && quantity > 1 && (
          <span className="g-node__quantity">{graphTexts.quantity(quantity)}</span>
        )}
      </div>
      <div className="g-node__row g-node__row--second">
        <SecondRow box={box} />
      </div>
    </div>
  );
}

function Frame({ box, selected }: BoxProps) {
  const look = useLook(box.id);
  return (
    <div
      className={classes(
        'g-sub',
        box.isRoot && 'g-sub--root',
        box.isUnplaced && 'g-sub--unplaced',
        selected && 'g-sub--selected',
        look,
      )}
    >
      <div className="g-sub__head nokey">
        <FoldButton box={box} />
        <Key box={box} />
        <Title box={box} className="g-sub__title" />
        <span className="g-sub__count">{countOf('element', box.childCount)}</span>
      </div>
      {box.isRoot && <InsideDevice box={box} />}
      <ResizeEdges box={box} selected={selected} />
    </div>
  );
}

/** What stands in the device when there is nothing in it, or nothing that can be seen. */
function InsideDevice({ box }: { readonly box: SceneBox }) {
  const isEmpty = useEditorState(({ structure }) =>
    [...structure.boxes.values()].every(({ parent }) => parent !== box.id),
  );
  const isFiltered = useEditorState(({ settings }) => settings.disciplines !== undefined);
  if (!isEmpty || (box.childCount > 0 && !isFiltered)) return null;
  return (
    <div className="g-sub__empty">
      {box.childCount > 0 ? (
        <EmptyState
          icon="filter"
          title={graphTexts.nothingMatches}
          text={graphTexts.nothingMatchesHint}
        />
      ) : (
        <EmptyState
          icon="view-graph"
          title={graphTexts.onlyDevice}
          text={graphTexts.onlyDeviceHint}
        />
      )}
    </div>
  );
}

function LayerBox({ box, selected }: BoxProps) {
  const look = useLook(box.id);
  return (
    <div className={classes('g-layer-node nokey', selected && 'g-layer-node--selected', look)}>
      {box.object && <Icon name={objectIcon(box.object)} />}
      <Key box={box} />
      <Title box={box} className="g-layer-node__title" />
    </div>
  );
}

function Junction({ box, selected }: BoxProps) {
  const look = useLook(box.id);
  return (
    <div className={classes('g-junction nokey', selected && 'g-junction--selected', look)}>
      <span className="g-junction__point" />
      <span className="g-junction__label">
        <Key box={box} />
        <Title box={box} className="g-junction__title" />
      </span>
    </div>
  );
}

function OpenEnd({ box }: BoxProps) {
  return <span className={classes('g-open-end', useLook(box.object?.id ?? ''))} />;
}

/** React Flow draws a box anew only when its own entry has changed. */
const withHandles = (View: (props: BoxProps) => ReactNode, name: string) => {
  const Whole = ({ data, selected }: NodeProps<FlowNode>) => (
    <>
      <View box={data.box} selected={selected} />
      <Handles />
    </>
  );
  Whole.displayName = name;
  return memo(Whole);
};

const box = withHandles(Box, 'Box');

/** Outside of any component: new ones would draw every box anew. */
export const nodeTypes: NodeTypes = {
  box,
  collapsed: box,
  draft: box,
  frame: withHandles(Frame, 'Frame'),
  layer: withHandles(LayerBox, 'LayerBox'),
  junction: withHandles(Junction, 'Junction'),
  'open-end': withHandles(OpenEnd, 'OpenEnd'),
};
