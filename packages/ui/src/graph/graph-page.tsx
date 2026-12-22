// A page with a graph on it. A module makes one with "graphPage" and says how
// the structure is changed; everything else is the same for all.

import type { Id, JsonValue } from '@platform/core/model';
import { componentTexts, graphTexts, pageText } from '@platform/texts';
import { ReactFlowProvider, useNodesInitialized, useReactFlow, type Viewport } from '@xyflow/react';
import { useEffect, useState, type ComponentType } from 'react';
import { useStore } from 'zustand';
import { Banner } from '../components/banner.tsx';
import { Button } from '../components/button.tsx';
import { useApp, useSession } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';
import { createArranger } from './arranger.ts';
import {
  createHovered,
  DeskProvider,
  useDesk,
  useEditor,
  useEditorState,
  type Desk,
} from './editor-context.ts';
import { createGraphEditor } from './editor.ts';
import { createFlow } from './flow.ts';
import { GraphActions } from './graph-actions.tsx';
import { GraphHeader } from './graph-header.tsx';
import { GraphMenu } from './graph-menu.tsx';
import { markGraphPage, type StructureOwner } from './graph-pages.ts';
import { graphLayers, layerTitleKey } from './layers.ts';
import { requestsOf } from './requests.ts';
import { Surface } from './surface.tsx';

export interface GraphPageOptions extends StructureOwner {
  /** Read aloud for the canvas; the key of a page. */
  readonly title: { readonly key: string };
}

/** The `content` of a page with a graph. */
export function graphPage(options: GraphPageOptions): ComponentType {
  return markGraphPage(() => <GraphPage {...options} />, options);
}

/** What this computer keeps: the view on the screen, and which part of each one. */
interface Remembered {
  readonly view?: Id;
  readonly viewports: Readonly<Record<Id, Viewport>>;
}

/** The same for everything that belongs to one graph; it changes without being drawn. */
interface Memory {
  now: Remembered;
}

const SETTING = 'graph';

function readRemembered(value: JsonValue): Remembered {
  const fields = (one: unknown) =>
    typeof one === 'object' && one !== null ? (one as Readonly<Record<string, unknown>>) : {};
  const { view, viewports } = fields(value);
  const known = Object.entries(fields(viewports)).flatMap(([id, one]) => {
    const { x, y, zoom } = fields(one);
    return typeof x === 'number' && typeof y === 'number' && typeof zoom === 'number' && zoom > 0
      ? [[id, { x, y, zoom }] as const]
      : [];
  });
  return { viewports: Object.fromEntries(known), ...(typeof view === 'string' && { view }) };
}

function remember(session: Session, memory: Memory, next: Remembered): void {
  memory.now = next;
  const { graph } = session.store.getState();
  const { view, viewports } = next;
  leave(
    session.local.set(SETTING, {
      ...(view !== undefined && { view }),
      viewports: Object.fromEntries(
        Object.entries(viewports)
          // Nobody needs those of deleted views.
          .filter(([id]) => graph.object(id) !== undefined)
          .map(([id, { x, y, zoom }]) => [id, { x, y, zoom }]),
      ),
    }),
  );
}

interface Opened {
  readonly desk: Desk;
  readonly memory: Memory;
}

function GraphPage({ commands, interfaces, title }: GraphPageOptions) {
  const app = useApp();
  const session = useSession();
  const [opened, setOpened] = useState<Opened>();

  useEffect(() => {
    let isGone = false;
    let close: (() => void) | undefined;
    leave(
      session.local.get(SETTING).then((value) => {
        if (isGone) return;
        const memory: Memory = { now: readRemembered(value) };
        const editor = createGraphEditor({
          session,
          commands,
          interfaces,
          layers: () => graphLayers(app, session),
          arranger: createArranger(),
          view: memory.now.view,
          onView: (view) => {
            remember(session, memory, { ...memory.now, view });
          },
        });
        const flow = createFlow(editor.store);
        close = () => {
          flow.dispose();
          editor.dispose();
        };
        setOpened({ desk: { editor, flow, hovered: createHovered() }, memory });
      }),
    );
    return () => {
      isGone = true;
      close?.();
    };
  }, [app, session, commands, interfaces]);

  if (!opened) return <div className="view-bar" />;
  return (
    <DeskProvider value={opened.desk}>
      <OpenGraph label={pageText(title)} memory={opened.memory} />
    </DeskProvider>
  );
}

function OpenGraph({ label, memory }: { readonly label: string; readonly memory: Memory }) {
  const app = useApp();
  const session = useSession();
  const { editor } = useDesk();
  const shown = useEditorState((state) => state.shown);
  const viewNow = () => editor.store.getState().settings.id;
  const view = viewNow();
  return (
    // Each view has its own part of the canvas on the screen.
    <ReactFlowProvider key={shown}>
      <GraphActions />
      <GraphHeader layerTitle={(layer) => pageText({ key: layerTitleKey(app, session, layer) })} />
      <ArrangementBanner />
      <GraphMenu>
        <Surface
          label={label}
          viewport={view === undefined ? undefined : memory.now.viewports[view]}
          onViewport={(viewport) => {
            const id = viewNow();
            if (id === undefined) return;
            const viewports = { ...memory.now.viewports, [id]: viewport };
            remember(session, memory, { ...memory.now, viewports });
          }}
        />
      </GraphMenu>
      <Arrival />
    </ReactFlowProvider>
  );
}

/** Shows what is selected when the graph comes on the screen, and what is asked for later. */
function Arrival() {
  const app = useApp();
  const session = useSession();
  const editor = useEditor();
  const { viewportInitialized } = useReactFlow();
  const isReady = useNodesInitialized() && viewportInitialized;
  const request = useStore(requestsOf(session), ({ ids }) => ids);
  const [isFirst, setIsFirst] = useState(true);

  useEffect(
    () =>
      app.onShow((ids) => {
        leave(editor.uncover(ids));
      }),
    [app, editor],
  );
  useEffect(() => {
    if (!isReady) return undefined;
    // One frame later the library has put everything into its place.
    const frame = requestAnimationFrame(() => {
      if (request) {
        requestsOf(session).setState({ ids: undefined });
        leave(editor.reveal(request));
      } else if (isFirst) editor.showSelection();
      setIsFirst(false);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [editor, isFirst, isReady, request, session]);
  return null;
}

function ArrangementBanner() {
  const editor = useEditor();
  const kind = useEditorState(({ arrangement }) => arrangement?.kind);
  if (kind === 'shown') {
    return (
      <Banner kind="info" text={graphTexts.notSaved}>
        <Button label={graphTexts.revert} onClick={editor.endArrangement} />
        <Button
          kind="primary"
          label={graphTexts.keepArrangement}
          onClick={() => {
            leave(editor.keepArrangement());
          }}
        />
      </Banner>
    );
  }
  if (kind !== 'stopped') return null;
  return (
    <Banner kind="info" icon="warning" text={graphTexts.arrangingStopped}>
      <Button kind="subtle" label={componentTexts.dismiss} onClick={editor.endArrangement} />
    </Banner>
  );
}
