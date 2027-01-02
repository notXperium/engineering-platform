// A service for tests of the user interface. It speaks the real messages and
// runs commands with the real core, but keeps everything in memory: no files,
// no clock except the fixed one. It is no second service (AP6b builds that one).

import {
  BATCH,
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
  compareText,
  evaluateRules,
  filesToWrite,
  FORMAT_VERSION,
  newProject,
  propsOf,
  readBack,
  readProject,
  searchObjects,
  withFiles,
  writeProject,
  type Graph,
  type RuleDef,
  type Schema,
} from '@platform/core/model';
import type { Clock, IdSource } from '@platform/core/ports';
import {
  asJson,
  changedEvent,
  checkRequest,
  failure,
  PROTOCOL_VERSION,
  snapshotOf,
  success,
  type Channel,
  type Event,
  type Method,
  type MethodMap,
  type Request,
  type Response,
  type Topic,
  type TopicMap,
} from '@platform/protocol';
import { referenceContributions, referenceSchema } from './comparison-schema.ts';
import { createFixedClock, createFixedIds } from './fixed-ports.ts';
import {
  fileCommands,
  type FilesOfProject,
  type SourceFile,
  type StandInFiles,
} from './stand-in-files.ts';
import {
  backUp,
  describeProject,
  keepProject,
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
  /** Whether somebody looks after the files of projects that are created here. Default: no. */
  readonly newProjectsHaveFiles?: boolean;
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
  /** The files of the user in this project, as if somebody else worked with them. */
  filesOf(projectId: string): StandInFiles;
  /** What the user does in the next dialogs for files. Until then he cancels. */
  choose(files: readonly SourceFile[]): void;
  /** The user drops files into the window. Gives the token that the bridge would give. */
  drop(files: readonly SourceFile[]): string;
  /** What only the system can do with files, as it was asked for. Nothing is ever lost. */
  readonly system: {
    /** The files that went to the trash, with the folders above them in the project. */
    readonly trash: readonly { readonly path: string; readonly content: string }[];
    readonly opened: readonly string[];
    readonly shown: readonly string[];
    readonly copied: readonly string[];
  };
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
  // Whoever brings the commands of the modules has these already.
  const own = fileCommands.filter(({ name }) => !commands.some((one) => one.name === name));
  const engine = createEngine({ commands: [...commands, ...own], modules, clock, ids });
  const projects = new Map(
    (options.projects ?? []).map((project, index) => {
      const kept = keepProject(project, index + 1);
      return [kept.id, kept] as const;
    }),
  );
  const channels = new Set<Channel>();
  const revealed: MethodMap['projects.reveal']['params'][] = [];
  const trash: { path: string; content: string }[] = [];
  const [opened, shown, copied]: [string[], string[], string[]] = [[], [], []];
  const dropped = new Map<string, readonly SourceFile[]>();
  let chosen: readonly SourceFile[] | undefined;
  const holds = new Set<{ readonly method: Method }>();
  const failures: { readonly method: Method; readonly error: CommandError }[] = [];
  /** What comes after the answer, as with the real service, which writes and checks later. */
  const afterAnswer: (() => void)[] = [];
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

  /**
   * Puts the new state in place and tells everybody, before the call is
   * answered. That the findings are others and that all is saved comes later.
   */
  const advance = (
    session: OpenSession,
    project: KeptProject,
    state: ModelState,
    changeSet: ChangeSet | undefined,
  ): Refusal | undefined => {
    if (!changeSet) return undefined;
    const sessionId = session.id;
    const { files } = project;
    const filesOf = (graph: Graph) => withFiles(files, filesToWrite(graph, changeSet.changes));
    const back = readBack(state.graph, filesOf);
    if (!back.ok) {
      return { ...refuse('internal', { key: 'error.internal' }), cause: back.problem };
    }
    session.state = { ...state, graph: back.graph };
    send('session.changed', changedEvent(sessionId, state, changeSet));
    if (back.isOther) {
      session.state = createModelState(back.graph, state.rev + 1);
      const snapshot = snapshotOf(session.state);
      send('session.reloaded', { sessionId, reason: 'damaged-lines', snapshot });
    }
    const { graph, rev } = session.state;
    project.files = filesOf(graph);
    afterAnswer.push(() => {
      tellFiles(session, project);
      tellFindings(session, project);
      send('session.saved', { sessionId, rev });
    });
    return undefined;
  };

  const findingsOf = ({ state }: OpenSession, { workFiles }: KeptProject) => [
    ...evaluateRules(state.graph, rules),
    ...(workFiles?.findings ?? []),
  ];
  const tellFindings = (session: OpenSession, project: KeptProject): void => {
    const text = JSON.stringify(findingsOf(session, project));
    if (text === session.findings) return;
    session.findings = text;
    send('session.findingsChanged', { sessionId: session.id });
  };
  /** Only if it is another one than the window knows. */
  const tellFiles = (session: OpenSession, { workFiles }: KeptProject): void => {
    if (!workFiles) return;
    const { status } = workFiles;
    const text = JSON.stringify(status);
    if (text === session.fileStatus) return;
    session.fileStatus = text;
    send('files.changed', { sessionId: session.id, status });
  };
  /** What the files of a project need of its session, as long as it is open. */
  const connectFiles = (session: OpenSession, project: KeptProject): void => {
    const { workFiles } = project;
    if (!workFiles) return;
    workFiles.tools = {
      graph: () => session.state.graph,
      newId: () => ids.next(),
      now: () => clock.now(),
      run: (calls, origin, label) => {
        const [first] = calls;
        const isOne = calls.length === 1 && first;
        const call = isOne
          ? first
          : { name: BATCH, input: { commands: calls, ...(label && { label }) } };
        const done = engine.execute(session.state, call, origin, { internal: true });
        return done.ok ? advance(session, project, done.state, done.changeSet) : done;
      },
      onChange: () => {
        tellFiles(session, project);
        tellFindings(session, project);
      },
      onProgress: (selection, files, bytes) => {
        send('files.progress', { sessionId: session.id, selection, files, bytes });
      },
    };
    session.fileStatus = JSON.stringify(workFiles.status);
  };
  const moveToTrash =
    (workFiles: FilesOfProject) =>
    (path: string): void => {
      for (const one of workFiles.list()) {
        if (one !== path && !one.startsWith(`${path}/`)) continue;
        trash.push({ path: one, content: workFiles.read(one) ?? '' });
      }
    };
  const withWorkFiles = <T>(
    sessionId: string,
    use: (files: FilesOfProject, session: OpenSession) => T,
  ): T | Refusal =>
    withSession(sessionId, (session, { workFiles }) =>
      workFiles
        ? use(workFiles, session)
        : refuse('internal', { key: 'error.internal.files-unavailable' }),
    );
  const step = (sessionId: string, take: (state: ModelState) => StepResult) =>
    withSession(sessionId, (session, project) => {
      const done = take(session.state);
      if (!done.ok) return done;
      const refusal = advance(session, project, done.state, done.changeSet);
      return refusal ?? ok({ rev: session.state.rev });
    });

  const handlers: Handlers = {
    'app.info': () =>
      ok({
        appVersion: '0.0.0',
        formatVersion: FORMAT_VERSION,
        protocolVersion: PROTOCOL_VERSION,
        os: { platform: 'linux', version: '6.0', arch: 'x64' },
      }),
    // As if the user had chosen a place.
    'app.saveDiagnostics': ({ sessionId, includeProject }) => {
      if (sessionId !== undefined) return withSession(sessionId, () => ok({ saved: true }));
      return includeProject ? wrongInput('sessionId', 'missing') : ok({ saved: true });
    },

    'projects.list': () =>
      ok(
        [...projects.values()]
          .filter(({ isListed }) => isListed)
          .map((project) => describeProject(project, schema))
          .sort((a, b) => compareText(a.id, b.id)),
      ),
    'projects.create': ({ modules: chosen, ...content }) => {
      const newIds = { root: ids.next(), project: ids.next(), view: ids.next() };
      const made = newProject({ ...content, ids: newIds }, schema);
      if (!made.ok) return wrongInput(made.field);
      let { graph } = made;
      if (chosen) {
        const call = { name: 'project.setModules', input: chosen };
        const done = engine.execute(createModelState(graph), call);
        if (!done.ok) return done;
        ({ graph } = done.state);
      }
      const workFiles = options.newProjectsHaveFiles ? {} : undefined;
      const init = { files: writeProject(graph), ...(workFiles && { workFiles }) };
      const project = keepProject(init, projects.size + 1);
      projects.set(project.id, project);
      return ok({ projectId: project.id });
    },
    'projects.restoreBackup': ({ projectId, backupId }) =>
      withClosedProject(projectId, (project) => {
        const backup = project.backups.find(({ id }) => id === backupId);
        if (!backup) return refuse('not-found', { key: 'error.store.unknown-backup' });
        backUp(project, 'restore', clock.now());
        project.files = backup.files;
        return ok(null);
      }),
    'projects.remove': ({ projectId, deleteFiles }) =>
      withClosedProject(projectId, (project) => {
        if (deleteFiles) projects.delete(projectId);
        else project.isListed = false;
        return ok(null);
      }),
    // There is one session for each open project, however many windows show it.
    'projects.open': ({ projectId }) =>
      withProject(projectId, (project) => {
        const { backupProblem } = project;
        const isNew = !project.session;
        if (!project.session) {
          const read = readProject(project.files, schema);
          if (!read.ok) return refuse('internal', read.problem.message);
          project.session = {
            id: ids.next(),
            state: createModelState(read.graph),
            fileStatus: undefined,
            findings: undefined,
          };
          connectFiles(project.session, project);
          project.session.findings = JSON.stringify(findingsOf(project.session, project));
          const now = clock.now();
          const day = now.slice(0, 'yyyy-mm-dd'.length);
          const isCopied = project.backups.some(
            ({ time, reason }) => reason === 'daily' && time.startsWith(day),
          );
          if (!isCopied && !backupProblem) backUp(project, 'daily', now);
          project.lastOpened = now;
        }
        const { id: sessionId, state } = project.session;
        const snapshot = snapshotOf(state);
        return ok({ sessionId, snapshot, ...(isNew && backupProblem && { backupProblem }) });
      }),
    'projects.reveal': (what) =>
      withProject(what.projectId, (project) => {
        const { file } = what;
        const isThere = (name: string) => Object.hasOwn(project.files, name);
        if (file !== undefined && !isThere(file) && !isThere(`data/${file}`)) {
          return refuse('not-found', { key: 'error.not-found.file' });
        }
        revealed.push(what);
        return ok(null);
      }),
    // Everything is always saved here. A test that needs the refusal uses failNext.
    'projects.close': ({ sessionId }) =>
      withSession(sessionId, (_, project) => {
        project.session = undefined;
        if (project.workFiles) project.workFiles.tools = undefined;
        return ok(null);
      }),

    'session.snapshot': ({ sessionId }) =>
      withSession(sessionId, ({ state }) => ok(snapshotOf(state))),
    'session.execute': ({ sessionId, command, baseRev }) =>
      withSession(sessionId, (session, project) => {
        if (baseRev !== undefined && baseRev !== session.state.rev) {
          return refuse('conflict', { key: 'error.conflict.outdated' });
        }
        const done = engine.execute(session.state, command);
        if (!done.ok) return done;
        const refusal = advance(session, project, done.state, done.changeSet);
        return refusal ?? ok({ rev: session.state.rev, result: asJson(done.result) });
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
    'session.save': ({ sessionId }) =>
      withSession(sessionId, ({ state }) => {
        send('session.saved', { sessionId, rev: state.rev });
        return ok(null);
      }),
    'session.search': ({ sessionId, text, ...limits }) =>
      withSession(sessionId, ({ state }) => ok(searchObjects(state.graph, text, limits))),
    'session.findings': ({ sessionId }) =>
      withSession(sessionId, (session, project) => ok(findingsOf(session, project))),

    'local.get': ({ sessionId, key }) =>
      withSession(sessionId, (_, { settings }) =>
        isOwnName(key) ? refuseName() : ok(settings.get(key) ?? null),
      ),
    'local.set': ({ sessionId, key, value }) =>
      withSession(sessionId, (_, { settings }) => {
        if (isOwnName(key)) return refuseName();
        if (value === null) settings.delete(key);
        else settings.set(key, value);
        return ok(null);
      }),

    'files.status': ({ sessionId }) =>
      withWorkFiles(sessionId, (workFiles) => ok(workFiles.status)),
    'files.dropped': ({ sessionId, token }) =>
      withWorkFiles(sessionId, (workFiles) => {
        const files = dropped.get(token);
        dropped.delete(token);
        return files
          ? ok({ selection: workFiles.select(files) })
          : refuse('not-found', { key: 'error.not-found.selection' });
      }),
    'files.pick': ({ sessionId }) =>
      withWorkFiles(sessionId, (workFiles) => {
        const files = chosen;
        chosen = undefined;
        return ok({ selection: files ? workFiles.select(files) : null });
      }),
    'files.add': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.add(params, moveToTrash(workFiles))),
    'files.cancel': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.cancel(params)),
    'files.register': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.register(params)),
    'files.create': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.create(params)),
    'files.createFolder': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.createFolder(params)),
    'files.rename': ({ sessionId, path, name }) =>
      withWorkFiles(sessionId, (workFiles) =>
        workFiles.move([{ from: path, to: path.replace(/[^/]*$/, () => name) }]),
      ),
    'files.move': ({ sessionId, paths, folder }) =>
      withWorkFiles(sessionId, (workFiles) =>
        workFiles.move(
          paths.map((from) => ({ from, to: `${folder}/${from.split('/').at(-1) ?? ''}` })),
        ),
      ),
    'files.previewDelete': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.previewDelete(params)),
    'files.delete': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.delete(params, moveToTrash(workFiles))),
    'files.resolve': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.resolve(params)),
    'files.open': ({ sessionId, ...wanted }) =>
      withWorkFiles(sessionId, (workFiles, { state }) => {
        const artifact = 'id' in wanted ? state.graph.object(wanted.id) : undefined;
        const url = artifact && propsOf(artifact)['url'];
        if (typeof url === 'string') {
          opened.push(url);
          return ok({ how: 'browser' as const });
        }
        const path = workFiles.pathOf(wanted);
        if (!path.ok) return path;
        const isProgram = /\.(exe|sh|app)$/i.test(path.result);
        (isProgram ? shown : opened).push(path.result);
        return ok({ how: isProgram ? ('shown' as const) : ('program' as const) });
      }),
    'files.reveal': ({ sessionId, ...wanted }) =>
      withWorkFiles(sessionId, (workFiles) => noting(shown, workFiles.pathOf(wanted))),
    'files.copyPath': ({ sessionId, ...wanted }) =>
      withWorkFiles(sessionId, (workFiles) => noting(copied, workFiles.pathOf(wanted))),
    'files.read': ({ sessionId, ...params }) =>
      withWorkFiles(sessionId, (workFiles) => workFiles.part(params)),

    // Nothing is moved here. A test that needs a refusal uses failNext.
    'app.projectsFolder': () => ok({ folder: '/home/somebody/projects' }),
    'app.moveProjects': () =>
      [...projects.values()].some(({ session }) => session)
        ? refuse('conflict', { key: 'error.move-projects.project-open' })
        : ok({ moved: true }),
    'app.cancelMove': () => ok(null),
    'app.useUsualFolder': () => ok(null),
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
      for (const action of afterAnswer.splice(0)) action();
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
    filesOf(projectId) {
      const project = projects.get(projectId);
      if (!project?.workFiles) throw new Error(`There are no files for ${projectId}.`);
      return project.workFiles;
    },
    choose(files) {
      chosen = files;
    },
    drop(files) {
      const token = `dropped-${String(dropped.size + 1)}-${ids.next()}`;
      dropped.set(token, files);
      return token;
    },
    system: { trash, opened, shown, copied },
  };
}

/** Keeps what was asked for, if it is there at all. */
function noting(list: string[], path: Outcomes): Outcomes<null> {
  if (!path.ok) return path;
  list.push(path.result);
  return ok(null);
}
type Outcomes<T = string> = { readonly ok: true; readonly result: T } | Refusal;

type OpenSession = NonNullable<KeptProject['session']>;

function ok<Result>(result: Result): { readonly ok: true; readonly result: Result } {
  return { ok: true, result };
}

function refuse(code: CommandError['code'], message: CommandError['message']): Refusal {
  return { ok: false, error: { code, message } };
}

/** The form that "protocol" gives to a wrong input. */
function wrongInput(path: string, code: 'wrong-value' | 'missing' = 'wrong-value'): Refusal {
  const message = { key: `error.invalid-input.${code}`, params: { field: path } };
  return {
    ok: false,
    error: { code: 'invalid-input', message, issues: [{ path, code, message }] },
  };
}

/** The store keeps files with these names itself, or the system cannot have them. */
function isOwnName(key: string): boolean {
  return /^(lock|state|files-index|device|con|prn|aux|nul|com\d|lpt\d)$/i.test(key);
}

function refuseName(): Refusal {
  return refuse('invalid-input', { key: 'error.store.invalid-name' });
}
