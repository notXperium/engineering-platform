// Writes the files of a project. The same model always gives the same bytes
// (01-datenschema.md, section 3).

import type { GraphReader } from './graph.ts';
import { compactJson, prettyJson } from './notation.ts';
import {
  BYTE_ORDER_MARK,
  dataFilePath,
  PROJECT_FILE,
  SCHEMA_FILE,
  type ProjectFiles,
} from './project-files.ts';
import { linkFields, objectFields, projectFields } from './record.ts';
import { dataFileNames, LINKS_FILE, schemaIndex } from './schema.ts';

/** All files of the project. A data file without lines does not exist. */
export function writeProject(graph: GraphReader): ProjectFiles {
  const data = dataFileNames(graph.schema).flatMap((name) => {
    const content = writeDataFile(graph, name);
    return content === undefined ? [] : [[dataFilePath(name), content] as const];
  });
  return {
    [PROJECT_FILE]: writeProjectFile(graph),
    [SCHEMA_FILE]: writeSchemaFile(graph),
    ...Object.fromEntries(data),
  };
}

export function writeProjectFile(graph: GraphReader): string {
  return prettyJson(graph.project, projectFields);
}

export function writeSchemaFile(graph: GraphReader): string {
  return prettyJson(graph.notes.schemaExtension);
}

/**
 * One data file by its name in the schema, such as "elements" or "links".
 * undefined if it would be empty: then the file is deleted. Lines that were
 * set aside follow at the end, word for word.
 */
export function writeDataFile(graph: GraphReader, name: string): string | undefined {
  const type = schemaIndex(graph.schema).typesByFile.get(name);
  if (!type && name !== LINKS_FILE) return undefined;
  const rows =
    name === LINKS_FILE
      ? graph.links().map((link) => compactJson(link, linkFields))
      : graph.objects(type?.id).map((object) => compactJson(object, objectFields));
  const setAside = graph.notes.setAside.filter((line) => line.file === name);
  const lines = [...rows, ...setAside.map((line) => line.text)];
  if (lines.length === 0) return undefined;
  // Only a line that was set aside can begin with a mark. A second one keeps it from being
  // taken for the mark of the file.
  const guard = lines[0]?.startsWith(BYTE_ORDER_MARK) ? BYTE_ORDER_MARK : '';
  return `${guard}${lines.join('\n')}\n`;
}
