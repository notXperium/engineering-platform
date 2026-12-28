// Which files a change concerns, and what they say afterwards. All others stay
// as they are, also if they are not in the strict notation (01-datenschema.md,
// section 3).

import type { GraphReader } from './graph.ts';
import { dataFileName, dataFilePath, PROJECT_FILE, type ProjectFiles } from './project-files.ts';
import { ROOT_TYPE } from './record.ts';
import { LINKS_FILE, schemaIndex } from './schema.ts';
import { writeDataFile, writeProjectFile } from './write-project.ts';

/** A changed record, as far as it matters here: which kind it is, and of an object its type. */
export type ChangedRecord =
  | { readonly kind: 'link' | 'project' }
  | {
      readonly kind: 'object';
      readonly before: { readonly type: string } | null;
      readonly after: { readonly type: string } | null;
    };

/** undefined: the file has no lines any more. */
export type FilesToWrite = Readonly<Record<string, string | undefined>>;

/** The files in which these changes were made, as the graph gives them now. */
export function filesToWrite(graph: GraphReader, changes: readonly ChangedRecord[]): FilesToWrite {
  if (changes.length === 0) return {};
  const { types } = schemaIndex(graph.schema);
  const fileOf = (type: string | undefined): string[] => {
    const file = type === undefined ? undefined : types.get(type)?.file;
    return file === undefined ? [] : [dataFilePath(file)];
  };
  const names = changes.flatMap((change) => {
    if (change.kind === 'object') {
      return [change.before, change.after].flatMap((object) => fileOf(object?.type));
    }
    return [change.kind === 'project' ? PROJECT_FILE : dataFilePath(LINKS_FILE)];
  });
  // The replacement of the root element is written with whatever comes first.
  if (graph.notes.rootReplaced) names.push(PROJECT_FILE, ...fileOf(ROOT_TYPE));
  return Object.fromEntries(
    [...new Set(names)].map((name) => {
      const dataFile = dataFileName(name);
      const text =
        dataFile === undefined ? writeProjectFile(graph) : writeDataFile(graph, dataFile);
      return [name, text];
    }),
  );
}

export function withFiles(files: ProjectFiles, written: FilesToWrite): ProjectFiles {
  return Object.fromEntries(
    Object.entries({ ...files, ...written }).flatMap(([name, text]) =>
      text === undefined ? [] : [[name, text] as const],
    ),
  );
}
