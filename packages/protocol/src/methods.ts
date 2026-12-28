// All calls from the user interface to the service (02-befehle.md, section 8).
// This list is the only place that describes a call; the types follow from it.

import { projectViolations, z } from '@platform/core/model';
import { ABOUT_VALUE } from './check.ts';
import { change, commandIssues, finding, id, json, rev, snapshot, textRef } from './forms.ts';

/** A call without input or without result carries null. */
const nothing = z.null();

/** Given out by the service, which alone knows what it means. */
const sessionId = z.string().min(1);
const ofSession = z.strictObject({ sessionId });

/** Not always a ULID: a project whose project.json is damaged goes by the name of its folder. */
const projectId = z.string().min(1);

/** In UTC and to the second, as in the data files: "2026-12-21T20:15:00Z". */
const time = z.iso.datetime({ precision: 0 });
const count = z.int().min(0);
const names = z.array(z.string()).readonly();

const appInfo = z.strictObject({
  appVersion: z.string(),
  formatVersion: z.int(),
  protocolVersion: z.int(),
  os: z.strictObject({
    /** Name as Node reports it: "darwin", "win32", "linux". */
    platform: z.string(),
    /** Version of the operating system. */
    version: z.string(),
    /** Processor architecture: "arm64", "x64". */
    arch: z.string(),
  }),
});

/** Which problem it is, as whoever reads the files names it, and the text for it. */
const problem = z.strictObject({ code: z.string().min(1), message: textRef });

const backupEntry = z.strictObject({
  id: z.string().min(1),
  time,
  reason: z.enum(['migration', 'daily', 'restore']),
  objectCount: count,
});

const projectEntry = z.strictObject({
  id: projectId,
  /** The title, or the name of the folder if project.json cannot be read. */
  name: z.string(),
  formatVersion: z.int().exactOptional(),
  /** Why the project cannot be opened: "newer-format", "unreadable-file". Missing if it can. */
  problem: problem.exactOptional(),
  /** Missing if the project was never opened on this computer. */
  lastOpened: time.exactOptional(),
  /** Without links. Missing if the project cannot be opened. */
  objectCount: count.exactOptional(),
  /** The service has it open right now. Missing if it has not. */
  isOpen: z.literal(true).exactOptional(),
  /** The newest one first. */
  backups: z.array(backupEntry).readonly(),
});

const searchHit = z.strictObject({
  id,
  type: z.string(),
  title: z.string(),
  /** Where the text was found. */
  matches: z
    .array(
      z.strictObject({
        /** "key", "title", "description", "props.label" */
        field: z.string().min(1),
        /** Place in the text of the field, in UTF-16 code units. */
        start: z.int().min(0),
        length: z.int().min(1),
      }),
    )
    .min(1)
    .readonly(),
});

/** What the input of a command has to be like, the core checks. */
const command = z.strictObject({ name: z.string().min(1), input: json });

/** A plain name, never a path: the setting becomes a file in the folder "local". */
const settingKey = z.string().regex(/^[a-z0-9-]{1,64}$/i);

/** At least one, each with an identifier of its own, and as the core wants them in a project. */
const phases = z
  .array(z.strictObject({ id: z.string().min(1), title: z.string().min(1) }))
  .min(1)
  .superRefine((given, context) => {
    const wrong = projectViolations({ formatVersion: 1, id: '', root: '', phases: given })
      .filter(({ path }) => path[0] === 'phases')
      .map(({ path }) => path.slice(1));
    const ids = given.map((phase) => phase.id);
    const repeated = ids.flatMap((id, index) => (ids.indexOf(id) < index ? [[index, 'id']] : []));
    for (const path of [...wrong, ...repeated]) {
      context.addIssue({ code: 'custom', path, params: ABOUT_VALUE });
    }
  })
  .readonly();

/**
 * Name of a file that stands in ".platform" or in "data" there, as in a finding:
 * "elements.jsonl", "project.json". Never a path.
 */
const fileName = z.string().regex(/^(?!\.{1,2}$)[^/\\:\u0000-\u001f\u007f-\u009f]+$/);

