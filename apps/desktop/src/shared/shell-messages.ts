// The narrow channel between the window and the main process for the shell
// (04-code-aufbau.md, section 4): menu, appearance, window. A fixed list, and
// both ends check what arrives. No path and no secret passes through here, and of
// the model nothing but the key of an object for the clipboard.

import { parseKey, z } from '@platform/core/model';

export const appearance = z.strictObject({
  theme: z.enum(['system', 'light', 'dark']),
  /** In percent */
  interfaceSize: z.union([
    z.literal(90),
    z.literal(100),
    z.literal(110),
    z.literal(125),
    z.literal(150),
  ]),
});

const actionId = z.string().regex(/^[a-z0-9-]+\.[a-z0-9-]+$/);

const menuItem = z.strictObject({
  enabled: z.boolean(),
  checked: z.boolean().exactOptional(),
  /** What "Undo" would take back: "Rename element" */
  detail: z.string().exactOptional(),
});

/** What is about to go: the whole application, or on a Mac only its window. */
const endTarget = z.enum(['application', 'window']);

/** Far more than any key has: nobody can lay a whole text into the clipboard with it. */
const LONGEST_KEY = 32;

const fromWindow = z.discriminatedUnion('kind', [
  /** The window listens now and wants to know the appearance. */
  z.strictObject({ kind: z.literal('ready') }),
  z.strictObject({ kind: z.literal('appearance'), appearance }),
  /** How the entries of the menu stand. */
  z.strictObject({ kind: z.literal('menu'), items: z.record(actionId, menuItem) }),
  /** Something that only the system can do. */
  z.strictObject({
    kind: z.literal('run'),
    task: z.enum(['about', 'quit', 'cut', 'copy', 'paste', 'selectAll', 'fullScreen']),
  }),
  /** "Copy key": exactly one key in its fixed form (01-datenschema.md, section 4). */
  z.strictObject({
    kind: z.literal('copy-key'),
    key: z
      .string()
      .max(LONGEST_KEY)
      .refine((key) => parseKey(key) !== undefined),
  }),
  /** The answer to "end": everything is handed over, or the user has been told why not. */
  z.strictObject({ kind: z.literal('end'), target: endTarget, isReady: z.boolean() }),
]);

const toWindow = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('appearance'), appearance }),
  /** The user has picked this action in the menu of the system. */
  z.strictObject({ kind: z.literal('action'), id: actionId }),
  /** The application or its window is about to go: is everything handed over? */
  z.strictObject({ kind: z.literal('end'), target: endTarget }),
]);

export type Appearance = z.infer<typeof appearance>;
export type FromWindow = z.infer<typeof fromWindow>;
export type ToWindow = z.infer<typeof toWindow>;
export type MenuItems = Extract<FromWindow, { kind: 'menu' }>['items'];
export type EndTarget = z.infer<typeof endTarget>;
export type ShellTask = Extract<FromWindow, { kind: 'run' }>['task'];

/** undefined if it is none of the messages above. */
export function readFromWindow(message: unknown): FromWindow | undefined {
  return fromWindow.safeParse(message).data;
}

export function readToWindow(message: unknown): ToWindow | undefined {
  return toWindow.safeParse(message).data;
}
