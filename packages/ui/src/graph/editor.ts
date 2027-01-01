// The graph as an editor: what it shows, and what each gesture does. The
// components draw this state and tell the editor what the user does; it keeps
// what lives only during a gesture and sends one step to the service at its end
// (04-code-aufbau.md, section 5).

import {
  keyOf,
  propsOf,
  ROOT_TYPE,
  STRUCTURE_RELATION,
  titleOf,
  type GraphReader,
  type Id,
  type ModelObject,
} from '@platform/core/model';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { leave, type Outcome, type Session } from '../state/session.ts';
import { graphForElk, placesFromElk } from './arrange.ts';
import type { Arranger } from './arranger.ts';
import type { EarlyKeys } from './early-keys.ts';
import { textOn } from './flow.ts';
import { createLabels, type Labels } from './labels.ts';
import {
  around,
  boxSize,
  contains,
  GRID,
  HEADER,
  isSamePoint,
  minus,
  PADDING,
  plus,
  snap,
  type Point,
  type Rect,
} from './geometry.ts';
import {
  choicesFor,
  isPlaced,
  optionsBetween,
  targetsOf,
  type LinkChoice,
  type LinkOption,
} from './link-options.ts';
import {
  FIRST,
  moveBoxes,
  placeBoxes,
  placeOf,
  smallestFrame,
  type Placement,
} from './placement.ts';
import { isBehind, isComplete, routeLines, type Route } from './routes.ts';
import {
  arrangeStep,
  collapseStep,
  createStep,
  createViewStep,
  deleteViewStep,
  linkStep,
  listStep,
  moveStep,
  putStep,
  outermost,
  renameStep,
  resizeStep,
  revealStep,
  type Scene,
  type Step,
  type StructureCommands,
  type Target,
} from './steps.ts';
import {
  DRAFT,
  type Interfaces,
  readStructure,
  shownIn,
  type Layer,
  type MergedLine,
  type SceneBox,
  type SceneLine,
  type Structure,
} from './structure.ts';
import { isGraphView, settingsOf, VIEW_TYPE, type Place } from './view-settings.ts';
import type { GraphViewSettings } from './view-settings.ts';

export interface EditorState {
  /** All graph views of the project, the oldest one first. */
  readonly views: readonly ModelObject[];
  readonly settings: GraphViewSettings;
  readonly layers: readonly Layer[];
  readonly structure: Structure;
  /** Where everything is right now, also in the middle of a gesture. */
  readonly placement: Placement;
  readonly routes: ReadonlyMap<string, Route>;
  /** Where the texts on the lines stand. */
  readonly labels: Labels;
  /** Objects and links. */
  readonly selection: ReadonlySet<Id>;
  /** The box or line that something would be dropped on. */
  readonly target: string | undefined;
  readonly isMoving: boolean;
  readonly naming: Naming | undefined;
  /** The merged line whose links are listed. */
  readonly openLine: string | undefined;
  readonly choice: Choice | undefined;
  readonly arrangement: Arrangement | undefined;
  readonly search: Search | undefined;
  /** Counts how often another view was put on the screen. */
  readonly shown: number;
}

export interface Naming {
  /** A box, an interface, the draft of a new element, or a view. */
  readonly id: string;
  readonly error?: string;
}

export type Arrangement =
  | { readonly kind: 'running' }
  /** To look at only, until the user keeps it. */
  | {
      readonly kind: 'shown';
      readonly places: ReadonlyMap<string, Place>;
      /** What was arranged; a place counts from the corner of the box around it then. */
      readonly boxes: ReadonlyMap<string, SceneBox>;
    }
  | { readonly kind: 'stopped' };

export interface Search {
  readonly text: string;
  /** Boxes and lines, in their order. */
  readonly matches: readonly string[];
  /** Place in `matches`. */
  readonly current: number;
}

/** What the user has to choose before a link can be made. `at`: a place on the screen. */
export type Choice = { readonly at: Point; readonly from: Id } & (
  | { readonly kind: 'between'; readonly to: Id; readonly options: readonly LinkOption[] }
  | { readonly kind: 'relation'; readonly choices: readonly LinkChoice[] }
  | {
      readonly kind: 'object';
      readonly link: LinkChoice;
      readonly objects: readonly ModelObject[];
      /** "None" stands above them: the element lies in no other one afterwards. */
      readonly canClear: boolean;
    }
);

/** Which edges of a frame are pulled. */
export interface Edges {
  readonly left?: boolean;
  readonly right?: boolean;
  readonly top?: boolean;
  readonly bottom?: boolean;
}

/** What only the drawing knows: the part of it that is on the screen. */
export interface Stage {
  /** Brings it into view; "center" also if it can be seen already. */
  readonly show: (rect: Rect, how: 'center' | 'nearest') => Promise<void>;
  readonly fit: () => void;
  /**
   * Without an id, the canvas itself. It happens a frame later, and only if it
   * is still wanted then.
   */
  readonly focus: (id?: string, isWanted?: () => boolean) => void;
  /** From now on, what is typed belongs to a field that is not there yet. */
  readonly holdKeys: () => EarlyKeys;
}

export interface GraphEditor {
  readonly store: StoreApi<EditorState>;
  readonly session: Session;
  /** Until the returned function is called. */
  readonly attach: (stage: Stage) => () => void;
  readonly dispose: () => void;

