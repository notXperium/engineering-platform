// Names that the application gives to folders and files of its own in a working copy.
// Each stands only here in this package.

/** All files of the user stand below this folder of the working copy. */
export const FILES = 'files';
/** What the application keeps for itself. The same as in "store". */
export const MODEL_FOLDER = '.platform';
/** The part of it that stays on this computer. */
export const LOCAL_FOLDER = 'local';
/**
 * How the name of every file ends that is there only while something is done. No reading
 * shows one, and the next start removes those below "files".
 */
export const UNFINISHED_COPY = '.platform-part';
/** The name of the mark for an empty file that keeps a place (moving.ts). */
export const PLACE_MARK = `.place${UNFINISHED_COPY}`;
/** Lies in the working copy only while the watch begins (folder-watch.ts). */
export const WATCH_MARK = `.watch${UNFINISHED_COPY}`;
