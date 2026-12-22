// The canvas (docs/design.md, section 9.1): hands the graph to React Flow and
// what the pointer does to the editor.

import type { Id } from '@platform/core/model';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  getSmoothStepPath,
  ReactFlow,
  useKeyPress,
  useReactFlow,
  useReactFlowStoreApi,
  useViewportStore,
  type ConnectionLineComponentProps,
  type NodeChange,
  type OnNodeDrag,
  type Viewport,
} from '@xyflow/react';
import { useCallback, useEffect, useMemo, useRef, type MouseEvent, type RefObject } from 'react';
import { useStore } from 'zustand';
import { classes } from '../components/classes.ts';
import { leave } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { objectArea } from '../window/reach.ts';
import { nodeTypes } from './box-views.tsx';
import { useDesk, useEditorState } from './editor-context.ts';
import type { FlowEdge, FlowNode } from './flow.ts';
import { plus, type Point } from './geometry.ts';
import { Arrows, edgeTypes, LineLabels } from './line-views.tsx';
import { LinkMenu } from './link-menu.tsx';
import { FARTHEST, NEAREST, useStage } from './stage.ts';
import { useGraphKeys } from './use-graph-keys.ts';

export interface SurfaceProps {
  readonly label: string;
  /** Where the user left it. Without it, everything is shown. */
  readonly viewport: Viewport | undefined;
  readonly onViewport: (viewport: Viewport) => void;
}

/** Only the middle button pulls the canvas; the left one belongs to the boxes. */
const PULL_WITH = [1];
const FIT = { maxZoom: 1 };
const NO_ATTRIBUTION = { hideAttribution: true };