  readonly select: (ids: readonly Id[]) => void;
  readonly toggleSelected: (id: Id) => void;
  /**
   * The same with the keys: what is selected but not shown here is given up.
   * Nobody at the keys of the graph would know that he still has it.
   */
  readonly toggleAmongShown: (id: Id) => void;
  readonly selectAll: () => void;

  /** Boxes follow the pointer. Corners and pointer are places on the canvas. */
  readonly drag: (grabbed: string, moved: ReadonlyMap<string, Point>, pointer: Point) => void;
  readonly drop: () => Promise<void>;
  /** Moves what is selected by steps of the grid; `settle` ends the gesture. */
  readonly nudge: (right: number, down: number) => boolean;
  readonly settle: () => Promise<void>;
  readonly resize: (id: string, edges: Edges, by: Point) => void;
  readonly endResize: () => Promise<void>;
  /** Escape: takes back what has not been sent yet. true if there was something. */
  readonly cancel: () => boolean;

  readonly fold: (ids: readonly string[], collapsed: boolean) => Promise<void>;
  readonly expandLine: (line: MergedLine) => Promise<void>;
  readonly setOpenLine: (id: string | undefined) => void;

  /** Without a point, the element takes the next free place in this box. */
  readonly startCreating: (parent: Id | undefined) => void;
  readonly startCreatingAt: (pointer: Point) => void;
  readonly startNaming: (id: string) => void;
  readonly submitName: (text: string) => Promise<void>;
  readonly cancelNaming: () => void;
  /** From now on, what is typed belongs to a name whose field is not there yet. */
  readonly holdKeys: () => void;
  /** What was typed before the field for the name was there. */
  readonly earlyKeys: () => string;
  /** The field has the focus now. */
  readonly endEarlyKeys: () => void;

  /** What a link pulled from this box to this place would lead to; it is marked. */
  readonly aim: (from: string, pointer: Point, line?: string) => string | undefined;
  readonly connect: (from: string, pointer: Point, at: Point, line?: string) => Promise<void>;
  readonly startLinking: (from: Id, at: Point) => void;
  readonly pickOption: (option: LinkOption) => Promise<void>;
  readonly pickChoice: (from: Id, at: Point, link: LinkChoice) => void;
  readonly pickObject: (id: Id) => Promise<void>;
  /** "None" instead of an object. */
  readonly pickNone: () => Promise<void>;
  readonly endChoice: () => void;

  readonly toggleLayer: (id: string) => Promise<void>;
  readonly setFilter: (
    lists: Readonly<Partial<Record<'relations' | 'disciplines', readonly string[]>>>,
  ) => Promise<void>;

  readonly arrange: () => Promise<void>;
  readonly keepArrangement: () => Promise<void>;
  /** Ends whatever there is about an arrangement: running, shown or stopped. */
  readonly endArrangement: () => void;

  readonly setSearch: (text: string | undefined) => void;
  readonly nextMatch: (by: 1 | -1) => void;

  readonly showView: (id: Id) => void;
  readonly createView: () => Promise<void>;
  readonly deleteView: () => Promise<void>;

  /** Brings what is selected into view, or what hides it. Changes nothing. */
  readonly showSelection: () => void;
  /** The same for this one; done once the canvas is there. */
  readonly bringIntoView: (id: Id) => Promise<void>;
  /** Opens whatever hides these objects, selects them and brings them into view. */
  readonly reveal: (ids: readonly Id[]) => Promise<void>;
  /** The same without the middle and the focus, for "Show" at a finding. */
  readonly uncover: (ids: readonly Id[]) => Promise<void>;
}

export interface GraphEditorOptions {
  readonly session: Session;
  readonly commands: StructureCommands;
  readonly interfaces: Interfaces;
  /** The layers of the visible modules. Asked again whenever the model changes. */
  readonly layers: () => readonly Layer[];
  readonly arranger: Arranger;
  /** The view that was shown the last time. */
  readonly view?: Id | undefined;
  readonly onView?: (id: Id) => void;
}

/**
 * So much work for the ways of lines is done at once (see `effortOf`), some 60
 * milliseconds. A graph of 500 boxes needs less of it as a whole. In a much
 * bigger graph, the lines that are left follow in pieces, and the window answers
 * in between.
 */
export const AT_ONCE = 18_000_000;
/** The same for one step of a gesture: with up to 500 boxes, every one is done as a whole. */
const IN_A_FRAME = 12_000_000;
const PIECE = 9_000_000;
/** Before the first piece: what was just changed is drawn first. */
const PAUSE_MS = 50;
const NEXT_FRAME_MS = 16;

const nowhere = { target: undefined, isMoving: false } as const;

