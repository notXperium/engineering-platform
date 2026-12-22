// A service for tests of the user interface. It speaks the real messages and
// runs commands with the real core, but keeps everything in memory: no files,
// no clock except the fixed one. It is no second service (AP6b builds that one).

import {
  createEngine,
  createModelState,
  kernelCommands,
  redo,
  undo,
  type ChangeSet,
  type CommandDef,
  type CommandError,
  type KnownModule,
  type ModelState,
  type Refusal,
  type StepResult,
} from '@platform/core/engine';
import {
  descriptionOf,
  evaluateRules,
  FORMAT_VERSION,
  keyOf,
  readProject,
  titleOf,
  type Graph,
  type RuleDef,
  type Schema,
} from '@platform/core/model';
import type { Clock, IdSource } from '@platform/core/ports';
import {
  checkRequest,
  failure,
  PROTOCOL_VERSION,
  success,
  type Channel,
  type Event,
  type Method,
  type MethodMap,
  type Request,
  type Response,
  type SearchHit,
  type Snapshot,
  type Topic,
  type TopicMap,
} from '@platform/protocol';
import { referenceContributions, referenceSchema } from './comparison-schema.ts';
import { createFixedClock, createFixedIds } from './fixed-ports.ts';
import {
  currentFiles,
  describeProject,
  keepProject,
  newProject,
  type KeptProject,
  type StandInProject,
} from './stand-in-projects.ts';

export interface StandInServiceOptions {
  /** Default: the reference schema with the commands of the kernel, and no rules. */
  readonly schema?: Schema;
  readonly commands?: readonly CommandDef[];
  readonly modules?: readonly KnownModule[];
  readonly rules?: readonly RuleDef[];
  readonly clock?: Clock;
  readonly ids?: IdSource;
  /** What is on this computer already. */
  readonly projects?: readonly StandInProject[];
  /**
   * Told what a command or a rule has thrown: a mistake in the code under test.
   * The user interface only gets "internal". Default: it is printed.
   */
  readonly onCrash?: (cause: unknown) => void;
}

export interface StandInService {
  /** Answers the requests that arrive on this channel, and sends it all events. */
  serve(channel: Channel): void;
  /** Sends an event that nothing in here would cause, such as "session.saveFailed". */
  send<T extends Topic>(topic: T, payload: TopicMap[T]): void;
  /**
   * From now on calls of this method wait, and so does every call after them,
   * until the function that this gives is called.
   */
  hold(method: Method): () => void;
  /** The next call of this method gets this error, and nothing else happens. */
  failNext(method: Method, error: CommandError): void;
  /** What was to be shown outside of the application. */
  readonly revealed: readonly MethodMap['projects.reveal']['params'][];
}

type Outcome<M extends Method> =
  { readonly ok: true; readonly result: MethodMap[M]['result'] } | Refusal;

type Handlers = {
  readonly [M in Method]: (params: MethodMap[M]['params']) => Outcome<M>;
};

const referenceModules: readonly KnownModule[] = referenceContributions.map(({ id }) => ({
  id,
  hideable: id === 'requirements',
}));

