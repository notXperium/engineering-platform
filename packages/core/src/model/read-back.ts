// A line that was set aside stays in its file, and every reading decides anew
// whether it counts. A command can take away the reason for which it was set
// aside. So that nobody is shown anything else than what stands on the disk, a
// project with such lines is read back after every command (01-datenschema.md,
// section 3, "Beiseitegelegte Zeilen und spätere Befehle").

import type { Graph } from './graph.ts';
import type { ProjectFiles } from './project-files.ts';
import { readProject } from './read-project.ts';

export interface ReadBack {
  /** What the files say. */
  readonly graph: Graph;
  /** Lines have come back, or others were set aside. Otherwise only their numbers differ. */
  readonly isOther: boolean;
}

/**
 * `filesOf` gives the files as they are once a graph is saved. undefined if
 * nothing was set aside: then writing and reading gives the same.
 */
export function readBack(
  graph: Graph,
  filesOf: (graph: Graph) => ProjectFiles,
): ReadBack | undefined {
  if (graph.notes.setAside.length === 0) return undefined;
  const again = read(graph, filesOf);
  const isOther = setAsideIn(again) !== setAsideIn(graph);
  // A line that has come back is written at another place, and the others move.
  return { graph: isOther ? read(again, filesOf) : again, isOther };
}

function read(graph: Graph, filesOf: (graph: Graph) => ProjectFiles): Graph {
  const result = readProject(filesOf(graph), graph.schema);
  if (!result.ok) throw new Error(`The project could not be read back: ${result.problem.code}`);
  // The files hold the replacement by now. That it is one stays known until the project closes.
  const { rootReplaced } = graph.notes;
  return result.graph.with({ notes: { ...result.graph.notes, rootReplaced } });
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