export function createGraphEditor(options: GraphEditorOptions): GraphEditor {
  const { session, commands, interfaces, arranger, onView } = options;
  let stage: Stage | undefined;
  let wantedView = options.view;
  let ownSelection: readonly Id[] | undefined;
  // What is typed for the name of an interface that is still made. Each one has
  // its own; only for the last one anything is kept.
  let holding: EarlyKeys | undefined;
  /** Begun when "New interface" was picked, until the step begins. */
  let picked: EarlyKeys | undefined;
  /** What was typed for the interface that is named now. */
  let early: { readonly id: Id; readonly keys: EarlyKeys | undefined } | undefined;

  // What lives only during a gesture
  let held:
    | { readonly moved: ReadonlyMap<string, Point>; readonly target?: Target; canceled?: boolean }
    | undefined;
  let resized: ReadonlyMap<string, Place> | undefined;
  let resizeFrom: Placement | undefined;
  let draft: { readonly parent: Id | undefined; readonly at?: Point } | undefined;

  // ---------------------------------------------------------------- the state

  /** The placement without the gesture, and what it was made from. */
  let base: {
    readonly structure: Structure;
    readonly places: ReadonlyMap<string, Place>;
    readonly placement: Placement;
  };

  const placesNow = (
    settings: GraphViewSettings,
    arrangement: Arrangement | undefined,
  ): ReadonlyMap<string, Place> => {
    const shown = arrangement?.kind === 'shown' ? arrangement.places : undefined;
    if (!shown && !resized && !draft?.at) return settings.places;
    return new Map([
      ...settings.places,
      ...(shown ?? []),
      ...(resized ?? []),
      ...(draft?.at ? [[DRAFT, draft.at] as const] : []),
    ]);
  };

  type Own = Omit<
    EditorState,
    'structure' | 'placement' | 'routes' | 'labels' | 'views' | 'settings' | 'layers'
  >;
  let inputs: readonly unknown[] = [];

  /** The ways so far, while some lines still wait for theirs. Nobody sees these yet. */
  let moreRoutes: ReadonlyMap<string, Route> | undefined;
  let nextPiece: ReturnType<typeof setTimeout> | undefined;

  const derive = (own: Own, before: EditorState | undefined): EditorState => {
    const { graph } = session.store.getState().visible;
    const found = graph.objects(VIEW_TYPE).filter(isGraphView);
    const views = before && isSameList(before.views, found) ? before.views : found;
    const view = views.find(({ id }) => id === wantedView) ?? views[0];
    const settings =
      before && before.views === views && before.settings.id === view?.id
        ? before.settings
        : settingsOf(view);
    const layers = options.layers();

    const now = [graph, settings, draft, ...layers.map(({ id }) => id)];
    let structure = before?.structure;
    if (!structure || !isSameList(inputs, now)) {
      structure = readStructure({ graph, settings, interfaces, layers, draft }, structure);
      inputs = now;
    }
    const places = placesNow(settings, own.arrangement);
    if (
      base === undefined ||
      base.structure !== structure ||
      !(base.places === places || isSamePlaces(base.places, places))
    ) {
      base = { structure, places, placement: placeBoxes(structure, places, base?.placement) };
    }
    const placement = held
      ? moveBoxes(structure, base.placement, held.canceled ? new Map() : held.moved)
      : base.placement;
    const routes =
      before?.placement === placement && before.structure === structure
        ? before.routes
        : routeLines(
            structure,
            placement,
            moreRoutes ?? before?.routes,
            held ? { most: IN_A_FRAME, isGesture: true } : { most: AT_ONCE },
          );
    const isStill = before?.routes === routes && before.placement === placement;
    const labels =
      isStill && before.selection === own.selection
        ? before.labels
        : createLabels(structure, placement, before?.labels.known, {
            routes,
            textOn,
            selection: own.selection,
            before: isStill ? before.labels : undefined,
          });
    const search =
      own.search && (own.search !== before?.search || structure !== before.structure)
        ? findMatches(structure, graph, own.search)
        : own.search;
    return { ...own, search, views, settings, layers, structure, placement, routes, labels };
  };

  const store = createStore<EditorState>(() =>
    derive(
      {
        ...nowhere,
        selection: new Set(session.store.getState().selection),
        naming: undefined,
        openLine: undefined,
        choice: undefined,
        arrangement: undefined,
        search: undefined,
        shown: 0,
      },
      undefined,
    ),
  );
  const update = (change: Partial<Own> = {}) => {
    const { routes } = store.getState();
    store.setState((before) => derive({ ...before, ...change }, before));
    const now = store.getState();
    if (now.routes !== routes) moreRoutes = undefined;
    const isWaiting = nextPiece !== undefined && now.routes === routes;
    if (isWaiting) return;
    if (now.isMoving) {
      if (isBehind(now.routes)) finishLines(NEXT_FRAME_MS);
    } else if (!isComplete(now.routes)) finishLines(PAUSE_MS);
  };
  /** Goes on with the lines that wait, piece by piece, and shows them together at the end. */
  const finishLines = (pause: number) => {
    clearTimeout(nextPiece);
    nextPiece = setTimeout(() => {
      nextPiece = undefined;
      const { structure, placement, routes, isMoving } = store.getState();
      moreRoutes = routeLines(structure, placement, moreRoutes ?? routes, {
        most: PIECE,
        isGesture: isMoving,
      });
      // While a box is pulled, only those follow that pass by it.
      if (!isMoving && !isComplete(moreRoutes)) {
        finishLines(0);
        return;
      }
      const done = moreRoutes;
      moreRoutes = undefined;
      store.setState(({ labels, selection }) => ({
        routes: done,
        labels: createLabels(structure, placement, labels.known, {
          routes: done,
          textOn,
          selection,
        }),
      }));
    }, pause);
  };
  if (!isComplete(store.getState().routes)) finishLines(PAUSE_MS);
  const graphNow = () => session.store.getState().visible.graph;
  /** Without what the gesture has moved already. */
  const scene = (): Scene => {
    const { settings, structure } = store.getState();
    return { graph: graphNow(), settings, structure, placement: base.placement, commands };
  };
  const isLocked = () => store.getState().arrangement?.kind === 'shown';

  const stop = session.store.subscribe((now, before) => {
    if (now.visible !== before.visible) {
      const { naming, choice } = store.getState();
      const isGone = (id: string | undefined) =>
        id !== undefined &&
        before.visible.graph.object(id) !== undefined &&
        now.visible.graph.object(id) === undefined;
      update({
        // Otherwise "Redo" would ask for the name once more.
        ...(isGone(naming?.id) && { naming: undefined }),
        ...(isGone(choice?.from) && { choice: undefined }),
      });
    }
    if (now.selection === before.selection) return;
    update({ selection: new Set(now.selection) });
    // Something else has selected it: a finding, the inspector, a table. What a
    // change of the model takes out of the selection is no reason to go anywhere.
    // A selection is no command: what cannot be seen stays so.
    const isFromOutside = now.selection !== ownSelection && now.visible === before.visible;
    if (isFromOutside) show(now.selection, 'nearest');
  });

  // -------------------------------------------------------------- the service

  const send = async (step: Step, fields: readonly string[] = []): Promise<Outcome> => {
    const [only, ...others] = step.commands;
    if (only && others.length === 0 && !step.label) {
      return session.execute(only.name, only.input, fields);
    }
    const calls = step.commands.map(({ name, input }) => ({ name, input }));
    const { key, params } = step.label ?? {};
    // In a batch, a field is named with the place of its command.
    const paths = fields.flatMap((field) => [
      field,
      ...calls.map((_, index) => `commands.${String(index)}.input.${field}`),
    ]);
    return session.execute(
      'batch',
      {
        commands: calls,
        ...(key !== undefined && { label: { key, ...(params && { params: { ...params } }) } }),
      },
      paths,
    );
  };
  const sendIf = async (step: Step | undefined): Promise<boolean> =>
    step !== undefined && (await send(step)).ok;

  // -------------------------------------------------------- selecting, showing

  const select: GraphEditor['select'] = (ids) => {
    ownSelection = [...ids];
    session.select(ownSelection);
  };

  const rectOf = (id: Id): Rect | undefined => {
    const { structure, placement, routes } = store.getState();
    const box = structure.standIn(id);
    if (box !== undefined) return placement.onCanvas.get(box);
    const line = structure.lines.find((one) =>
      one.kind === 'merged' ? one.links.some(({ stands }) => stands === id) : one.stands === id,
    );
    const middle = line && routes.get(line.id)?.middle;
    return middle && { ...minus(middle, { x: boxSize.w / 2, y: boxSize.h / 2 }), ...boxSize };
  };

  const showRect = (rect: Rect, how: 'center' | 'nearest') => {
    if (stage) leave(stage.show(rect, how));
  };

  const show = (ids: readonly string[], how: 'center' | 'nearest') => {
    const rect = around(ids.flatMap((id) => rectOf(id) ?? []));
    if (rect) showRect(rect, how);
  };

  /** Expands and turns on what is in the way. Only where the user asks for it. */
  const uncover = async (ids: readonly Id[], how: 'center' | 'nearest'): Promise<void> => {
    const step = revealStep(scene(), ids, store.getState().layers);
    if (step && !(await send(step)).ok) return;
    show(ids, how);
  };

  // ------------------------------------------------------------------- moving

  const inside = (ids: Iterable<string>): ReadonlySet<string> => {
    const found = new Set(ids);
    for (const { id, parent } of store.getState().structure.boxes.values()) {
      if (parent !== undefined && found.has(parent)) found.add(id);
    }
    return found;
  };

  /** What lies at this place, on top of everything else that `accepts` it. */
  const boxAt = (
    pointer: Point,
    accepts: (box: SceneBox, rect: Rect) => boolean,
  ): SceneBox | undefined => {
    let best: SceneBox | undefined;
    for (const box of store.getState().structure.boxes.values()) {
      const rect = base.placement.onCanvas.get(box.id);
      if (!rect || !contains(rect, pointer) || !accepts(box, rect)) continue;
      // Boxes lie above frames, whatever comes first.
      if (best && best.kind !== 'frame' && box.kind === 'frame') continue;
      best = box;
    }
    return best;
  };

  const dropTarget = (
    grabbed: string,
    moved: ReadonlyMap<string, Point>,
    pointer: Point,
  ): Target | undefined => {
    const { structure, settings } = store.getState();
    const box = structure.boxes.get(grabbed);
    if (box?.object?.type !== ROOT_TYPE || box.isRoot) return undefined;
    const own = inside(moved.keys());
    const hit = boxAt(
      pointer,
      ({ id, object }) => object?.type === ROOT_TYPE && isBox(id) && !own.has(id),
    );
    const parent = hit?.id ?? null;
    // Outside of the outermost box of a part there is nothing to put it on.
    if (parent === null && settings.scope !== undefined) return undefined;
    return parent === (box.parent ?? null) ? undefined : { parent };
  };
  /** An open end has the object of its interface, not a place of its own. */
  const isBox = (id: string) => {
    const kind = store.getState().structure.boxes.get(id)?.kind;
    return kind === 'box' || kind === 'collapsed' || kind === 'frame';
  };

  /** On the grid of the canvas; of a junction, its middle. */
  const onGrid = (id: string, corner: Point): Point => {
    const box = store.getState().structure.boxes.get(id);
    const rect = base.placement.onCanvas.get(id);
    if (box?.kind !== 'junction' || !rect) return { x: snap(corner.x), y: snap(corner.y) };
    const half = { x: rect.w / 2, y: rect.h / 2 };
    const middle = plus(corner, half);
    return minus({ x: snap(middle.x), y: snap(middle.y) }, half);
  };

  const letGo = async (): Promise<void> => {
    const mine = held;
    if (!mine) return;
    const step = mine.canceled ? undefined : moveStep(scene(), mine.moved, mine.target);
    update({ target: undefined, isMoving: false });
    // The boxes stay where they were let go until the answer is here.
    if (step) await send(step);
    if (held !== mine) return;
    held = undefined;
    update();
  };

  // --------------------------------------------------------------------- size

  const resize: GraphEditor['resize'] = (id, edges, by) => {
    const { settings, structure } = store.getState();
    if (isLocked()) return;
    resizeFrom ??= base.placement;
    const box = structure.boxes.get(id);
    const rect = resizeFrom.inFrame.get(id);
    if (!box || !rect || box.kind !== 'frame') return;
    const content = [...structure.boxes.values()].filter(({ parent }) => parent === id);
    const rects = content.flatMap((one) => resizeFrom?.inFrame.get(one.id) ?? []);
    const room = {
      left: Math.min(rect.w, ...rects.map(({ x }) => x)) - PADDING,
      top: Math.min(rect.h, ...rects.map(({ y }) => y)) - HEADER - PADDING,
      right: Math.max(0, ...rects.map(({ x, w }) => x + w)) + PADDING,
      bottom: Math.max(0, ...rects.map(({ y, h }) => y + h)) + PADDING,
    };
    const atMost = (value: number, limit: number) =>
      Math.min(value, Math.floor(limit / GRID) * GRID);
    const left = edges.left ? atMost(snap(by.x), Math.min(room.left, rect.w - smallestFrame.w)) : 0;
    const top = edges.top ? atMost(snap(by.y), Math.min(room.top, rect.h - smallestFrame.h)) : 0;
    const w = edges.right
      ? Math.max(snap(rect.w + by.x), smallestFrame.w, room.right)
      : rect.w - left;
    const h = edges.bottom
      ? Math.max(snap(rect.h + by.y), smallestFrame.h, room.bottom)
      : rect.h - top;
    const places = new Map<string, Place>([
      [id, { ...settings.places.get(id), x: rect.x + left, y: rect.y + top, w, h }],
    ]);
    if (left !== 0 || top !== 0) {
      // What is inside stays where it is on the canvas.
      for (const one of content) {
        const inFrame = resizeFrom.inFrame.get(one.id);
        if (!inFrame || one.kind === 'open-end' || one.kind === 'draft') continue;
        const at = placeOf(one, { ...inFrame, ...minus(inFrame, { x: left, y: top }) });
        places.set(one.id, { ...settings.places.get(one.id), ...at });
      }
    }
    resized = places;
    update();
  };

  const endResize = async (): Promise<void> => {
    const mine = resized;
    const from = resizeFrom;
    resizeFrom = undefined;
    if (!mine) return;
    const isSame = [...mine].every(([id, { w, h, x, y }]) => {
      const rect = from?.inFrame.get(id);
      return rect?.x === x && rect.y === y && rect.w === w && rect.h === h;
    });
    if (!isSame) await sendIf(resizeStep(scene(), mine));
    if (resized !== mine) return;
    resized = undefined;
    update();
  };

  // ------------------------------------------------------------------- naming

  const startCreating = (parent: Id | undefined, at?: Point) => {
    if (isLocked()) return;
    draft = { parent, ...(at && { at }) };
    update({ naming: { id: DRAFT }, choice: undefined });
    const rect = store.getState().placement.onCanvas.get(DRAFT);
    if (rect) showRect(rect, 'nearest');
  };

  const endNaming = () => {
    draft = undefined;
    update({ naming: undefined });
  };

  const submitName: GraphEditor['submitName'] = async (text) => {
    const { naming } = store.getState();
    const title = text.trim();
    if (!naming) return;
    const isNew = naming.id === DRAFT;
    const object = graphNow().object(naming.id);
    if (isNew ? title === '' : !object || titleOf(object) === title) {
      endNaming();
      return;
    }
    const step =
      isNew && draft
        ? createStep(scene(), title, draft.parent, draft.at)
        : renameStep(naming.id, title);
    const outcome = await send(step, ['title']);
    if (store.getState().naming?.id !== naming.id) return;
    if (!outcome.ok) {
      const [error] = Object.values(outcome.atFields);
      if (error !== undefined) update({ naming: { ...naming, error } });
      return;
    }
    endNaming();
    if (!isNew) {
      stage?.focus(naming.id);
      return;
    }
    const id = createdId(outcome);
    if (id === undefined) return;
    select([id]);
    stage?.focus(id);
  };

  // ------------------------------------------------------------------ linking

  const aimAt = (from: string, pointer: Point, line: string | undefined) => {
    const { structure } = store.getState();
    const own = inside([from]);
    const hit = boxAt(
      pointer,
      ({ id, kind }, rect) =>
        !own.has(id) &&
        kind !== 'open-end' &&
        kind !== 'draft' &&
        // Only the header of a frame is the frame; the rest is free canvas.
        (kind !== 'frame' || pointer.y <= rect.y + HEADER),
    );
    const under = structure.lines.find(({ id }) => id === line);
    const to =
      hit?.kind === 'frame' || !hit
        ? ((under?.kind === 'interface' ? under.stands : undefined) ?? hit?.id)
        : hit.id;
    if (to === undefined) return undefined;
    const found = optionsBetween(graphNow(), structure.interfaces, from, to);
    return found.length > 0 ? { to, options: found, mark: hit?.id === to ? to : line } : undefined;
  };

  const hold = () => {
    holding?.end();
    holding = picked = stage?.holdKeys();
  };
  const takePicked = (): EarlyKeys | undefined => {
    if (picked?.typed() === undefined) hold();
    const keys = picked;
    picked = undefined;
    return keys;
  };
  const keysOfName = (): EarlyKeys | undefined =>
    early !== undefined && early.id === store.getState().naming?.id ? early.keys : undefined;

  const pickOption: GraphEditor['pickOption'] = async (option) => {
    update({ choice: undefined, target: undefined });
    const isNamed = option.kind === 'interface';
    const keys = isNamed ? takePicked() : undefined;
    try {
      const outcome = await send(linkStep(scene(), option));
      const id = outcome.ok ? createdId(outcome) : undefined;
      if (id === undefined) return;
      select([id]);
      // It is called "New interface" until the user says something better.
      if (!isNamed) return;
      early = { id, keys };
      update({ naming: { id } });
    } finally {
      keys?.endSoon();
    }
  };

  /** Outside of the outermost box of a part, nothing could be seen. */
  const canLeave = () => store.getState().settings.scope === undefined;

  const choose = (from: Id, at: Point, link: LinkChoice) => {
    const graph = graphNow();
    const canClear = link.kind === 'part-of' && canLeave() && isPlaced(graph, from);
    const objects = targetsOf(graph, from, link, store.getState().settings.scope);
    update({ choice: { kind: 'object', at, from, link, objects, canClear } });
  };

  // ---------------------------------------------------------------- the rest

  const showView = (id: Id) => {
    wantedView = id;
    held = undefined;
    resized = undefined;
    draft = undefined;
    arranger.cancel();
    update({
      ...nowhere,
      shown: store.getState().shown + 1,
      naming: undefined,
      openLine: undefined,
      choice: undefined,
      arrangement: undefined,
    });
    onView?.(id);
  };

  return {
    store,
    session,
    attach: (next) => {
      stage = next;
      return () => {
        if (stage === next) stage = undefined;
      };
    },
    dispose: () => {
      clearTimeout(nextPiece);
      stop();
      arranger.cancel();
    },

    select,
    toggleSelected: (id) => {
      const { selection } = store.getState();
      select(selection.has(id) ? [...selection].filter((one) => one !== id) : [...selection, id]);
    },
    toggleAmongShown: (id) => {
      const { selection, structure } = store.getState();
      const shown = shownIn(structure);
      const kept = [...selection].filter((one) => one !== id && shown.has(one));
      select(selection.has(id) ? kept : [...kept, id]);
    },
    selectAll: () => {
      const { structure } = store.getState();
      const boxes = [...structure.boxes.values()].filter(
        ({ kind, isRoot }) => !isRoot && kind !== 'open-end' && kind !== 'draft',
      );
      select(boxes.map(({ id }) => id));
    },

    drag: (grabbed, moved, pointer) => {
      if (isLocked() || held?.canceled) return;
      const corners = new Map([...moved].map(([id, corner]) => [id, onGrid(id, corner)]));
      const target = dropTarget(grabbed, corners, pointer);
      const { isMoving } = store.getState();
      // Between two steps of the grid, nothing moves but the pointer.
      const isSame =
        isMoving &&
        held?.target?.parent === target?.parent &&
        held?.moved.size === corners.size &&
        [...corners].every(([id, corner]) => {
          const before = held?.moved.get(id);
          return before !== undefined && isSamePoint(before, corner);
        });
      if (isSame) return;
      held = { moved: corners, ...(target && { target }) };
      update({ target: target?.parent ?? undefined, isMoving: true });
    },
    drop: letGo,
    nudge: (right, down) => {
      const { structure, selection } = store.getState();
      const boxes = outermost(structure, [...selection]).filter(({ kind }) => kind !== 'open-end');
      if (isLocked() || boxes.length === 0) return false;
      const moved = new Map<string, Point>();
      for (const { id } of boxes) {
        const from = held?.moved.get(id) ?? base.placement.onCanvas.get(id);
        if (from) moved.set(id, onGrid(id, plus(from, { x: right * GRID, y: down * GRID })));
      }
      held = { moved };
      update({ isMoving: true });
      return true;
    },
    settle: letGo,
    resize,
    endResize,
    cancel: () => {
      const { naming, choice, openLine } = store.getState();
      if (naming) {
        endNaming();
        return true;
      }
      if (choice || openLine !== undefined) {
        update({ choice: undefined, openLine: undefined });
        return true;
      }
      if (held && !held.canceled) {
        held = { ...held, canceled: true };
        update({ target: undefined });
        return true;
      }
      return false;
    },

    fold: async (ids, collapsed) => {
      if (!isLocked()) await sendIf(collapseStep(scene(), ids, collapsed));
    },
    expandLine: async ({ collapsed }) => {
      update({ openLine: undefined });
      if (!isLocked()) await sendIf(collapseStep(scene(), collapsed, false));
    },
    setOpenLine: (openLine) => {
      update({ openLine });
    },

    startCreating: (parent) => {
      const { settings, structure } = store.getState();
      // Without a box it is not placed; in the view of a part, nobody could see it then.
      startCreating(parent ?? (settings.scope === undefined ? undefined : structure.root));
    },
    startCreatingAt: (pointer) => {
      const { settings, structure } = store.getState();
      const frame = boxAt(pointer, ({ kind }) => kind === 'frame');
      const parent = frame?.id ?? (settings.scope === undefined ? undefined : structure.root);
      const corner = {
        x: snap(pointer.x - boxSize.w / 2),
        y: snap(pointer.y - boxSize.h / 2),
      };
      const around = parent === undefined ? undefined : base.placement.onCanvas.get(parent);
      const at = around ? minus(corner, around) : corner;
      startCreating(
        parent,
        around ? { x: Math.max(at.x, FIRST.x), y: Math.max(at.y, FIRST.y) } : at,
      );
    },
    startNaming: (id) => {
      if (isLocked()) return;
      draft = undefined;
      update({ naming: { id }, choice: undefined });
    },
    submitName,
    cancelNaming: endNaming,
    holdKeys: hold,
    earlyKeys: () => keysOfName()?.typed() ?? '',
    endEarlyKeys: () => {
      keysOfName()?.end();
    },

    aim: (from, pointer, line) => {
      const mark = isLocked() ? undefined : aimAt(from, pointer, line)?.mark;
      if (store.getState().target !== mark) update({ target: mark });
      return mark;
    },
    connect: async (from, pointer, at, line) => {
      const found = isLocked() ? undefined : aimAt(from, pointer, line);
      const [only, ...others] = found?.options ?? [];
      update({ target: undefined });
      if (!found || !only) return;
      if (others.length === 0) await pickOption(only);
      else update({ choice: { kind: 'between', at, from, to: found.to, options: found.options } });
    },
    startLinking: (from, at) => {
      const choices = isLocked()
        ? []
        : choicesFor(graphNow(), from, canLeave(), store.getState().settings.scope);
      const [only, ...others] = choices;
      if (!only) return;
      if (others.length === 0) choose(from, at, only);
      else update({ choice: { kind: 'relation', at, from, choices } });
    },
    pickOption,
    pickChoice: choose,
    pickObject: async (id) => {
      const { choice } = store.getState();
      if (choice?.kind !== 'object') return;
      const { from, link } = choice;
      await pickOption(optionOf(from, id, link));
    },
    pickNone: async () => {
      const { choice } = store.getState();
      if (choice?.kind !== 'object') return;
      update({ choice: undefined });
      await send(putStep(scene(), choice.from, null));
    },
    endChoice: () => {
      const { choice } = store.getState();
      if (!choice) return;
      update({ choice: undefined });
      // Unless the next question or a name has the focus by then.
      stage?.focus(choice.from, () => {
        const now = store.getState();
        return now.choice === undefined && now.naming === undefined;
      });
    },

    toggleLayer: async (id) => {
      const { settings } = store.getState();
      const isOn = settings.layers.has(id);
      const layers = isOn
        ? [...settings.layers].filter((one) => one !== id)
        : [...settings.layers, id];
      await send(listStep({ settings }, { layers }));
    },
    setFilter: async (lists) => {
      await send(listStep(store.getState(), lists));
    },

    arrange: async () => {
      const { structure, settings, arrangement } = store.getState();
      if (arrangement?.kind === 'running' || isLocked()) return;
      update({ arrangement: { kind: 'running' } });
      const done = await arranger
        .arrange(graphForElk(structure, settings.places))
        .catch((cause: unknown) => {
          update({ arrangement: undefined });
          throw cause;
        });
      if (done.kind === 'canceled') return;
      if (done.kind === 'stopped') {
        update({ arrangement: { kind: 'stopped' } });
        return;
      }
      const now = store.getState();
      const places = placesFromElk(done.graph, now.structure, now.settings.places);
      const { boxes } = now.structure;
      update({ arrangement: { kind: 'shown', places, boxes } });
      stage?.fit();
    },
    keepArrangement: async () => {
      const { arrangement } = store.getState();
      if (arrangement?.kind !== 'shown') return;
      // Some of it may be gone by now, or lie in another box: its place counts from there.
      const { structure, settings } = store.getState();
      const places = [...arrangement.places].flatMap(([id, { x, y }]) => {
        const box = structure.boxes.get(id);
        const isThere = box !== undefined && box.parent === arrangement.boxes.get(id)?.parent;
        return isThere ? [[id, { ...settings.places.get(id), x, y }] as const] : [];
      });
      const step = arrangeStep(scene(), new Map(places));
      if (step && !(await send(step)).ok) return;
      update({ arrangement: undefined });
      stage?.focus();
    },
    endArrangement: () => {
      const { arrangement } = store.getState();
      if (!arrangement) return;
      if (arrangement.kind === 'running') arranger.cancel();
      update({ arrangement: undefined });
      // The canvas shows all of the old arrangement, as it did with the new one.
      if (arrangement.kind === 'shown') stage?.fit();
      // The button that was pressed is gone.
      stage?.focus();
    },

    setSearch: (text) => {
      update({ search: text === undefined ? undefined : { text, matches: [], current: 0 } });
      const { search } = store.getState();
      const [first] = search?.matches ?? [];
      if (first !== undefined) showMatch(first);
    },
    nextMatch: (by) => {
      const { search } = store.getState();
      const count = search?.matches.length ?? 0;
      if (!search || count === 0) return;
      const current = (search.current + by + count) % count;
      update({ search: { ...search, current } });
      const match = search.matches[current];
      if (match !== undefined) showMatch(match);
    },

    showView,
    createView: async () => {
      const { views, settings } = store.getState();
      const outcome = await send(createViewStep(views.find(({ id }) => id === settings.id)));
      const id = outcome.ok ? createdId(outcome) : undefined;
      if (id === undefined) return;
      showView(id);
      update({ naming: { id } });
    },
    deleteView: async () => {
      const { settings, views } = store.getState();
      // The first one stays, as in every table (docs/design.md, 10.6).
      const [first] = views;
      const { id } = settings;
      if (id === undefined || !first || id === first.id) return;
      if ((await send(deleteViewStep(id))).ok) showView(first.id);
    },

    uncover: (ids) => uncover(ids, 'nearest'),
    showSelection: () => {
      show([...store.getState().selection], 'nearest');
    },
    bringIntoView: async (id) => {
      const rect = rectOf(id);
      if (rect) await stage?.show(rect, 'nearest');
    },
    reveal: async (ids) => {
      select(ids);
      await uncover(ids, 'center');
      const [first] = ids;
      if (first !== undefined) stage?.focus(first);
    },
  };

  function showMatch(id: string): void {
    const { placement, routes } = store.getState();
    const middle = routes.get(id)?.middle;
    const rect = placement.onCanvas.get(id) ?? (middle && { ...middle, w: 0, h: 0 });
    if (rect) showRect(rect, 'nearest');
  }
}