export function Surface({ label, viewport, onViewport }: SurfaceProps) {
  const { editor, flow } = useDesk();
  const nodes = useStore(flow, (state) => state.nodes);
  const edges = useStore(flow, (state) => state.edges);
  const isLocked = useEditorState(({ arrangement }) => arrangement?.kind === 'shown');
  const isSearching = useEditorState(({ search }) => (search?.text.trim() ?? '') !== '');
  // Below this zoom only the class changes, and no box is drawn anew (AP10, rule 2).
  const isFar = useViewportStore(
    ({ transform }) => transform[2] < tokens['graph.lod.zoom-threshold'],
  );
  // While the space bar is down, the pointer pulls the canvas, also above a box.
  const isPulling = useKeyPress('Space', { target: window });
  const canvas = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const stores = useReactFlowStoreApi();
  useStage(canvas);
  useFocusAfterwards(canvas, nodes, edges);
  useGraphKeys(canvas);

  const pointOf = useCallback(
    ({ clientX, clientY }: { readonly clientX: number; readonly clientY: number }): Point =>
      screenToFlowPosition({ x: clientX, y: clientY }),
    [screenToFlowPosition],
  );

  /** The library says for each box whether it is selected now. */
  const onNodesChange = useCallback(
    (changes: Iterable<NodeChange<FlowNode>>) => {
      const { selection, structure } = editor.store.getState();
      const chosen = new Map<string, boolean>();
      for (const change of changes) {
        if (change.type === 'select') chosen.set(change.id, change.selected);
      }
      if (chosen.size === 0) return;
      const { multiSelectionActive } = stores.optionsStore.getState();
      const isNew = !multiSelectionActive && [...chosen.values()].includes(true);
      // A new selection takes the place of everything, also of selected lines.
      const next = new Set<Id>([...selection].filter((id) => !isNew || structure.boxes.has(id)));
      for (const [id, isSelected] of chosen) {
        const object = structure.boxes.get(id)?.object;
        if (!object) continue;
        if (isSelected) next.add(object.id);
        else next.delete(object.id);
      }
      editor.select([...next]);
    },
    [editor, stores],
  );

  const onNodeDrag: OnNodeDrag<FlowNode> = useCallback(
    (event, node, dragged) => {
      const { placement } = editor.store.getState();
      const moved = new Map(
        dragged.map(({ id, parentId, position }) => {
          const frame = parentId === undefined ? undefined : placement.onCanvas.get(parentId);
          return [id, frame ? plus(position, frame) : position] as const;
        }),
      );
      if ('clientX' in event) editor.drag(node.id, moved, pointOf(event));
    },
    [editor, pointOf],
  );

  const connecting = useConnecting(pointOf);
  const handlers = useHandlers(canvas);
  const isOnCanvas = ({ target }: MouseEvent) =>
    target instanceof Element && target.classList.contains('react-flow__pane');

  const pattern = useMemo(
    () => (
      <Background
        variant={BackgroundVariant.Dots}
        gap={tokens['graph.grid.dot-gap']}
        size={2 * tokens['border.width.thin']}
      />
    ),
    [],
  );

  return (
    <div
      ref={canvas}
      className={classes(
        'g-canvas',
        isFar && 'g-canvas--far',
        isSearching && 'g-canvas--searching',
      )}
      {...objectArea(
        'object.delete',
        'object.rename',
        'graph.zoom-to-fit',
        'graph.zoom-to-selection',
        'graph.collapse',
        'graph.expand',
      )}
      onDoubleClick={(event) => {
        if (isOnCanvas(event)) editor.startCreatingAt(pointOf(event));
      }}
    >
      <Arrows />
      <span data-start="" tabIndex={-1} />
      <ReactFlow<FlowNode, FlowEdge>
        aria-label={label}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={ignore}
        {...handlers}
        onNodeDrag={onNodeDrag}
        {...connecting}
        connectionLineComponent={ConnectingLine}
        connectionMode={ConnectionMode.Loose}
        connectOnClick={false}
        nodesDraggable={!isLocked && !isPulling}
        nodesConnectable={!isLocked}
        edgesFocusable={false}
        elevateNodesOnSelect={false}
        zIndexMode="manual"
        onlyRenderVisibleElements={false}
        minZoom={FARTHEST}
        maxZoom={NEAREST}
        {...(viewport ? { defaultViewport: viewport } : { fitView: true, fitViewOptions: FIT })}
        onMoveEnd={(_event, next) => {
          onViewport(next);
        }}
        panOnScroll
        panOnDrag={PULL_WITH}
        panActivationKeyCode="Space"
        selectionKeyCode="Shift"
        multiSelectionKeyCode="Shift"
        deleteKeyCode={null}
        zoomOnDoubleClick={false}
        // The keys are those of the design (section 14.4), and their texts too.
        disableKeyboardA11y
        proOptions={NO_ATTRIBUTION}
      >
        {pattern}
        <LineLabels />
      </ReactFlow>
      <span data-end="" tabIndex={-1} />
      <LinkMenu />
    </div>
  );
}

/**
 * A box or a line with the focus can go away: deleted, or inside of something that is
 * collapsed now. Then the canvas has the focus, so that the next key arrives.
 */
function useFocusAfterwards(
  canvas: RefObject<HTMLElement | null>,
  nodes: readonly FlowNode[],
  edges: readonly FlowEdge[],
): void {
  const wasInside = useRef(false);
  useEffect(() => {
    const area = canvas.current;
    if (wasInside.current && document.activeElement === document.body) {
      area?.focus({ preventScroll: true });
    }
    const remember = () => {
      const { activeElement } = document;
      // While something goes away, the page has the focus for a moment.
      if (activeElement !== document.body) {
        wasInside.current = area?.contains(activeElement) === true;
      }
    };
    remember();
    document.addEventListener('focusin', remember);
    return () => {
      document.removeEventListener('focusin', remember);
    };
  }, [canvas, nodes, edges]);
}

/**
 * What the pointer does on boxes and lines. Always the same functions: with new
 * ones, the library would draw every box and every line anew for each step of
 * the pointer.
 */
