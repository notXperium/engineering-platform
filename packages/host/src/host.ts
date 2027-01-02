// The service: puts core, store and modules together and answers the calls of
// the protocol (02-befehle.md, section 8). It knows neither Electron nor the
// kind of channel.

import {
  createEngine,
  createModelState,
  type CommandCall,
  type Refusal,
} from '@platform/core/engine';
import {
  compareText,
  composeSchema,
  newProject,
  searchObjects,
  writeProject,
} from '@platform/core/model';
import type { StoreResult } from '@platform/core/ports';
import {
  asJson,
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
} from '@platform/protocol';
import { currentFormat } from '@platform/store';
import { appInfo, collectDiagnostics } from './diagnostics.ts';
import { FileCalls, type FilesMethod } from './file-calls.ts';
import { Journal } from './journal.ts';
import { moduleEngines, moduleModels } from './modules.ts';
import {
  hostTexts,
  publicError,
  publicProblem,
  refusalOf,
  refuse,
  wrongInput,
} from './problems.ts';
import { ProjectFiles } from './project-files.ts';
import { ProjectSession, type SendEvent } from './project-session.ts';
import { ProjectsPlace } from './projects-place.ts';
import { Queue } from './queue.ts';
import type { HostOptions } from './surroundings.ts';

/** The service. It knows neither Electron nor the kind of channel. */
export interface Host {
  /** Answers the requests that arrive on this channel, and sends it all events. */
  serve(channel: Channel): void;
  /** For when the window comes to the front: has somebody else changed files? */
  checkForChanges(): Promise<void>;
  /**
   * Writes and closes all projects, for the end of the application. false if
   * something could not be written: that project stays open, with everything.
   */
  closeProjects(): Promise<boolean>;
}

type Outcome<M extends Method> =
  { readonly ok: true; readonly result: MethodMap[M]['result'] } | Refusal;

type Handlers = {
  readonly [M in Method]: (params: MethodMap[M]['params']) => Outcome<M> | Promise<Outcome<M>>;
};

type OtherHandlers = Omit<Handlers, FilesMethod>;

type SessionMethod = {
  [M in Method]: MethodMap[M]['params'] extends { readonly sessionId: string } ? M : never;
}[Method];

const schemaOfModules = () => {
  const composed = composeSchema(moduleModels);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  return composed.schema;
};