/** What a command says about the object that it has created; in a batch, the last one. */
function createdId(outcome: Extract<Outcome, { ok: true }>): Id | undefined {
  const { result } = outcome;
  const read = (value: unknown): Id | undefined => {
    if (typeof value !== 'object' || value === null) return undefined;
    if ('id' in value && typeof value.id === 'string') return value.id;
    if (!('results' in value) || !Array.isArray(value.results)) return undefined;
    return (value.results as readonly unknown[]).map(read).findLast((id) => id !== undefined);
  };
  return read(result);
}

function optionOf(from: Id, to: Id, link: LinkChoice): LinkOption {
  if (link.kind === 'interface') return { kind: 'interface', source: from, target: to };
  if (link.kind === 'link')
    return { kind: 'link', relation: link.relation, source: from, target: to };
  return { kind: 'link', relation: STRUCTURE_RELATION, source: to, target: from };
}

function isSameList(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((one, index) => one === b[index]);
}

function isSamePlaces(a: ReadonlyMap<string, Place>, b: ReadonlyMap<string, Place>): boolean {
  return a.size === b.size && [...a].every(([id, place]) => b.get(id) === place);
}

/**
 * Boxes and lines whose object has the text. For an object that cannot be seen
 * stands what hides it: the collapsed box, or the merged line.
 */
function findMatches(structure: Structure, graph: GraphReader, search: Search): Search {
  const wanted = search.text.trim().toLowerCase();
  if (wanted === '') return { ...search, matches: [], current: 0 };
  const hits = new Set<string>();
  for (const object of graph.objects()) {
    const { spec } = object.type === structure.interfaces.type ? propsOf(object) : {};
    const texts = [keyOf(object), titleOf(object), typeof spec === 'string' ? spec : undefined];
    if (!texts.some((text) => text?.toLowerCase().includes(wanted))) continue;
    hits.add(object.type === ROOT_TYPE ? (structure.standIn(object.id) ?? '') : object.id);
  }
  const isHit = (line: SceneLine) =>
    line.kind === 'merged' ? line.links.some(({ stands }) => hits.has(stands)) : hits.has(line.id);
  const matches = [
    ...[...structure.boxes.keys()].filter((id) => hits.has(id)),
    ...structure.lines.filter(isHit).map(({ id }) => id),
  ];
  const before = search.matches[search.current];
  const current = before === undefined ? 0 : Math.max(0, matches.indexOf(before));
  return { ...search, matches, current };
}