/** The rules for input and result of every call. Both ends use them. */
export const methods = {
  'app.info': { params: nothing, result: appInfo },
  /** Where the file goes, the user says in a dialog of the system; no path is in a message. */
  'app.saveDiagnostics': {
    params: z.strictObject({
      sessionId: sessionId.exactOptional(),
      includeProject: z.boolean().exactOptional(),
    }),
    /** false if the user has cancelled. */
    result: z.strictObject({ saved: z.boolean() }),
  },
  'projects.list': { params: nothing, result: z.array(projectEntry).readonly() },
  'projects.create': {
    params: z.strictObject({
      title: z.string().min(1),
      description: z.string().exactOptional(),
      /** As in the command "project.setModules". */
      modules: z
        .strictObject({ hidden: names.exactOptional(), enabled: names.exactOptional() })
        .exactOptional(),
      /** Title of the first view. The service makes up no texts. */
      viewTitle: z.string().min(1),
      /** In their order, with their names. */
      phases,
    }),
    result: z.strictObject({ projectId }),
  },
  'projects.restoreBackup': {
    params: z.strictObject({ projectId, backupId: z.string().min(1) }),
    result: nothing,
  },
  'projects.remove': {
    params: z.strictObject({ projectId, deleteFiles: z.boolean().exactOptional() }),
    result: nothing,
  },
  'projects.open': {
    params: z.strictObject({ projectId }),
    /** The project is open, also if its daily backup could not be made. */
    result: z.strictObject({ sessionId, snapshot, backupProblem: problem.exactOptional() }),
  },
  /** Shows the folder of the project, or this file in it, outside of the application. */
  'projects.reveal': {
    params: z.strictObject({ projectId, file: fileName.exactOptional() }),
    result: nothing,
  },
  /**
   * Refused with "conflict" if the last changes cannot be written; the project
   * then stays open. With `discardUnsaved` it closes, and they are lost.
   */
  'projects.close': {
    params: z.strictObject({ sessionId, discardUnsaved: z.boolean().exactOptional() }),
    result: nothing,
  },
  'session.snapshot': { params: ofSession, result: snapshot },
  'session.execute': {
    params: z.strictObject({ sessionId, command, baseRev: rev.exactOptional() }),
    /** null if the command has no result. */
    result: z.strictObject({ rev, result: json }),
  },
  'session.preview': {
    params: z.strictObject({ sessionId, commands: z.array(command).readonly() }),
    /** With issues, the commands would be refused, and there are no changes. */
    result: z.strictObject({ changes: z.array(change).readonly(), issues: commandIssues }),
  },
  'session.undo': { params: ofSession, result: z.strictObject({ rev }) },
  'session.redo': { params: ofSession, result: z.strictObject({ rev }) },
  /** Writes at once what is not on the disk yet. "session.saved" says that it is there. */
  'session.save': { params: ofSession, result: nothing },
  'session.search': {
    params: z.strictObject({
      sessionId,
      text: z.string(),
      types: names.exactOptional(),
      limit: z.int().min(1).exactOptional(),
    }),
    /** The best one first. */
    result: z.array(searchHit).readonly(),
  },
  'session.findings': { params: ofSession, result: z.array(finding).readonly() },
  /** null if there is no such setting yet. */
  'local.get': { params: z.strictObject({ sessionId, key: settingKey }), result: json },
  /** null removes the setting. */
  'local.set': {
    params: z.strictObject({ sessionId, key: settingKey, value: json }),
    result: nothing,
  },
} as const satisfies Readonly<Record<string, { params: z.ZodType; result: z.ZodType }>>;

export type Method = keyof typeof methods;

/** Input and result of every method. */
export type MethodMap = {
  readonly [M in Method]: {
    readonly params: z.infer<(typeof methods)[M]['params']>;
    readonly result: z.infer<(typeof methods)[M]['result']>;
  };
};

export type AppInfo = z.infer<typeof appInfo>;
export type OsInfo = AppInfo['os'];
export type BackupEntry = z.infer<typeof backupEntry>;
export type ProjectEntry = z.infer<typeof projectEntry>;
export type SearchHit = z.infer<typeof searchHit>;
export type Snapshot = z.infer<typeof snapshot>;

export function isMethod(name: string): name is Method {
  return Object.hasOwn(methods, name);
}
