// What the messages about the files of the user hold (02-befehle.md, section 8,
// "Aufrufe für Dateien"). A path in them is one of the project and starts with
// "files". So no message can carry a path of the computer, in either direction:
// the one exception is the folder of the projects, which has a call of its own.

import { z } from '@platform/core/model';
import { id, textRef } from './forms.ts';

/** A file or folder below "files". Its other rules are checked by the service. */
export const filePath = z.string().regex(/^files\/[^]/);
/** The same, or "files" itself. */
export const folderPath = z.string().regex(/^files(?:\/[^]|$)/);

const count = z.int().min(0);
/** In UTC and to the second. Only to be shown. */
const modified = z.iso.datetime({ precision: 0 });
const shown = { path: filePath, size: count, modified };

/** Which problem it is, and the text for it. */
export const problem = z.strictObject({ code: z.string().min(1), message: textRef });

export const fileStatus = z.strictObject({
  /** The first comparison is still under way: nothing is said about any file yet. */
  scanning: z.boolean(),
  /** Changes outside are noticed at once. */
  watching: z.boolean(),
  /** Every folder below "files", also an empty one. */
  folders: z.array(filePath).readonly(),
  /** Artifacts without a file, and without one that could be it. */
  missing: z.array(id).readonly(),
  unclear: z
    .array(
      z.strictObject({
        artifact: id,
        kind: z.enum(['missing', 'replaced', 'twin']),
        candidates: z
          .array(z.strictObject({ ...shown, inPlace: z.boolean().exactOptional() }))
          .max(5)
          .readonly(),
      }),
    )
    .readonly(),
  unregistered: z
    .array(z.strictObject({ ...shown, problem: z.enum(['name', 'twin']).exactOptional() }))
    .readonly(),
  /** The files could not be read the last time. Everything else is as it was before. */
  problem: problem.exactOptional(),
});

/** Names what the user has chosen, until it is added or dropped. Given out by the service. */
export const selectionToken = z.string().min(1);

/** From the chosen folder on, with "/": "Bracket/parts/arm.step". Never where it lies. */
const sourceName = z.string().min(1);

export const selection = z.strictObject({
  token: selectionToken,
  /** How many files would be added. */
  files: count,
  bytes: count,
  /** Left out: on the list of exceptions, symbolic links. */
  skipped: count,
  rejected: z
    .array(z.strictObject({ name: sourceName, reason: z.enum(['name', 'unreadable']) }))
    .readonly(),
  /** The name, if exactly one folder was chosen. */
  folder: z.string().min(1).exactOptional(),
  /** Where "by-type" would put them: names of folders directly in "files". */
  byType: z.array(z.strictObject({ folder: z.string().min(1), files: count })).readonly(),
});

/** To link what is added with an object at once. */
export const linking = {
  linkTo: id.exactOptional(),
  /** Default: what the ending of the file suggests. */
  role: z.enum(['original', 'export', 'document']).exactOptional(),
};

export const placement = z.union([
  /** Each file into the standard folder of its type. */
  z.literal('by-type'),
  /** A folder stays a folder. */
  z.literal('keep-folder'),
  z.strictObject({ folder: folderPath }),
]);

export const added = z.strictObject({
  /** The new artifacts. */
  added: z.array(id).readonly(),
  /** Artifacts whose file is the new one now. Also those that had none at this place. */
  replaced: z.array(id).readonly(),
  skipped: z
    .array(
      z.strictObject({
        name: sourceName,
        /** "already-there": the very same file lies at this place and belongs to the project. */
        reason: z.enum(['name', 'unreadable', 'already-there']),
      }),
    )
    .readonly(),
  /** Other files lie at these places. Nothing was done; the user has to say what then. */
  conflicts: z.array(filePath).readonly(),
});

/** What a call is about: an artifact, or something at a path. */
export const fileOrArtifact = (sessionId: z.ZodType<string>) =>
  z.union([z.strictObject({ sessionId, id }), z.strictObject({ sessionId, path: folderPath })]);

export const filePart = z.strictObject({
  /** In Base64. */
  data: z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/),
  /** Of the whole file, as it is now. */
  size: count,
  /** Another one as soon as the file has changed. */
  stamp: z.string().min(1),
  /** Nothing follows. */
  end: z.boolean(),
});

export type FileStatus = z.infer<typeof fileStatus>;
export type FileSelection = z.infer<typeof selection>;
