// One open project: the copy of its model, its findings, and the way to change
// it. Everything the views show and do goes through here.

import type { Finding, Id, JsonValue } from '@platform/core/model';
import type { ModuleModel } from '@platform/extension-api/model';
import type { CommandError, TopicMap } from '@platform/protocol';
import { noticeTexts } from '@platform/texts';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { errorText, objectContext, refText } from '../messages/message-text.ts';
import type { Messages } from '../messages/messages.ts';
import type { Answer, ServiceClient } from '../service-client.ts';
import { createFrameStore, readFrame, type FrameStore } from './frame-state.ts';
import { createModelCopy, type CopyState } from './model-copy.ts';
import { visibleModel, type VisibleModel } from './visibility.ts';

export interface SessionState extends Pick<CopyState, 'graph' | 'rev' | 'undo' | 'redo'> {
  /** The model as the user sees it, without hidden modules. */
  readonly visible: VisibleModel;
  /** Missing until the service has answered for the first time. */
  readonly findings: readonly Finding[] | undefined;
  /** Objects and links: `graph.object(id) ?? graph.link(id)`. */
  readonly selection: readonly Id[];
  /** The last attempt to write the files failed; it ends with the next one that works. */
  readonly saveFailed: boolean;
  /**
   * Why, if it was not the writing that failed: the files were changed from
   * outside and could not be loaded again.
   */
  readonly saveProblem: string | undefined;
  /** Files were changed from outside, and the user has not closed the banner yet. */
  readonly reloaded: Reloaded | undefined;
  /** A line that was set aside as damaged counts again, and nothing before it can be undone. */
  readonly hasLineBack: boolean;
}

export interface Reloaded {
  /** Texts of the steps that do not fit the newer state. */
  readonly skipped: readonly string[];
  /** How many steps were not saved at that time. */
  readonly unsaved: number;
}

/** What a command gave back. A refusal that belongs to no field is already on the screen. */
export type Outcome =
  | { readonly ok: true; readonly result: JsonValue }
  | {
      readonly ok: false;
      readonly error: CommandError;
      /** The reasons that belong to the fields which the caller has named, by their path. */
      readonly atFields: Readonly<Record<string, string>>;
    };

export interface Session {
  readonly projectId: string;
  readonly sessionId: string;
  readonly store: StoreApi<SessionState>;
  readonly frame: FrameStore;
  /**
   * Sends a command. `fields` are the paths that have a field on the screen, as
   * they are called in the object: "title", "props.quantity". Their reasons come
   * back, and the caller shows them there. Every other reason is told right here
   * (section 15.1).
   */
  readonly execute: (
    name: string,
    input: JsonValue,
    fields?: readonly string[],
  ) => Promise<Outcome>;
  readonly undo: () => Promise<void>;
  readonly redo: () => Promise<void>;
  readonly select: (ids: readonly Id[]) => void;
  readonly dismissReloaded: () => void;
  readonly dismissLineBack: () => void;
  /** Commands that the service has not answered yet. */
  readonly unanswered: () => readonly Promise<Outcome>[];
  /** Tries at once to write what is not on the disk yet, and tells if that fails. */
  readonly save: () => Promise<void>;
  /** Settings that this computer keeps for the project. */
  readonly local: {
    /** null if there is no such setting. */
    readonly get: (key: string) => Promise<JsonValue>;
    readonly set: (key: string, value: JsonValue) => Promise<void>;
  };
  /** The copy may be old: fetches the whole state. */
  readonly refresh: () => Promise<void>;
  /** Stops following the project. Closing it is up to the service. */
  readonly dispose: () => void;
}

export interface SessionOptions {
  readonly client: ServiceClient;
  readonly projectId: string;
  readonly modules: readonly ModuleModel[];
  readonly messages: Messages;
  /** Told after a step was taken back or repeated, with the objects it touched. */
  readonly onStep?: (session: Session, objects: readonly Id[]) => void;
}

export type OpenedSession =
  | { readonly ok: true; readonly session: Session }
  | Extract<Answer<'projects.open'>, { ok: false }>;

const FRAME = 'frame';

/** The events about an open project. Others, such as "app.moveProgress", are about all of them. */
type SessionTopic = {
  [T in keyof TopicMap]: TopicMap[T] extends { readonly sessionId: string } ? T : never;
}[keyof TopicMap];