export function createHost(options: HostOptions): Host {
  const { clock, ids, timer, shell } = options;
  const schema = schemaOfModules();
  const commands = moduleEngines.flatMap((module) => module.commands ?? []);
  const migrations = moduleEngines.flatMap((module) => module.migrations ?? []);
  const rules = moduleModels.flatMap((module) => module.rules ?? []);
  const engine = createEngine({ commands, modules: moduleModels, clock, ids });
  const store = options.openStore(currentFormat(schema, migrations));
  const journal = new Journal({
    log: options.log,
    clock,
    timer,
    commands: new Set(['batch', ...commands.map(({ name }) => name)]),
  });
  journal.started({ ...appInfo(options) });

  const channels = new Set<Channel>();
  /** Open projects by the id of their session. */
  const sessions = new Map<string, ProjectSession>();
  /** The files of the open projects, by the id of their session. */
  const fileCalls = new Map<string, FileCalls>();
  /** By the id of the project: when nobody uses its files any more. */
  const freeFolders = new Map<string, Promise<void>>();
  /** One for each project: what concerns it happens strictly one after the other. */
  const queues = new Map<string, Queue>();

  const send: SendEvent = (topic, payload) => {
    const event = { v: PROTOCOL_VERSION, kind: 'event', topic, payload } as Event;
    for (const channel of channels) {
      try {
        channel.send(event);
      } catch (cause) {
        // One window that is going away keeps nobody else from hearing of it.
        journal.crash(topic, cause);
      }
    }
  };

  const place = new ProjectsPlace({
    store,
    shell,
    timer,
    journal,
    send,
    hasOpenProjects: () => sessions.size > 0,
    untilFree: () => Promise.allSettled(freeFolders.values()),
  });
  /** While all projects are being moved nothing else may happen to them. */
  const refuseWhileMoving = (): Refusal | undefined =>
    place.isMoving ? refuse('conflict', { key: hostTexts.projectsMoving }) : undefined;

  /** What looks after the files of a project, from the moment when it is open. */
  const startFiles = (session: ProjectSession): void => {
    const { workFiles: port } = options;
    const { files: filesShell } = shell;
    if (!port || !filesShell) return;
    const isFree = freeFolders.get(session.projectId) ?? Promise.resolve();
    const files = new ProjectFiles({ port, session, journal, send, isFree });
    const newId = () => ids.next();
    const calls = new FileCalls({ files, shell, filesShell, timer, journal, newId, send });
    fileCalls.set(session.id, calls);
    files.start();
  };

  /** They have a queue of their own beside that of the session (02-befehle.md, section 8). */
  const fileHandler =
    <M extends FilesMethod>(method: M) =>
    async (params: MethodMap[M]['params']): Promise<Outcome<M>> => {
      const { sessionId } = params;
      if (!sessions.has(sessionId)) return unknownSession();
      const calls = fileCalls.get(sessionId);
      return calls
        ? calls.handlers[method](params)
        : refuse('internal', { key: hostTexts.filesUnavailable });
    };

  const queueOf = (projectId: string): Queue => {
    const queue = queues.get(projectId) ?? new Queue();
    queues.set(projectId, queue);
    return queue;
  };
  const sessionOf = (projectId: string): ProjectSession | undefined =>
    [...sessions.values()].find((session) => session.projectId === projectId);

  /** What the store refuses becomes an answer; what it knows besides goes into the log. */
  const refuseFor = (where: Method, result: StoreResult<unknown> & { ok: false }): Refusal => {
    journal.problem(where, result.problem);
    return refusalOf(result.problem);
  };

  const unknownSession = (): Refusal => refuse('not-found', { key: hostTexts.unknownSession });

  /** Runs in the queue of the project, when the calls before this one are done. */
  const inSession = async <M extends SessionMethod>(
    sessionId: string,
    use: (session: ProjectSession) => Outcome<M> | Promise<Outcome<M>>,
  ): Promise<Outcome<M>> => {
    const session = sessions.get(sessionId);
    return session ? use(session) : unknownSession();
  };

  /** Something that the system of this computer can fail at. */
  const attempt = async <M extends Method>(
    where: M,
    key: string,
    action: () => Promise<Outcome<M>>,
  ): Promise<Outcome<M>> => {
    try {
      return await action();
    } catch (cause) {
      journal.crash(where, cause);
      return refuse('internal', { key });
    }
  };

  const folderOf = async (projectId: string): Promise<StoreResult<{ folder: string }>> => {
    // The store does not name the folder of a project that is open; the session knows it.
    const session = sessionOf(projectId);
    return session ? { ok: true, value: { folder: session.folder } } : store.locate(projectId);
  };

  const otherHandlers: OtherHandlers = {
    'app.info': () => ok(appInfo(options)),
    'app.saveDiagnostics': async ({ sessionId, includeProject }) => {
      if (includeProject && sessionId === undefined) return wrongInput('sessionId', 'missing');
      const session = sessionId === undefined ? undefined : sessions.get(sessionId);
      if (sessionId !== undefined && !session) return unknownSession();
      const folder = includeProject ? session?.folder : undefined;
      return attempt('app.saveDiagnostics', hostTexts.diagnosticsFailed, async () =>
        ok({ saved: await shell.saveDiagnostics(() => collectDiagnostics(options, folder)) }),
      );
    },

    'projects.list': async () => {
      // The list counts what is on the disk. So the open projects go there first.
      await forEachSession(async (session) => {
        if (session.isSaved) return true;
        const isSaved = !(await session.save());
        // Writing can load the project anew, and no call about it follows after which this is done.
        session.reviewFindings();
        return isSaved;
      });
      // The store goes by the names of the folders, which nobody sees.
      const entries = [...(await store.list())].sort((a, b) => compareText(a.id, b.id));
      return ok(
        entries.map((entry) => {
          const { problem, id, name, formatVersion, lastOpened, objectCount, backups } = entry;
          if (problem) journal.problem('projects.list', problem);
          return {
            id,
            name,
            ...(formatVersion !== undefined && { formatVersion }),
            ...(problem && { problem: publicProblem(problem) }),
            ...(lastOpened !== undefined && { lastOpened }),
            ...(objectCount !== undefined && { objectCount }),
            ...(sessionOf(id) && { isOpen: true as const }),
            backups: backups.map((backup) => ({
              id: backup.id,
              time: backup.time,
              reason: backup.reason,
              objectCount: backup.objectCount,
            })),
          };
        }),
      );
    },
    'projects.create': async (init) => {
      const moving = refuseWhileMoving();
      if (moving) return moving;
      const { modules, ...content } = init;
      const newIds = { root: ids.next(), project: ids.next(), view: ids.next() };
      const made = newProject({ ...content, ids: newIds }, schema);
      if (!made.ok) return wrongInput(made.field);
      let state = createModelState(made.graph);
      if (modules) {
        // The command knows which modules there are and which of them can be hidden.
        const done = engine.execute(state, { name: 'project.setModules', input: modules });
        if (!done.ok) return done;
        ({ state } = done);
      }
      const created = await store.create({ files: writeProject(state.graph) });
      if (!created.ok) return refuseFor('projects.create', created);
      await store.close(created.value);
      return ok({ projectId: created.value.projectId });
    },
    'projects.restoreBackup': async ({ projectId, backupId }) => {
      const moving = refuseWhileMoving();
      if (moving) return moving;
      const restored = await store.restoreBackup(projectId, backupId);
      return restored.ok ? ok(null) : refuseFor('projects.restoreBackup', restored);
    },
    'projects.remove': async ({ projectId, deleteFiles }) => {
      const moving = refuseWhileMoving();
      if (moving) return moving;
      if (!deleteFiles) {
        const taken = await store.setListed(projectId, false);
        return taken.ok ? ok(null) : refuseFor('projects.remove', taken);
      }
      const located = await store.locate(projectId);
      if (!located.ok) return refuseFor('projects.remove', located);
      const { folder } = located.value;
      return attempt('projects.remove', hostTexts.trashFailed, async () => {
        // A watch that has not ended yet would hold the folder on Windows.
        await freeFolders.get(projectId);
        await shell.moveToTrash(folder);
        return ok(null);
      });
    },
    // There is one session for each open project, however many windows show it.
    'projects.open': async ({ projectId }) => {
      const open = sessionOf(projectId);
      if (open) return ok({ sessionId: open.id, snapshot: open.snapshot() });
      const moving = refuseWhileMoving();
      if (moving) return moving;
      // Only a closed project can be located, and its folder never gets another name.
      const located = await store.locate(projectId);
      if (!located.ok) return refuseFor('projects.open', located);
      const opened = await store.open(projectId);
      if (!opened.ok) return refuseFor('projects.open', opened);
      const { backupProblem } = opened.value;
      if (backupProblem) journal.problem('projects.open', backupProblem);
      const tools = { store, engine, rules, timer, journal, send };
      const { folder } = located.value;
      const queue = queueOf(projectId);
      const session = new ProjectSession(ids.next(), opened.value, folder, queue, tools);
      sessions.set(session.id, session);
      startFiles(session);
      return ok({
        sessionId: session.id,
        snapshot: session.snapshot(),
        ...(backupProblem && { backupProblem: publicProblem(backupProblem) }),
      });
    },
    'projects.reveal': async ({ projectId, file }) => {
      const moving = refuseWhileMoving();
      if (moving) return moving;
      const located = await folderOf(projectId);
      if (!located.ok) return refuseFor('projects.reveal', located);
      const { folder } = located.value;
      return attempt('projects.reveal', hostTexts.revealFailed, async () => {
        if (file === undefined) {
          await shell.reveal(folder);
          return ok(null);
        }
        // Only a name that is really there. It is added to the folder, never read as an address.
        const names = (await shell.modelFiles(folder)).map(({ name }) => name);
        const found = [file, `data/${file}`].find((name) => names.includes(name));
        if (found === undefined) return refuse('not-found', { key: hostTexts.unknownFile });
        await shell.reveal(folder, `.platform/${found}`);
        return ok(null);
      });
    },
    'projects.close': ({ sessionId, discardUnsaved }) =>
      inSession<'projects.close'>(sessionId, async (session) => {
        const problem = session.isSaved ? undefined : await session.save();
        if (problem && !discardUnsaved) {
          const { code, message } = publicError(problem);
          return {
            ok: false,
            error: {
              code: 'conflict',
              message: { key: hostTexts.unsavedChanges },
              issues: [{ path: '', code, message }],
            },
          };
        }
        await close(session);
        return ok(null);
      }),

    'session.snapshot': ({ sessionId }) =>
      inSession<'session.snapshot'>(sessionId, (session) => ok(session.snapshot())),
    'session.execute': ({ sessionId, command, baseRev }) =>
      inSession<'session.execute'>(sessionId, (session) => {
        if (baseRev !== undefined && baseRev !== session.rev) {
          return refuse('conflict', { key: hostTexts.outdated });
        }
        const done = session.execute(command);
        return done.ok ? ok({ rev: session.rev, result: asJson(done.result) }) : done;
      }),
    'session.preview': ({ sessionId, commands: calls }) =>
      inSession<'session.preview'>(sessionId, (session) => {
        const done = session.preview(calls);
        if (done.ok) return ok({ changes: done.changeSet?.changes ?? [], issues: [] });
        const { issues } = done.error;
        return issues ? ok({ changes: [], issues }) : done;
      }),
    'session.undo': ({ sessionId }) =>
      inSession<'session.undo'>(sessionId, (session) => {
        const done = session.undo();
        return done.ok ? ok({ rev: session.rev }) : done;
      }),
    'session.redo': ({ sessionId }) =>
      inSession<'session.redo'>(sessionId, (session) => {
        const done = session.redo();
        return done.ok ? ok({ rev: session.rev }) : done;
      }),
    'session.save': ({ sessionId }) =>
      inSession<'session.save'>(sessionId, async (session) => {
        const wasSaved = session.isSaved;
        const problem = await session.save();
        if (problem) return refusalOf(problem);
        if (wasSaved) session.confirmSaved();
        return ok(null);
      }),
    'session.search': ({ sessionId, text, types, limit }) =>
      inSession<'session.search'>(sessionId, ({ graph }) =>
        ok(searchObjects(graph, text, { ...(types && { types }), ...(limit && { limit }) })),
      ),
    'session.findings': ({ sessionId }) =>
      inSession<'session.findings'>(sessionId, (session) => ok(session.findings())),

    'local.get': ({ sessionId, key }) =>
      inSession<'local.get'>(sessionId, async (session) => {
        const read = await session.readLocal(key);
        return read.ok ? ok(settingIn(read.value)) : refuseFor('local.get', read);
      }),
    'local.set': ({ sessionId, key, value }) =>
      inSession<'local.set'>(sessionId, async (session) => {
        const written = await session.writeLocal(key, `${JSON.stringify(value)}\n`);
        return written.ok ? ok(null) : refuseFor('local.set', written);
      }),

    'app.projectsFolder': () => place.show(),
    'app.moveProjects': () => place.move(),
    'app.cancelMove': () => place.cancel(),
    'app.useUsualFolder': () => place.useUsual(),
  };
  const handlers: Handlers = {
    ...otherHandlers,
    'files.status': fileHandler('files.status'),
    'files.dropped': fileHandler('files.dropped'),
    'files.pick': fileHandler('files.pick'),
    'files.add': fileHandler('files.add'),
    'files.cancel': fileHandler('files.cancel'),
    'files.register': fileHandler('files.register'),
    'files.create': fileHandler('files.create'),
    'files.createFolder': fileHandler('files.createFolder'),
    'files.rename': fileHandler('files.rename'),
    'files.move': fileHandler('files.move'),
    'files.previewDelete': fileHandler('files.previewDelete'),
    'files.delete': fileHandler('files.delete'),
    'files.resolve': fileHandler('files.resolve'),
    'files.open': fileHandler('files.open'),
    'files.reveal': fileHandler('files.reveal'),
    'files.copyPath': fileHandler('files.copyPath'),
    'files.read': fileHandler('files.read'),
  };

  /** One after the other within a project, all projects at once. true if it is for all of them. */
  const forEachSession = async (
    action: (session: ProjectSession) => Promise<boolean>,
  ): Promise<boolean> => {
    const results = [...sessions.values()].map((session) =>
      session.queue.run(() => session.isClosed || action(session)),
    );
    return !(await Promise.all(results)).includes(false);
  };

  const close = async (session: ProjectSession): Promise<void> => {
    const closed = await fileCalls.get(session.id)?.close();
    fileCalls.delete(session.id);
    if (closed) {
      const { isFree } = closed;
      freeFolders.set(session.projectId, isFree);
      isFree
        .catch((cause: unknown) => {
          journal.crash('files', cause);
        })
        .finally(() => {
          if (freeFolders.get(session.projectId) === isFree) freeFolders.delete(session.projectId);
        })
        .catch(() => undefined);
    }
    await session.close();
    sessions.delete(session.id);
  };

  const answer = async <M extends Method>({
    id,
    method,
    params,
  }: Request<M>): Promise<Response> => {
    // The preview of a file asks for it piece by piece.
    const onlyFailures = method === 'files.read';
    const note = journal.call(method, commandsIn(method, params), { onlyFailures });
    try {
      const outcome = await handlers[method](params);
      note(outcome.ok ? 'ok' : outcome.error.code);
      if (outcome.ok) return success(id, outcome.result);
      if (outcome.cause !== undefined) journal.crash(method, outcome.cause);
      // Without the cause: it stays here.
      return failure(id, outcome.error);
    } catch (cause) {
      note('crash');
      journal.crash(method, cause);
      return failure(id, { code: 'internal', message: { key: hostTexts.internal } });
    }
  };

  /** What the call is about, if it is about a single project. */
  const projectOf = ({ method, params }: Request) => {
    // The user takes as long as he likes to say where the diagnostics file goes.
    if (method === 'app.saveDiagnostics' || !params) return undefined;
    // What concerns files has a queue of its own, so nobody waits for a large copy.
    if (method.startsWith('files.')) return undefined;
    if ('sessionId' in params) {
      const session = sessions.get(params.sessionId ?? '');
      return session && { queue: session.queue, session: () => session };
    }
    if (!('projectId' in params)) return undefined;
    const { projectId } = params;
    return { queue: queueOf(projectId), session: () => sessionOf(projectId) };
  };

  const work = async (channel: Channel, request: Request): Promise<void> => {
    const project = projectOf(request);
    const run = async () => {
      const response = await answer(request);
      try {
        channel.send(response);
      } catch (cause) {
        journal.crash(request.method, cause);
        channel.send(
          failure(request.id, { code: 'internal', message: { key: hostTexts.internal } }),
        );
      }
    };
    if (!project) {
      await run();
      return;
    }
    await project.queue.run(run);
    // Not before the answer, see ProjectSession.reviewFindings.
    await project.queue.run(() => {
      project.session()?.reviewFindings();
    });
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
          work(channel, checked.request).catch((cause: unknown) => {
            journal.crash('answer', cause);
          });
          // Without an id nobody waits for an answer.
        } else if (checked.id !== undefined) channel.send(failure(checked.id, checked.error));
      });
    },
    async checkForChanges() {
      await forEachSession(async (session) => {
        await session.checkForChanges();
        session.reviewFindings();
        return true;
      });
      for (const { files } of fileCalls.values()) files.lookAgain();
    },
    async closeProjects() {
      const save = async (session: ProjectSession) => session.isSaved || !(await session.save());
      // None is closed before all of them are saved: the application goes on with all or with none.
      if (!(await forEachSession(save))) return false;
      return forEachSession(async (session) => {
        if (!(await save(session))) return false;
        await close(session);
        return true;
      });
    },
  };
}

function ok<Result>(result: Result): { readonly ok: true; readonly result: Result } {
  return { ok: true, result };
}

/** For the log. */
function commandsIn(method: Method, params: MethodMap[Method]['params']): readonly string[] {
  if (!params) return [];
  if ('commands' in params) return params.commands.map(({ name }) => name);
  if (method !== 'session.execute' || !('command' in params)) return [];
  const { command } = params;
  return [command.name, ...commandsInBatch(command)];
}

function commandsInBatch({ name, input }: CommandCall): readonly string[] {
  if (name !== 'batch' || typeof input !== 'object' || input === null) return [];
  const calls: unknown = 'commands' in input ? input.commands : undefined;
  if (!Array.isArray(calls)) return [];
  return calls.map((call: unknown) =>
    typeof call === 'object' && call !== null && 'name' in call ? String(call.name) : 'unknown',
  );
}

/** Nobody keeps the file from being changed. What cannot be read is as if it were not there. */
function settingIn(text: string | undefined): MethodMap['local.get']['result'] {
  if (text === undefined) return null;
  try {
    return JSON.parse(text) as MethodMap['local.get']['result'];
  } catch {
    return null;
  }
}
