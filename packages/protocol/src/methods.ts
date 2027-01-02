// All calls from the user interface to the service (02-befehle.md, section 8).
// This list is the only place that describes a call; the types follow from it.

import { projectViolations, z } from '@platform/core/model';
import { ABOUT_VALUE } from './check.ts';
import {
  added,
  fileOrArtifact,
  filePart,
  filePath,
  fileStatus,
  folderPath,
  linking,
  placement,
  problem,
  selection,
  selectionToken,
} from './files.ts';
import { change, commandIssues, finding, id, json, rev, snapshot } from './forms.ts';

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

const paths = z.array(filePath).min(1).readonly();
const ofFile = fileOrArtifact(sessionId);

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

  'files.status': { params: ofSession, result: fileStatus },
  /** What the user has dropped into the window. The bridge has given the token for it. */
  'files.dropped': {
    params: z.strictObject({ sessionId, token: z.string().min(1) }),
    result: z.strictObject({ selection }),
  },
  /** Opens the dialog of the system. null if the user cancels. */
  'files.pick': {
    params: z.strictObject({ sessionId, what: z.enum(['files', 'folder']) }),
    result: z.strictObject({ selection: selection.nullable() }),
  },
  /** Copies a selection into the project. One step for undo. */
  'files.add': {
    params: z.strictObject({
      sessionId,
      selection: selectionToken,
      placement,
      ...linking,
      /** What happens where another file lies. Without it nothing does, and `conflicts` names it. */
      sameName: z.enum(['replace', 'keep-both']).exactOptional(),
    }),
    result: added,
  },
  /** Forgets a selection, or stops copying it. */
  'files.cancel': {
    params: z.strictObject({ sessionId, selection: selectionToken }),
    result: nothing,
  },
  /** Adds files that lie in the project already. */
  'files.register': {
    params: z.strictObject({ sessionId, paths, ...linking }),
    result: z.strictObject({ added: z.array(id).readonly() }),
  },
  'files.create': {
    params: z.strictObject({ sessionId, folder: folderPath, name: z.string().min(1) }),
    result: z.strictObject({ id }),
  },
  'files.createFolder': {
    params: z.strictObject({ sessionId, path: filePath }),
    result: nothing,
  },
  'files.rename': {
    params: z.strictObject({ sessionId, path: filePath, name: z.string().min(1) }),
    result: nothing,
  },
  'files.move': {
    params: z.strictObject({ sessionId, paths, folder: folderPath }),
    result: nothing,
  },
  /** What "files.delete" would do: so many files and links, and these artifacts. */
  'files.previewDelete': {
    params: z.strictObject({ sessionId, paths }),
    result: z.strictObject({ files: count, artifacts: z.array(id).readonly(), links: count }),
  },
  /** Into the trash of the system. */
  'files.delete': {
    params: z.strictObject({ sessionId, paths }),
    result: z.strictObject({ links: count }),
  },
  /** The answer to the question which file an artifact has. */
  'files.resolve': {
    params: z.strictObject({
      sessionId,
      artifact: id,
      choice: z.union([z.literal('none'), z.strictObject({ path: filePath })]),
    }),
    result: nothing,
  },
  'files.open': {
    params: ofFile,
    /** "shown": a program is never started, only shown in the file manager. */
    result: z.strictObject({ how: z.enum(['program', 'browser', 'shown']) }),
  },
  'files.reveal': { params: ofFile, result: nothing },
  /** The path on this computer goes into the clipboard, never into the window. */
  'files.copyPath': { params: ofFile, result: nothing },
  /** A piece for the preview, of 512 KiB at most. */
  'files.read': {
    params: z.strictObject({
      sessionId,
      id,
      offset: count.exactOptional(),
      length: z.int().min(1).exactOptional(),
    }),
    result: filePart,
  },

  /** A path of this computer, only for the settings to show. It is in no log. */
  'app.projectsFolder': {
    params: nothing,
    /** With a problem the chosen folder is not there. */
    result: z.strictObject({ folder: z.string().min(1), problem: problem.exactOptional() }),
  },
  /** Where to, the user says in a dialog of the system. false if the user cancels there. */
  'app.moveProjects': {
    params: nothing,
    result: z.strictObject({
      moved: z.boolean(),
      /** The projects have moved, but the folders at the old place are still there, and why. */
      oldFoldersKept: problem.exactOptional(),
    }),
  },
  'app.cancelMove': { params: nothing, result: nothing },
  /** For when the chosen folder will never come back. Nothing is copied or removed. */
  'app.useUsualFolder': { params: nothing, result: nothing },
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
