// What programs and people do with the files on the disk that is only thought of.

import type { Hands } from './files-contract.ts';
import type { ImaginaryDisk } from './imaginary-disk.ts';

/** What happens at once on the thought disk, as if it took its time. */
const atOnce = <T>(work: () => T): Promise<T> => Promise.resolve().then(work);

/** `takes` is how long each step takes on this computer. */
export function handsInMemory(
  disk: ImaginaryDisk,
  folder: string,
  takes: () => number = () => 0,
): Hands {
  const locate = (path: string) => (path === '' ? folder : `${folder}/${path}`);
  const change = (work: () => void) =>
    atOnce(() => {
      work();
      disk.wait(takes());
    });
  return {
    write: (path, content) => change(() => disk.write(locate(path), content)),
    saveSafely: (path, content) => change(() => disk.saveSafely(locate(path), content)),
    rename: (from, to) => change(() => disk.rename(locate(from), locate(to))),
    setModified: (path, time) => change(() => disk.setModified(locate(path), Date.parse(time))),
    remove: (path) => change(() => disk.remove(locate(path))),
    makeFolder: (path) => change(() => disk.makeFolder(locate(path))),
    makeLink: (path) =>
      atOnce(() => {
        disk.makeLink(locate(path));
        return true;
      }),
    read: (path) => atOnce(() => disk.text(locate(path))),
    list: () =>
      atOnce(() =>
        disk
          .filesBelow(folder)
          .filter((path) => !path.startsWith(`${folder}/.platform/`))
          .map((path) => path.slice(folder.length + 1)),
      ),
    locate,
  };
}

/** Two seconds. Whoever is told something has the time to do something, as on a real computer. */
export async function letPass(disk: ImaginaryDisk): Promise<void> {
  for (let count = 0; count < 20; count++) {
    disk.wait(100);
    await new Promise((resolve) => setImmediate(resolve));
  }
}
