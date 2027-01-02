// All events from the service to the user interface (02-befehle.md, section 8).
// This list is the only place that describes an event; the types follow from it.

import { z } from '@platform/core/model';
import { fileStatus, selectionToken } from './files.ts';
import { commandError, newState, origin, rev, snapshot, step, textRef } from './forms.ts';

const sessionId = z.string().min(1);
const count = z.int().min(0);

/** The rule for the content of every event. */
export const topics = {
  'session.changed': z.strictObject({
    sessionId,
    rev,
    origin,
    label: textRef,
    changes: z.array(newState).readonly(),
    undo: step,
    redo: step,
  }),
  /** Everything up to this revision is on the disk. */
  'session.saved': z.strictObject({ sessionId, rev }),
  'session.saveFailed': z.strictObject({ sessionId, error: commandError }),
  'session.findingsChanged': z.strictObject({ sessionId }),
  /** The model is another one now; its revision is one higher. Nothing can be undone. */
  'session.reloaded': z.strictObject({
    sessionId,
    /**
     * "outside": somebody else has changed the files. "damaged-lines": a command
     * has made a line count again that was set aside (01-datenschema.md, section 3).
     */
    reason: z.enum(['outside', 'damaged-lines']),
    snapshot,
    /** Steps that were not saved yet and do not fit the files any more. */
    skipped: z
      .array(z.strictObject({ label: textRef }))
      .readonly()
      .exactOptional(),
  }),
  /** All there is to say about the files, as soon as something of it is different. */
  'files.changed': z.strictObject({ sessionId, status: fileStatus }),
  /** How much of a selection is copied. At most ten times a second. */
  'files.progress': z.strictObject({
    sessionId,
    selection: selectionToken,
    files: count,
    bytes: count,
  }),
  /** How much of all projects is copied to their new place. At most ten times a second. */
  'app.moveProgress': z.strictObject({
    files: count,
    bytes: count,
    totalFiles: count,
    totalBytes: count,
  }),
} as const satisfies Readonly<Record<string, z.ZodType>>;

export type Topic = keyof typeof topics;

/** The content of every event. */
export type TopicMap = { readonly [T in Topic]: z.infer<(typeof topics)[T]> };

export function isTopic(name: string): name is Topic {
  return Object.hasOwn(topics, name);
}
