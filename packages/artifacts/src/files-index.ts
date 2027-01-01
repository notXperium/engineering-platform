// "local/files-index.json": what this computer knows about the files of a project
// (01-datenschema.md, section 10). It saves hashing them again, and it is the
// memory of the comparison with the model, which is only kept here. It can be gone
// or damaged at any time: then everything is hashed again.

import path from 'node:path';
import { compactJson, compareText, z, type JsonValue } from '@platform/core/model';
import type { RememberedFiles } from '@platform/core/ports';
import { ifPossible, readFrom, unlessMissing, type FileDisk } from './disk.ts';
import { LOCAL_FOLDER, MODEL_FOLDER } from './names.ts';

const LOCAL_FOLDERS = [MODEL_FOLDER, LOCAL_FOLDER];
const INDEX_FILE = 'files-index.json';
/** The place of the new content until it is complete. */
const NEXT = '.next';
const VERSION = 1;

export interface IndexedFile {
  /** The run in which there was first a file at this path. */
  readonly first: number;
  readonly size: number;
  /** Nanoseconds since 1970; a number of JSON is not exact enough. */
  readonly mtimeNs: string;
  /** Missing if the file was not finished. */
  readonly hash?: string | undefined;
  readonly fileId?: string | undefined;
  /** As the disk writes it, if that is another normal form than the one in the path. */
  readonly name?: string | undefined;
}

export interface FilesIndex extends RememberedFiles {
  readonly files: ReadonlyMap<string, IndexedFile>;
}

export const emptyIndex: FilesIndex = { scan: 0, artifacts: {}, rejected: {}, files: new Map() };

const count = z.number().int().min(0);
const fileSchema = z.object({
  first: count,
  size: count,
  mtimeNs: z.string().regex(/^-?\d+$/),
  hash: z.string().optional(),
  fileId: z.string().optional(),
  name: z.string().optional(),
});
// The memory goes back as it came, so nothing in it is taken away.
const indexSchema = z.object({
  version: z.literal(VERSION),
  scan: count,
  artifacts: z.record(
    z.string(),
    z.looseObject({
      seen: count,
      fileId: z.string().optional(),
      lost: z.literal(true).optional(),
    }),
  ),
  files: z.record(z.string(), fileSchema),
  rejected: z.record(
    z.string(),
    z.array(
      z.looseObject({
        path: z.string().optional(),
        fileId: z.string().optional(),
        hash: z.string().optional(),
      }),
    ),
  ),
});

export function parseIndex(text: string): FilesIndex {
  let content: unknown;
  try {
    content = JSON.parse(text);
  } catch {
    return emptyIndex;
  }
  const { data } = indexSchema.safeParse(content);
  return data ? { ...data, files: new Map(Object.entries(data.files)) } : emptyIndex;
}

/** One line for each file and artifact, in the order of their keys. */
export function formatIndex({ scan, artifacts, rejected, files }: FilesIndex): string {
  const block = (entries: Iterable<readonly [string, unknown]>): string => {
    const lines = [...entries]
      .sort(([a], [b]) => compareText(a, b))
      .map(([key, value]) => `    ${JSON.stringify(key)}: ${compactJson(plain(value))}`);
    return lines.length === 0 ? '{}' : `{\n${lines.join(',\n')}\n  }`;
  };
  return [
    '{',
    `  "artifacts": ${block(Object.entries(artifacts))},`,
    `  "files": ${block(files)},`,
    `  "rejected": ${block(Object.entries(rejected))},`,
    `  "scan": ${String(scan)},`,
    `  "version": ${String(VERSION)}`,
    '}\n',
  ].join('\n');
}

/** Without the fields that are undefined, also deep inside. */
const plain = (value: unknown): JsonValue => JSON.parse(JSON.stringify(value)) as JsonValue;

/**
 * The folder of the index. A project can come from anybody: where a link lies on the way,
 * the folder is somebody else's, and nothing is read or written there.
 */
async function localFolder(
  disk: FileDisk,
  root: string,
  whenMissing: (folder: string) => Promise<void> = () => Promise.resolve(),
): Promise<string> {
  let folder = root;
  for (const name of LOCAL_FOLDERS) {
    folder = path.join(folder, name);
    const there = await unlessMissing(disk.status(folder));
    if (!there) await whenMissing(folder);
    else if (there.kind !== 'folder') throw new NoFolder();
  }
  return folder;
}

/** Looks like the answer of the system. */
class NoFolder extends Error {
  readonly code = 'ENOTDIR';
}

export async function readIndex(disk: FileDisk, root: string): Promise<FilesIndex> {
  let text = '';
  await ifPossible(async () => {
    const reader = await disk.openToRead(path.join(await localFolder(disk, root), INDEX_FILE));
    try {
      const { size } = await reader.status();
      text = Buffer.from(await readFrom(reader, 0, size)).toString('utf8');
    } finally {
      await reader.close();
    }
  });
  return parseIndex(text);
}

/** It is either the old one or the new one, also after a power failure. */
export async function writeIndex(disk: FileDisk, root: string, text: string): Promise<void> {
  const folder = await localFolder(disk, root, (missing) => disk.makeFolder(missing));
  const file = path.join(folder, INDEX_FILE);
  // Left behind by an application that was stopped.
  await unlessMissing(disk.removeFile(file + NEXT));
  const writer = await disk.create(file + NEXT);
  try {
    await writer.write(Buffer.from(text));
    await writer.sync();
  } finally {
    await writer.close();
  }
  await disk.rename(file + NEXT, file);
}