export async function openSession(options: SessionOptions): Promise<OpenedSession> {
  const { client, projectId, modules, messages, onStep } = options;
  const stops: (() => void)[] = [];
  /** Until the identifier of the session is known, events wait here. */
  const early: (() => void)[] = [];
  const known: { sessionId?: string } = {};

  const listen = <T extends SessionTopic>(topic: T, take: (payload: TopicMap[T]) => void) => {
    const mine = (payload: TopicMap[T]) => {
      if (payload.sessionId === known.sessionId) take(payload);
    };
    stops.push(
      client.on(topic, (payload) => {
        if (known.sessionId === undefined) early.push(() => mine(payload));
        else mine(payload);
      }),
    );
  };
  const dispose = () => {
    for (const stop of stops.splice(0)) stop();
  };

  // Everything below is set before the first of these is called.
  const on: { -readonly [T in SessionTopic]?: (payload: TopicMap[T]) => void } = {};
  listen('session.changed', (payload) => on['session.changed']?.(payload));
  listen('session.saved', (payload) => on['session.saved']?.(payload));
  listen('session.saveFailed', (payload) => on['session.saveFailed']?.(payload));
  listen('session.findingsChanged', (payload) => on['session.findingsChanged']?.(payload));
  listen('session.reloaded', (payload) => on['session.reloaded']?.(payload));

  const opened = await client.call('projects.open', { projectId });
  if (!opened.ok) {
    dispose();
    return opened;
  }
  const { snapshot, backupProblem } = opened.result;
  const id = opened.result.sessionId;

  const [savedFrame, firstFindings] = await Promise.all([
    client.call('local.get', { sessionId: id, key: FRAME }),
    client.call('session.findings', { sessionId: id }),
  ]);

  const tell = (error: CommandError) => {
    messages.refused(error, { graph: copy.store.getState().graph });
  };

  const copy = createModelCopy({
    snapshot,
    fetch: () => client.call('session.snapshot', { sessionId: id }),
    onError: tell,
    onChanged: (event) => {
      if (event.origin !== 'undo' && event.origin !== 'redo') return;
      const sentence = event.origin === 'undo' ? noticeTexts.undid : noticeTexts.redid;
      messages.toast({ kind: event.origin, text: sentence(refText(event.label)) });
      const { graph } = copy.store.getState();
      const touched = event.changes.flatMap((change) => {
        if (change.kind === 'object') return [change.id];
        return change.kind === 'link' && change.after
          ? [change.after.target, change.after.source]
          : [];
      });
      onStep?.(
        session,
        touched.filter((object) => graph.object(object) !== undefined),
      );
    },
  });

  let savedRev = snapshot.rev;
  const { graph, ...rest } = copy.store.getState();
  const store = createStore<SessionState>(() => ({
    graph,
    ...rest,
    visible: visibleModel(graph, modules),
    findings: firstFindings.ok ? firstFindings.result : undefined,
    selection: [],
    saveFailed: false,
    saveProblem: undefined,
    reloaded: undefined,
    hasLineBack: false,
  }));

  copy.store.subscribe((now, before) => {
    if (now.graph === before.graph) {
      store.setState(now);
      return;
    }
    const visible = visibleModel(now.graph, modules);
    const { selection } = store.getState();
    const still = selection.filter(visible.isVisible);
    store.setState({
      ...now,
      visible,
      ...(still.length < selection.length && { selection: still }),
    });
  });

  const fetchFindings = async () => {
    const answer = await client.call('session.findings', { sessionId: id });
    if (answer.ok) store.setState({ findings: answer.result });
    else tell(answer.error);
  };

  /**
   * The service sends the events about a call before it answers. An answer that
   * knows a later revision than the copy says that one of them was lost.
   */
  const catchUp = async (rev: number) => {
    if (rev > copy.store.getState().rev) await session.refresh();
  };

  const step = async (method: 'session.undo' | 'session.redo') => {
    const answer = await client.call(method, { sessionId: id });
    if (answer.ok) {
      await catchUp(answer.result.rev);
      return;
    }
    const sentence = method === 'session.undo' ? noticeTexts.cannotUndo : noticeTexts.cannotRedo;
    messages.refused(answer.error, { graph: store.getState().graph, sentence });
  };

  const local: Session['local'] = {
    get: async (key) => {
      const answer = await client.call('local.get', { sessionId: id, key });
      return answer.ok ? answer.result : null;
    },
    set: async (key, value) => {
      const answer = await client.call('local.set', { sessionId: id, key, value });
      if (!answer.ok) tell(answer.error);
    },
  };

  const execute: Session['execute'] = async (name, input, fields = []) => {
    const answer = await client.call('session.execute', {
      sessionId: id,
      command: { name, input },
    });
    if (answer.ok) {
      await catchUp(answer.result.rev);
      return { ok: true, result: answer.result.result };
    }
    const { error } = answer;
    const { graph: now } = store.getState();
    const atFields: Record<string, string> = {};
    const others = (error.issues ?? []).filter(({ path, message, objectId }) => {
      // What is wrong with the input itself is found below "patch".
      const inObject = path.replace(/^patch\./, '');
      const field = fields.find((one) => inObject === one || inObject.startsWith(`${one}.`));
      if (field === undefined) return true;
      // What is a title elsewhere is a name in the project (section 17.4).
      const context = name.startsWith('project.')
        ? { type: 'project' }
        : objectContext(now, objectId);
      atFields[field] ??= refText(message, context);
      return false;
    });
    if (Object.keys(atFields).length === 0) tell(error);
    else if (others.length > 0) tell({ ...error, issues: others });
    return { ok: false, error, atFields };
  };
  const unanswered = new Set<Promise<Outcome>>();

  const session: Session = {
    projectId,
    sessionId: id,
    store,
    frame: createFrameStore(readFrame(savedFrame.ok ? savedFrame.result : null), (state) => {
      leave(local.set(FRAME, state));
    }),
    execute: async (...command) => {
      const work = execute(...command);
      unanswered.add(work);
      try {
        return await work;
      } finally {
        unanswered.delete(work);
      }
    },
    undo: () => step('session.undo'),
    redo: () => step('session.redo'),
    select: (ids) => {
      store.setState({ selection: ids });
    },
    dismissReloaded: () => {
      store.setState({ reloaded: undefined });
    },
    dismissLineBack: () => {
      store.setState({ hasLineBack: false });
    },
    unanswered: () => [...unanswered],
    save: async () => {
      const answer = await client.call('session.save', { sessionId: id });
      // The banner stays as it is, so it alone would not say that anything was tried.
      if (!answer.ok) messages.refused(answer.error, { sentence: noticeTexts.cannotSave });
    },
    local,
    refresh: async () => {
      await copy.refresh();
      await fetchFindings();
    },
    dispose,
  };

  on['session.changed'] = copy.apply;
  on['session.saved'] = ({ rev }) => {
    savedRev = Math.max(savedRev, rev);
    if (store.getState().saveFailed) store.setState({ saveFailed: false, saveProblem: undefined });
  };
  on['session.saveFailed'] = ({ error: { message } }) => {
    const isLoading = message.key.startsWith('error.open-project.');
    store.setState({ saveFailed: true, saveProblem: isLoading ? refText(message) : undefined });
  };
  on['session.findingsChanged'] = () => {
    leave(fetchFindings());
  };
  // Whether the files are written now, the service says right after this; until
  // then the banner about it stays as it is.
  on['session.reloaded'] = ({ reason, snapshot: newer, skipped: steps = [] }) => {
    const skipped = steps.map(({ label }) => refText(label));
    const unsaved = Math.max(copy.store.getState().rev - savedRev, skipped.length);
    copy.replace(newer);
    if (reason === 'outside') {
      savedRev = newer.rev;
      store.setState({ reloaded: { skipped, unsaved } });
    } else {
      // Nothing was written; only this revision is no change of the user.
      savedRev++;
      store.setState({ hasLineBack: true });
    }
    leave(fetchFindings());
  };
  stops.push(
    client.onUnreadable(() => {
      leave(session.refresh());
    }),
  );

  known.sessionId = id;
  for (const replay of early.splice(0)) replay();

  if (!firstFindings.ok) tell(firstFindings.error);
  if (backupProblem) {
    const reason = errorText({ code: 'internal', message: backupProblem.message });
    messages.toast({ kind: 'refusal', text: noticeTexts.cannotBackUp(reason) });
  }
  return { ok: true, session };
}

/** For a promise that never fails: everything in here turns failures into values. */
export function leave(work: Promise<void>): void {
  work.catch((cause: unknown) => {
    queueMicrotask(() => {
      throw cause;
    });
  });
}