export function createStandInService(options: StandInServiceOptions = {}): StandInService {
  const {
    schema = referenceSchema,
    commands = kernelCommands,
    modules = referenceModules,
    rules = [],
    clock = createFixedClock(),
    ids = createFixedIds(),
    onCrash = (cause) => {
      console.error(cause);
    },
  } = options;
  const engine = createEngine({ commands, modules, clock, ids });
  const projects = new Map(
    (options.projects ?? []).map((project, index) => {
      const kept = keepProject(project, index + 1);
      return [kept.id, kept] as const;
    }),
  );
  const channels = new Set<Channel>();
  const revealed: MethodMap['projects.reveal']['params'][] = [];
  const holds = new Set<{ readonly method: Method }>();
  const failures: { readonly method: Method; readonly error: CommandError }[] = [];
  /** Requests in the order in which they came. */
  const queue: { readonly request: Request; readonly channel: Channel }[] = [];

  const send: StandInService['send'] = (topic, payload) => {
    const event = { v: PROTOCOL_VERSION, kind: 'event', topic, payload } as Event;
    for (const channel of channels) channel.send(event);
  };

  const withProject = <T>(id: string, use: (project: KeptProject) => T): T | Refusal => {
    const project = projects.get(id);
    return project ? use(project) : refuse('not-found', { key: 'error.store.unknown-project' });
  };
  const withClosedProject = <T>(id: string, use: (project: KeptProject) => T): T | Refusal =>
    withProject(id, (project) =>
      project.session ? refuse('conflict', { key: 'error.store.project-in-use' }) : use(project),
    );
  const withSession = <T>(
    sessionId: string,
    use: (session: OpenSession, project: KeptProject) => T,
  ): T | Refusal => {
    const project = [...projects.values()].find(({ session }) => session?.id === sessionId);
    return project?.session
      ? use(project.session, project)
      : refuse('not-found', { key: 'error.not-found.session' });
  };

  /** Puts the new state in place and tells everybody, before the call is answered. */
  const advance = (session: OpenSession, state: ModelState, changeSet: ChangeSet | undefined) => {
    const before = session.state.graph;
    session.state = state;
    if (!changeSet) return;
    const sessionId = session.id;
    send('session.changed', changed(sessionId, state, changeSet));
    send('session.saved', { sessionId, rev: state.rev });
    const [old, now] = [before, state.graph].map((graph) =>
      JSON.stringify(evaluateRules(graph, rules)),
    );
    if (old !== now) send('session.findingsChanged', { sessionId });
  };
  const step = (sessionId: string, take: (state: ModelState) => StepResult) =>
    withSession(sessionId, (session) => {
      const done = take(session.state);
      if (!done.ok) return done;
      advance(session, done.state, done.changeSet);
      return ok({ rev: done.state.rev });
    });

  const handlers: Handlers = {
    'app.info': () =>
      ok({
        appVersion: '0.0.0',
        formatVersion: FORMAT_VERSION,
        protocolVersion: PROTOCOL_VERSION,
        os: { platform: 'linux', version: '6.0', arch: 'x64' },
      }),
    'app.saveDiagnostics': ({ sessionId }) =>
      sessionId === undefined ? ok(null) : withSession(sessionId, () => ok(null)),

    'projects.list': () =>
      ok([...projects.values()].map((project) => describeProject(project, schema))),
    'projects.create': (init) => {
      const made = newProject(init, schema, ids);
      if ('wrongField' in made) return wrongInput(made.wrongField);
      const project = keepProject(made, projects.size + 1);
      projects.set(project.id, project);
      return ok({ projectId: project.id });
    },
    'projects.restoreBackup': ({ projectId, backupId }) =>
      withClosedProject(projectId, (project) => {
        const backup = project.backups.find(({ id }) => id === backupId);
        if (!backup) return refuse('not-found', { key: 'error.store.unknown-backup' });
        const { files } = project;
        const copy = { id: ids.next(), time: clock.now(), reason: 'restore', files } as const;
        project.backups = [copy, ...project.backups];
        project.files = backup.files;
        return ok(null);
      }),
    'projects.remove': ({ projectId }) =>
      withClosedProject(projectId, () => {
        projects.delete(projectId);
        return ok(null);
      }),
    // There is one session for each open project, however many windows show it.
    'projects.open': ({ projectId }) =>
      withProject(projectId, (project) => {
        const { backupProblem } = project;
        const isNew = !project.session;
        if (!project.session) {
          const read = readProject(project.files, schema);
          if (!read.ok) return refuse('constraint', read.problem.message);
          project.session = { id: ids.next(), state: createModelState(read.graph) };
          project.lastOpened = clock.now();
        }
        const { id: sessionId, state } = project.session;
        const snapshot = snapshotOf(state);
        return ok({ sessionId, snapshot, ...(isNew && backupProblem && { backupProblem }) });
      }),
    'projects.reveal': (what) =>
      withProject(what.projectId, () => {
        revealed.push(what);
        return ok(null);
      }),
    'projects.close': ({ sessionId }) =>
      withSession(sessionId, (_, project) => {
        project.files = currentFiles(project);
        project.session = undefined;
        return ok(null);
      }),

    'session.snapshot': ({ sessionId }) =>
      withSession(sessionId, ({ state }) => ok(snapshotOf(state))),
    'session.execute': ({ sessionId, command, baseRev }) =>
      withSession(sessionId, (session) => {
        if (baseRev !== undefined && baseRev !== session.state.rev) {
          return refuse('conflict', { key: 'error.conflict.outdated' });
        }
        const done = engine.execute(session.state, command);
        if (!done.ok) return done;
        advance(session, done.state, done.changeSet);
        return ok({ rev: done.state.rev, result: asJson(done.result) });
      }),
    'session.preview': ({ sessionId, commands: calls }) =>
      withSession(sessionId, ({ state }) => {
        const done = engine.preview(state, calls);
        if (done.ok) return ok({ changes: done.changeSet?.changes ?? [], issues: [] });
        const { issues } = done.error;
        return issues ? ok({ changes: [], issues }) : done;
      }),
    'session.undo': ({ sessionId }) => step(sessionId, undo),
    'session.redo': ({ sessionId }) => step(sessionId, redo),
    'session.search': ({ sessionId, text, types, limit }) =>
      withSession(sessionId, ({ state }) => ok(search(state.graph, text, types).slice(0, limit))),
    'session.findings': ({ sessionId }) =>
      withSession(sessionId, ({ state }) => ok(evaluateRules(state.graph, rules))),

    'local.get': ({ sessionId, key }) =>
      withSession(sessionId, (_, { settings }) => ok(settings.get(key) ?? null)),
    'local.set': ({ sessionId, key, value }) =>
      withSession(sessionId, (_, { settings }) => {
        if (value === null) settings.delete(key);
        else settings.set(key, value);
        return ok(null);
      }),
  };

  const answer = <M extends Method>({ id, method, params }: Request<M>): Response => {
    const failing = failures.findIndex((next) => next.method === method);
    const [planned] = failing < 0 ? [] : failures.splice(failing, 1);
    if (planned) return failure(id, planned.error);
    try {
      const outcome = handlers[method](params);
      if (outcome.ok) return success(id, outcome.result);
      if (outcome.cause !== undefined) onCrash(outcome.cause);
      return failure(id, outcome.error);
    } catch (cause) {
      onCrash(cause);
      return failure(id, { code: 'internal', message: { key: 'error.internal' } });
    }
  };

  const work = () => {
    for (;;) {
      const [next] = queue;
      if (!next || [...holds].some(({ method }) => method === next.request.method)) return;
      queue.shift();
      next.channel.send(answer(next.request));
    }
  };

  return {
    serve(channel) {
      channels.add(channel);
      channel.onClose(() => {
        channels.delete(channel);
      });
      channel.onMessage((message) => {
        const checked = checkRequest(message);
        if (checked.ok) {
          queue.push({ request: checked.request, channel });
          work();
        } else if (checked.id !== undefined) channel.send(failure(checked.id, checked.error));
      });
    },
    send,
    hold(method) {
      const held = { method };
      holds.add(held);
      return () => {
        holds.delete(held);
        work();
      };
    },
    failNext(method, error) {
      failures.push({ method, error });
    },
    revealed,
  };
}

