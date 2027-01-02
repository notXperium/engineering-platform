// Places on this computer, for tests of packages that have no Node, such as "host".

import { homedir } from 'node:os';
import path from 'node:path';

export const placeNames = {
  join: (...names: readonly string[]): string => path.join(...names),
  /** From the top of the computer on: "/Ann/visible". */
  atTop: (...names: readonly string[]): string => path.resolve('/', ...names),
  nameOf: (place: string): string => path.basename(place),
  folderOf: (place: string): string => path.dirname(place),
  /** Where the user of this computer keeps his own. */
  home: (): string => homedir(),
};
