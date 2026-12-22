// A line that was set aside stays in its file, and every reading decides anew
// whether it counts. A command can take away the reason for which it was set
// aside. So that nobody is shown anything else than what stands on the disk, a
// project with such lines is read back after every command (01-datenschema.md,
// section 3, "Beiseitegelegte Zeilen und spätere Befehle").

import { readProject, writeProject, type Graph } from '@platform/core/model';

export interface ReadBack {
  /** What the files that this graph gives will say. */
  readonly graph: Graph;
  /** Lines have come back, or others were set aside. Otherwise only their numbers differ. */
  readonly isOther: boolean;
}

/** undefined if nothing was set aside: then writing and reading gives the same. */
export function readBack(graph: Graph): ReadBack | undefined {
  const { setAside, unknownFiles, rootReplaced } = graph.notes;
  if (setAside.length === 0) return undefined;
  const files = writeProject(graph);
  const read = readProject(files, graph.schema);
  if (!read.ok) throw new Error(`The project could not be read back: ${read.problem.code}`);
  // These two come from the files as they were found, not from what is written now.
  const notes = { ...read.graph.notes, unknownFiles, rootReplaced };
  const again = read.graph.with({ notes });
  return { graph: again, isOther: !isSame(graph, again, files) };
}

function isSame(before: Graph, after: Graph, files: Readonly<Record<string, string>>): boolean {
  if (linesSetAside(before) !== linesSetAside(after)) return false;
  const filesAfter = writeProject(after);
  const names = Object.keys(files);
  return (
    names.length === Object.keys(filesAfter).length &&
    names.every((name) => files[name] === filesAfter[name])
  );
}

function linesSetAside({ notes }: Graph): string {
  return JSON.stringify(
    notes.setAside.map(({ file, text }) => JSON.stringify([file, text])).sort(),
  );
}
