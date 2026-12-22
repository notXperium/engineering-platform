// What the window needs from the program around it. apps/desktop connects this
// to the main process; tests put something simple in its place.

import type { MenuState, SystemRole } from '../actions/index.ts';

export const themes = ['system', 'light', 'dark'] as const;
/** In percent (docs/design.md, section 2.3). */
export const interfaceSizes = [90, 100, 110, 125, 150] as const;

/** Holds for this computer, not for a project. */
export interface Appearance {
  readonly theme: (typeof themes)[number];
  readonly interfaceSize: (typeof interfaceSizes)[number];
}

export const defaultAppearance: Appearance = { theme: 'system', interfaceSize: 100 };

/** In characters. The program around the window takes no longer one. */
export const LONGEST_KEY = 32;

/** What only the program around the window can do. */
export type ShellTask =
  Extract<SystemRole, 'about' | 'quit' | 'cut' | 'copy' | 'paste' | 'selectAll'> | 'fullScreen';

/** What is about to go. */
export type EndTarget = 'application' | 'window';

export interface Shell {
  readonly setAppearance: (appearance: Appearance) => void;
  /** Tells how the entries of the menu stand, for the menu of the system. */
  readonly reportMenu: (state: MenuState) => void;
  readonly run: (task: ShellTask) => void;
  /**
   * Puts the key of an object, "EL-007", into the clipboard, which the window
   * cannot reach. Nothing longer than LONGEST_KEY gets there.
   */
  readonly copyKey: (key: string) => void;
  /** The appearance that holds now, and every later one. */
  readonly onAppearance: (listener: (appearance: Appearance) => void) => void;
  /** The user has picked this action in the menu of the system. */
  readonly onAction: (listener: (id: string) => void) => void;
  /** Missing where nothing ends, as in the test of a part. */
  readonly end?: {
    /**
     * The application is about to end, or on a Mac only its window is about to
     * close, and waits for the answer. After `false` it stays; the user has then
     * been told why.
     */
    readonly onAsked: (listener: (target: EndTarget) => void) => void;
    readonly answer: (target: EndTarget, isReady: boolean) => void;
  };
}
