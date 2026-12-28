/**
 * The content of the files in the folder ".platform", as text. Names are
 * relative to that folder, with "/" on every system: "data/elements.jsonl".
 */
export type ProjectFiles = Readonly<Record<string, string>>;

/** Other programs may put it at the start of a file. It is no content. */
export const BYTE_ORDER_MARK = '\uFEFF';

export const PROJECT_FILE = 'project.json';
export const SCHEMA_FILE = 'schema.json';

/** "elements" gives "data/elements.jsonl". */
export function dataFilePath(name: string): string {
  return `data/${name}.jsonl`;
}

/** "data/elements.jsonl" gives "elements"; undefined if this is no data file. */
export function dataFileName(path: string): string | undefined {
  return /^data\/([^/]+)\.jsonl$/.exec(path)?.[1];
}