function useHandlers(canvas: RefObject<HTMLElement | null>) {
  const { editor, hovered } = useDesk();
  return useMemo(() => {
    const enter = (_event: MouseEvent, { id }: { readonly id: string }) => {
      hovered.setState({ id });
    };
    const leaveIt = () => {
      hovered.setState({ id: undefined });
    };
    return {
      onNodeClick: (event: MouseEvent, { id, data }: FlowNode) => {
        const { kind, object } = data.box;
        if (!object) return;
        const { selection } = editor.store.getState();
        if (kind === 'open-end') editor.select([object.id]);
        // The library leaves alone what it does not know: lines, and what is hidden.
        else if (!event.shiftKey && !(selection.size === 1 && selection.has(id))) {
          editor.select([id]);
        }
      },
      onNodeDoubleClick: (event: MouseEvent, { data }: FlowNode) => {
        const { object } = data.box;
        const isTitle = event.target instanceof Element && event.target.closest('.g-title');
        if (object && isTitle) editor.startNaming(object.id);
      },
      onEdgeClick: (event: MouseEvent, { data }: FlowEdge) => {
        if (!data) return;
        const { line } = data;
        if (line.kind === 'merged') editor.setOpenLine(line.id);
        else if (event.shiftKey) editor.toggleSelected(line.stands);
        else editor.select([line.stands]);
      },
      onPaneClick: () => {
        editor.select([]);
        // From here on the keys mean the graph.
        canvas.current?.focus({ preventScroll: true });
      },
      onNodeDragStop: () => {
        leave(editor.drop());
      },
      onNodeMouseEnter: enter,
      onNodeMouseLeave: leaveIt,
      onEdgeMouseEnter: enter,
      onEdgeMouseLeave: leaveIt,
    };
  }, [editor, hovered, canvas]);
}

/** Lines are selected by the editor, not by the library. */
function ignore(): void {
  // Nothing to do.
}

/** Pulling a line from one box to another (docs/design.md, section 9.7). */
function useConnecting(pointOf: (event: globalThis.MouseEvent) => Point) {
  const { editor } = useDesk();
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  return useMemo(
    () => ({
      onConnectStart: (_event: unknown, { nodeId }: { readonly nodeId: string | null }) => {
        if (nodeId === null) return;
        const follow = (event: globalThis.MouseEvent) => {
          editor.aim(nodeId, pointOf(event), lineAt(event.clientX, event.clientY));
        };
        window.addEventListener('pointermove', follow);
        stop.current = () => {
          window.removeEventListener('pointermove', follow);
        };
      },
      onConnectEnd: (
        event: globalThis.MouseEvent | TouchEvent,
        { fromNode }: { readonly fromNode: { readonly id: string } | null },
      ) => {
        stop.current?.();
        if (!fromNode || !('clientX' in event)) return;
        const { clientX: x, clientY: y } = event;
        leave(editor.connect(fromNode.id, pointOf(event), { x, y }, lineAt(x, y)));
      },
    }),
    [editor, pointOf],
  );
}

/** The line at this place on the screen, by its label or by itself. */
function lineAt(x: number, y: number): string | undefined {
  const there = document.elementsFromPoint(x, y);
  const find = (selector: string, name: string) =>
    there
      .map((element) => element.closest<HTMLElement>(selector)?.dataset[name])
      .find((id) => id !== undefined);
  return find('[data-line]', 'line') ?? find('.react-flow__edge', 'id');
}

function ConnectingLine(props: ConnectionLineComponentProps<FlowNode>) {
  const { fromX, fromY, fromPosition, toX, toY, toPosition } = props;
  const [path] = getSmoothStepPath({
    sourceX: fromX,
    sourceY: fromY,
    sourcePosition: fromPosition,
    targetX: toX,
    targetY: toY,
    targetPosition: toPosition,
    borderRadius: 0,
  });
  return <path className="g-edge g-edge--connecting" d={path} />;
}
