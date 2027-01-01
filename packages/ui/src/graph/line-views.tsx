// The lines of the graph and what stands on them (docs/design.md, sections 9.4
// and 9.5). Lines are drawn by React Flow, their labels in one layer above.

import { titleOf } from '@platform/core/model';
import { ViewportPortal, type EdgeProps, type EdgeTypes } from '@xyflow/react';
import { memo, useCallback, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { classes } from '../components/classes.ts';
import { Shortened, Tooltip } from '../components/tooltip.tsx';
import { useGraph } from '../state/context.ts';
import { tokens } from '../tokens/values.ts';
import { useDesk, useEditorState, useIsHovered } from './editor-context.ts';
import type { EditorState } from './editor.ts';
import { levelOf, textOn, type MergedEdge, type SingleEdge } from './flow.ts';
import type { Point } from './geometry.ts';
import { needOf } from './labels.ts';
import { MergedCount } from './merged-links.tsx';
import { NameField } from './name-field.tsx';
import type { Route } from './routes.ts';
import { useIsFar } from './stage.ts';
import type { MergedLine, SingleLine } from './structure.ts';

const ARROW = 'g-arrow';
const ARROW_SELECTED = 'g-arrow-selected';

/** Once in the page: the heads of all arrows. */
export function Arrows() {
  return (
    <svg className="g-arrows" aria-hidden="true">
      <defs>
        {[ARROW, ARROW_SELECTED].map((id) => (
          <marker
            key={id}
            id={id}
            className={id}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={id === ARROW ? 8 : 6}
            markerHeight={id === ARROW ? 8 : 6}
            orient="auto"
          >
            <path d="M0,1 L10,5 L0,9 z" />
          </marker>
        ))}
      </defs>
    </svg>
  );
}

function useLineLook(id: string): string {
  return useEditorState(({ target, search }) => {
    const look: string[] = [];
    if (target === id) look.push('is-target');
    if (search && search.text.trim() !== '' && !search.matches.includes(id)) {
      look.push('is-dimmed');
    }
    return look.join(' ');
  });
}

/** React Flow also says where the boxes at both ends are. Nobody asks for that here. */
const isSameEdge = (before: EdgeProps, now: EdgeProps): boolean =>
  before.id === now.id && before.data === now.data && before.selected === now.selected;

const Single = memo(function Single({ id, data, selected }: EdgeProps<SingleEdge>) {
  const state = useLineLook(id);
  const route = useEditorState(({ routes }) => routes.get(id));
  if (!data || !route) return null;
  const { line } = data;
  const style = line.style ?? 'relation';
  const look = `g-edge g-edge--${style}`;
  const isWhole = style === 'data' || style === 'power';
  const stretches = isWhole ? [{ path: route.path, at: 0 }] : route.stretches;
  return (
    <g className={classes('g-line', selected && 'g-line--selected', state)}>
      {stretches.map(({ path, at }, index) => (
        <path
          key={index}
          className={look}
          d={path}
          strokeDashoffset={at}
          {...(line.hasArrow &&
            index === stretches.length - 1 && {
              markerEnd: `url(#${selected ? ARROW_SELECTED : ARROW})`,
            })}
        />
      ))}
      <path className="g-edge-hit" d={route.path} />
      <HiddenLabel line={line} route={route} />
    </g>
  );
}, isSameEdge);

/** What a line without room for its label says when the pointer rests on it. */
function HiddenLabel({ line, route }: { readonly line: SingleLine; readonly route: Route }) {
  const isHovered = useIsHovered(line.id);
  const text = textOn(line);
  const isHidden = useEditorState(
    ({ labels }) =>
      isHovered && text !== undefined && labels.placeOf(line.id, route, needOf(text)) === undefined,
  );
  if (!isHidden || text === undefined) return null;
  return (
    <Tooltip text={text}>
      <path className="g-edge-hit" d={route.path} />
    </Tooltip>
  );
}

/**
 * For what only moves with its line. In a big project most lines are merged, and
 * while a subsystem is pulled, two hundred of them run somewhere else in every
 * frame. Then one attribute is written at each, and no component runs again.
 */
function useFollowing<Followed extends Element, Value>(
  /** Has to stay the same function; an equal value stays the same object. */
  read: (state: EditorState) => Value,
  write: (element: Followed, value: Value) => void,
): RefObject<Followed | null> {
  const { editor } = useDesk();
  const element = useRef<Followed>(null);
  useLayoutEffect(() => {
    let written: Value | undefined;
    const follow = () => {
      const value = read(editor.store.getState());
      if (!element.current || Object.is(value, written)) return;
      written = value;
      write(element.current, value);
    };
    follow();
    return editor.store.subscribe(follow);
  }, [editor, read, write]);
  return element;
}

const writePath = (group: SVGGElement, path: string | undefined) => {
  for (const one of group.children) one.setAttribute('d', path ?? '');
};

const Merged = memo(function Merged({ id, selected }: EdgeProps<MergedEdge>) {
  const look = useLineLook(id);
  const isOpen = useEditorState(({ openLine }) => openLine === id);
  const pathOf = useCallback(({ routes }: EditorState) => routes.get(id)?.path, [id]);
  const group = useFollowing(pathOf, writePath);
  return (
    <g
      ref={group}
      className={classes('g-line g-line--merged', (selected || isOpen) && 'g-line--selected', look)}
    >
      <path className="g-edge g-edge--merged" />
      <path className="g-edge g-edge--merged-core" />
      <path className="g-edge-hit" />
    </g>
  );
}, isSameEdge);

/** Outside of any component: new ones would draw every line anew. */
export const edgeTypes: EdgeTypes = { single: Single, merged: Merged };

/** Everything that stands on the lines. */
export function LineLabels() {
  const lines = useEditorState(({ structure }) => structure.lines);
  const routes = useEditorState((state) => state.routes);
  // Too small to be read, and a lot of work (9.10); the numbers stay.
  const isFar = useIsFar();
  return (
    <ViewportPortal>
      {lines.map((line) => {
        const route = routes.get(line.id);
        if (!route) return null;
        if (line.kind === 'merged') return <Count key={line.id} line={line} />;
        // The leg of a junction has nothing to say; its name stands at the point.
        if (line.kind === 'interface' && line.label === undefined) return null;
        return <SingleLabel key={line.id} line={line} route={route} isFar={isFar} />;
      })}
    </ViewportPortal>
  );
}

const COUNT_WIDTH = tokens['size.control.sm'];

const Count = memo(function Count({ line }: { readonly line: MergedLine }) {
  const moveOf = useCallback(
    ({ routes, labels }: EditorState) => {
      const route = routes.get(line.id);
      // It is what tells a merged line from a single one, so it is always there.
      const at = route && (labels.placeOf(line.id, route, COUNT_WIDTH)?.at ?? route.middle);
      return at && moveTo(at);
    },
    [line.id],
  );
  const element = useFollowing(moveOf, writeMove);
  return (
    <div ref={element} className="g-on-line" style={ON_LINE}>
      <MergedCount line={line} />
    </div>
  );
});
const ON_LINE = { zIndex: levelOf('label') };
const moveTo = ({ x, y }: Point): string => `translate(${String(x)}px, ${String(y)}px)`;
const writeMove = (element: HTMLDivElement, move: string | undefined) => {
  element.style.transform = move ?? '';
};

interface SingleLabelProps {
  readonly line: SingleLine;
  readonly route: Route;
  readonly isFar: boolean;
}

const SingleLabel = memo(function SingleLabel({ line, route, isFar }: SingleLabelProps) {
  const isHovered = useIsHovered(line.id);
  const isSelected = useEditorState(({ selection }) => selection.has(line.stands));
  const isNaming = useEditorState(({ naming }) => naming?.id === line.stands);
  if (isNaming) return <NamingLabel line={line} route={route} />;
  if (isFar || (line.relation !== undefined && !isHovered && !isSelected)) return null;
  return <Label line={line} route={route} isSelected={isSelected} />;
});

interface LabelProps {
  readonly line: SingleLine;
  readonly route: Route;
  readonly isSelected: boolean;
}

function Label({ line, route, isSelected }: LabelProps) {
  const { editor, hovered } = useDesk();
  const look = useLineLook(line.id);
  const isMatch = useEditorState(({ search }) => search?.matches[search.current] === line.id);
  const text = textOn(line) ?? '';
  const place = useEditorState(({ labels }) => labels.placeOf(line.id, route, needOf(text)));
  if (!place) return null;
  return (
    <OnLine at={place.at}>
      <Shortened
        className={classes(
          'g-edge-label',
          isSelected && 'g-edge-label--selected',
          isMatch && 'is-match',
          look,
        )}
        text={text}
        style={{ maxWidth: place.room }}
        data-line={line.id}
        // It belongs to the line: the pointer means the same on both.
        onPointerEnter={() => {
          hovered.setState({ id: line.id });
        }}
        onPointerLeave={() => {
          hovered.setState({ id: undefined });
        }}
        onClick={(event) => {
          if (event.shiftKey) editor.toggleSelected(line.stands);
          else editor.select([line.stands]);
        }}
        onContextMenu={() => {
          if (!isSelected) editor.select([line.stands]);
        }}
      />
    </OnLine>
  );
}

/** Above the boxes: whoever types has to see it. */
function NamingLabel({ line, route }: { readonly line: SingleLine; readonly route: Route }) {
  const object = useGraph().object(line.stands);
  const at = useEditorState(
    ({ labels }) => labels.placeOf(line.id, route, needOf(textOn(line) ?? ''))?.at ?? route.middle,
  );
  return (
    <OnLine at={at} level="name">
      <span className="g-edge-label g-edge-label--naming">
        <NameField id={line.stands} value={(object && titleOf(object)) ?? ''} />
      </span>
    </OnLine>
  );
}

interface OnLineProps {
  readonly at: Point;
  readonly level?: 'label' | 'name';
  readonly children: ReactNode;
}

function OnLine({ at, level = 'label', children }: OnLineProps) {
  return (
    <div
      className="g-on-line"
      style={{
        zIndex: levelOf(level),
        transform: moveTo(at),
      }}
    >
      {children}
    </div>
  );
}
