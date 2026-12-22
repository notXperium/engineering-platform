// A line that was set aside stays in its file, and every reading decides anew
// whether it counts. A command can take away the reason for which it was set
// aside. So that nobody is shown anything else than what stands on the disk, a
// project with such lines is read back after every command (01-datenschema.md,
// section 3, "Beiseitegelegte Zeilen und spätere Befehle").

import type { Graph } from './graph.ts';
import type { ProjectFiles } from './project-files.ts';
import { readProject, type ReadResult } from './read-project.ts';

export type ReadBackResult =
  | {
      readonly ok: true;
      /** What the files say. */
      readonly graph: Graph;
      /** Lines have come back, or others were set aside. Otherwise only their numbers differ. */
      readonly isOther: boolean;
    }
  /** What was written cannot be read. That is a mistake in the program. */
  | Extract<ReadResult, { ok: false }>;

/**
 * `filesOf` gives the files as they are once a graph is saved. If nothing was
 * set aside, writing and reading gives the same, and nobody reads anything.
 */
export function readBack(graph: Graph, filesOf: (graph: Graph) => ProjectFiles): ReadBackResult {
  if (graph.notes.setAside.length === 0) return { ok: true, graph, isOther: false };
  const again = read(graph, filesOf);
  if (!again.ok || setAsideIn(again.graph) === setAsideIn(graph)) return again;
  // A line that has come back is written at another place, and the others move.
  const settled = read(again.graph, filesOf);
  return settled.ok ? { ...settled, isOther: true } : settled;
}

function read(graph: Graph, filesOf: (graph: Graph) => ProjectFiles): ReadBackResult {
  const result = readProject(filesOf(graph), graph.schema);
  if (!result.ok) return result;
  // The files hold the replacement by now. That it is one stays known until the project closes.
  const { rootReplaced } = graph.notes;
  const notes = { ...result.graph.notes, rootReplaced };
  return { ok: true, graph: result.graph.with({ notes }), isOther: false };
}

/**
 * The files hold the rows of the graph and the lines set aside, and nothing
 * else. So if the same lines are set aside again, the model is the same, too.
 */
function setAsideIn({ notes }: Graph): string {
  return JSON.stringify(
    notes.setAside.map(({ file, text }) => JSON.stringify([file, text])).sort(),
  );
}