type OpenSession = NonNullable<KeptProject['session']>;

function ok<Result>(result: Result): { readonly ok: true; readonly result: Result } {
  return { ok: true, result };
}

function refuse(code: CommandError['code'], message: CommandError['message']): Refusal {
  return { ok: false, error: { code, message } };
}

/** The form that "protocol" gives to a wrong input. */
function wrongInput(path: string): Refusal {
  const code = 'wrong-value';
  const message = { key: `error.invalid-input.${code}`, params: { field: path } };
  return {
    ok: false,
    error: { code: 'invalid-input', message, issues: [{ path, code, message }] },
  };
}

function snapshotOf(state: ModelState): Snapshot {
  const { graph, rev } = state;
  const { project, schema } = graph;
  return { rev, project, schema, objects: graph.objects(), links: graph.links(), ...steps(state) };
}

/** What can be undone and redone. */
function steps({ undoStack, redoStack }: ModelState): Pick<Snapshot, 'undo' | 'redo'> {
  const top = (stack: readonly ChangeSet[]) => {
    const next = stack.at(-1);
    return next ? { can: true, label: next.label } : { can: false };
  };
  return { undo: top(undoStack), redo: top(redoStack) };
}

function changed(
  sessionId: string,
  state: ModelState,
  { rev, origin, label, changes }: ChangeSet,
): TopicMap['session.changed'] {
  return {
    sessionId,
    rev,
    origin,
    label,
    changes: changes.map((change) => {
      if (change.kind === 'project') return { kind: change.kind, after: change.after };
      const { kind, id } = change;
      return kind === 'object'
        ? { kind, id, after: change.after }
        : { kind, id, after: change.after };
    }),
    ...steps(state),
  };
}

/** Commands without a result give undefined, and a batch gives a list of such. */
function asJson(result: unknown): MethodMap['local.get']['result'] {
  return result === undefined
    ? null
    : (JSON.parse(JSON.stringify(result)) as MethodMap['local.get']['result']);
}

/** Finds the text as it stands, in the fields that the search covers. No ranking. */
function search(graph: Graph, text: string, types?: readonly string[]): readonly SearchHit[] {
  const wanted = text.trim().toLowerCase();
  if (wanted === '') return [];
  return graph.objects().flatMap((object) => {
    if (types && !types.includes(object.type)) return [];
    const fields = {
      key: keyOf(object),
      title: titleOf(object),
      description: descriptionOf(object),
    };
    const matches = Object.entries(fields).flatMap(([field, value]) => {
      const start = value?.toLowerCase().indexOf(wanted) ?? -1;
      return start < 0 ? [] : [{ field, start, length: wanted.length }];
    });
    const { id, type } = object;
    return matches.length > 0 ? [{ id, type, title: titleOf(object) ?? '', matches }] : [];
  });
}
