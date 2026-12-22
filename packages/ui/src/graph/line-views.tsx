// The lines of the graph and what stands on them (docs/design.md, sections 9.4
// and 9.5). Lines are drawn by React Flow, their labels in one layer above.

import { titleOf, type Id } from '@platform/core/model';
import { ViewportPortal, type EdgeProps, type EdgeTypes } from '@xyflow/react';
import { memo, type ReactNode } from 'react';
import { classes } from '../components/classes.ts';
import { useGraph } from '../state/context.ts';
import { useDesk, useEditorState, useIsHovered } from './editor-context.ts';
import { levelOf, readingOf, type MergedEdge, type SingleEdge } from './flow.ts';
import type { Point } from './geometry.ts';
import { MergedCount } from './merged-links.tsx';
import { NameField } from './name-field.tsx';
import type { Route } from './routes.ts';
import type { SceneLine, SingleLine } from './structure.ts';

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

const Single = memo(function Single({ id, data, selected }: EdgeProps<SingleEdge>) {
  const state = useLineLook(id);
  if (!data) return null;
  const { line, route } = data;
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
    </g>
  );
});

const Merged = memo(function Merged({ id, data, selected }: EdgeProps<MergedEdge>) {
  const look = useLineLook(id);
  const isOpen = useEditorState(({ openLine }) => openLine === id);
  if (!data) return null;
  const { path } = data.route;
  return (
    <g className={classes('g-line', (selected || isOpen) && 'g-line--selected', look)}>
      <path className="g-edge g-edge--merged" d={path} />
      <path className="g-edge g-edge--merged-core" d={path} />
      <path className="g-edge-hit" d={path} />
    </g>
  );
});

/** Outside of any component: new ones would draw every line anew. */
export const edgeTypes: EdgeTypes = { single: Single, merged: Merged };

/** Everything that stands on the lines. */
export function LineLabels() {
  const lines = useEditorState(({ structure }) => structure.lines);
  const routes = useEditorState((state) => state.routes);
  return (
    <ViewportPortal>
      {lines.map((line) => {
        const route = routes.get(line.id);
        if (!route) return null;
        // The leg of a junction has nothing to say; its name stands at the point.
        if (line.kind === 'interface' && line.label === undefined) return null;
        return <LineLabel key={line.id} line={line} route={route} />;
      })}
    </ViewportPortal>
  );
}

const LineLabel = memo(function LineLabel({
  line,
  route: { middle },
}: {
  readonly line: SceneLine;
  readonly route: Route;
}) {
  if (line.kind === 'merged') {
    return (
      <OnLine at={middle}>
        <MergedCount line={line} />
      </OnLine>
    );
  }
  return <SingleLabel line={line} at={middle} />;
});

function SingleLabel({ line, at }: { readonly line: SingleLine; readonly at: Point }) {
  const { editor, hovered } = useDesk();
  const look = useLineLook(line.id);
  const isHovered = useIsHovered(line.id);
  const isSelected = useEditorState(({ selection }) => selection.has(line.stands));
  const isNaming = useEditorState(({ naming }) => naming?.id === line.stands);
  const isMatch = useEditorState(({ search }) => search?.matches[search.current] === line.id);
  if (isNaming) {
    return (
      <OnLine at={at}>
        <span className="g-edge-label g-edge-label--naming">
          <NamingLabel id={line.stands} />
        </span>
      </OnLine>
    );
  }
  const text =
    line.relation === undefined
      ? line.label
      : isHovered || isSelected
        ? readingOf(line.relation)
        : undefined;
  if (text === undefined) return null;
  return (
    <OnLine at={at}>
      <span
        className={classes(
          'g-edge-label',
          isSelected && 'g-edge-label--selected',
          isMatch && 'is-match',
          look,
        )}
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
      >
        {text}
      </span>
    </OnLine>
  );
}

function NamingLabel({ id }: { readonly id: Id }) {
  const object = useGraph().object(id);
  return <NameField id={id} value={(object && titleOf(object)) ?? ''} />;
}

function OnLine({ at, children }: { readonly at: Point; readonly children: ReactNode }) {
  return (
    <div
      className="g-on-line"
      style={{
        zIndex: levelOf('label'),
        transform: `translate(${String(at.x)}px, ${String(at.y)}px)`,
      }}
    >
      {children}
    </div>
  );
}
