// The only file that uses the library which watches folders. It says that something
// has changed and where; what has changed, the next reading finds out.

export interface FolderChange {
  /** The path of the computer, as the disk writes it. */
  readonly place: string;
  /** false if something is there now that was made, renamed or written. */
  readonly isGone: boolean;
}

/**
 * Watches a folder with everything in it, but for the folders directly in it that are
 * to be ignored. Fails if that is not possible there. After a call with undefined
 * changes may have been missed, and perhaps nothing is told any more. Gives the
 * function that ends it.
 */
export type WatchFolder = (
  folder: string,
  ignored: readonly string[],
  listener: (changes: readonly FolderChange[] | undefined) => void,
) => Promise<() => Promise<void>>;

/** Without this the library looks for another program, "watchman", and starts it. */
const backends = { darwin: 'fs-events', linux: 'inotify', win32: 'windows' } as const;
type Supported = keyof typeof backends;
const isSupported = (system: string): system is Supported => Object.hasOwn(backends, system);

export const watchFolder: WatchFolder = async (folder, ignored, listener) => {
  const { platform } = process;
  if (!isSupported(platform)) throw new Error(`Nothing watches folders on ${platform}`);
  // Loaded only here: where its binary is missing the application works without it.
  const { subscribe } = await import('@parcel/watcher');
  const subscription = await subscribe(
    folder,
    (error, events) => {
      listener(
        error
          ? undefined
          : events.map(({ path: place, type }) => ({ place, isGone: type === 'delete' })),
      );
    },
    { backend: backends[platform], ignore: [...ignored] },
  );
  return () => subscription.unsubscribe();
};
