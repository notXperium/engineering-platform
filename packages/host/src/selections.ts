// What the user has chosen or dropped, until it is added or forgotten. Where the
// files lie only the port knows; the window gets a name for the selection and
// what it needs to ask the user about it.

import type { SelectedFile, Selection } from '@platform/core/ports';
import {
  nameOfPath,
  pathFault,
  standardFolder,
  type StandardFolder,
} from '@platform/module-resources/model';
import type { FileSelection } from '@platform/protocol';
import type { Timer } from './surroundings.ts';

/** So long a selection waits for the user to say what happens with it. */
export const SELECTION_LASTS_MS = 10 * 60_000;

/** How long it lasts counts only while nobody uses it. */
export class HeldSelection {
  readonly token: string;
  readonly chosen: Selection;
  isCancelled = false;
  isInUse = false;
  callOff: () => void = () => undefined;

  constructor(token: string, chosen: Selection) {
    this.token = token;
    this.chosen = chosen;
  }
}

export class Selections {
  readonly #timer: Timer;
  readonly #held = new Map<string, HeldSelection>();

  constructor(timer: Timer) {
    this.#timer = timer;
  }

  keep(token: string, chosen: Selection): FileSelection {
    const held = new HeldSelection(token, chosen);
    this.#held.set(token, held);
    this.#waitForUser(held);
    return describeSelection(token, chosen);
  }

  #waitForUser(held: HeldSelection): void {
    held.callOff = this.#timer.after(SELECTION_LASTS_MS, () => {
      this.#held.delete(held.token);
    });
  }

  /** undefined if it is not known, forgotten, or being added already. */
  take(token: string): HeldSelection | undefined {
    const held = this.#held.get(token);
    if (!held || held.isInUse) return undefined;
    held.callOff();
    held.isInUse = true;
    return held;
  }

  /** It was not added: the user can say something else. */
  giveBack(held: HeldSelection): void {
    held.isInUse = false;
    if (held.isCancelled) this.#held.delete(held.token);
    else this.#waitForUser(held);
  }

  /** Also stops what is being done with it. */
  forget(token: string): void {
    const held = this.#held.get(token);
    if (!held) return;
    held.callOff();
    held.isCancelled = true;
    this.#held.delete(token);
  }

  forgetAll(): void {
    for (const token of [...this.#held.keys()]) this.forget(token);
  }
}

/** With the folders above it below "files": whether the format takes all of these names. */
const hasPossibleName = ({ name }: SelectedFile): boolean => !pathFault(`files/${name}`);

/** What can be added, and what cannot because of its name. */
export function sortByName({ files }: Selection): {
  readonly possible: readonly SelectedFile[];
  readonly wrong: readonly SelectedFile[];
} {
  return {
    possible: files.filter(hasPossibleName),
    wrong: files.filter((file) => !hasPossibleName(file)),
  };
}

const folders: readonly StandardFolder[] = ['electronics', 'mechanical', 'documentation', 'assets'];

function describeSelection(token: string, chosen: Selection): FileSelection {
  const { possible, wrong } = sortByName(chosen);
  const { skipped, notReadable, folder } = chosen;
  const count = (wanted: StandardFolder) =>
    possible.filter(({ name }) => standardFolder(nameOfPath(name)) === wanted).length;
  return {
    token,
    files: possible.length,
    bytes: possible.reduce((sum, { size }) => sum + size, 0),
    skipped,
    rejected: [
      ...wrong.map(({ name }) => ({ name, reason: 'name' as const })),
      ...notReadable.map((name) => ({ name, reason: 'unreadable' as const })),
    ],
    ...(folder !== undefined && { folder }),
    byType: folders
      .map((name) => ({ folder: name, files: count(name) }))
      .filter(({ files }) => files > 0),
  };
}
