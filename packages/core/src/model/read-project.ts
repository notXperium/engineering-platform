// Reads the files of a project into a graph. Reading is lenient: a damaged
// line is set aside and reported, and never keeps the project from opening
// (01-datenschema.md, section 3).

import type { Finding, TextRef } from './finding.ts';
import { FORMAT_VERSION } from './format-version.ts';
import {
  createNormalGraph,
  type Graph,
  type LoadNotes,
  type SetAsideLine,
  type SetAsideReason,
} from './graph.ts';
import { isId, type Id } from './identifiers.ts';
import { compareText, parseJsonObject, type JsonObject } from './json.ts';
import { nextKey } from './keys.ts';
import {
  linksNearCycles,
  closesCycle,
  problemWithoutCycle,
  type LinkSurroundings,
} from './link-rules.ts';
import { modelFindings } from './model-findings.ts';
import {
  normalizeLink,
  normalizeObject,
  normalizeProject,
  normalizeUnknown,
} from './normal-form.ts';
import {
  BYTE_ORDER_MARK,
  dataFileName,
  dataFilePath,
  PROJECT_FILE,
  SCHEMA_FILE,
  type ProjectFiles,
} from './project-files.ts';
import {
  raiseCounter,
  ROOT_TYPE,
  titleOf,
  type Link,
  type ModelObject,
  type Project,
} from './record.ts';
import { dataFileNames, schemaIndex, type Schema } from './schema.ts';

export type OpenProblemCode =
  | 'missing-file'
  /** project.json or schema.json is no JSON object. */
  | 'unreadable-file'
  /** project.json has no usable format version, id or root. */
  | 'invalid-project'
  /** Made by a newer application. Nothing may be written. */
  | 'newer-format'
  /** The migrations have to run first. */
  | 'older-format';

/** Why a project cannot be opened. */
export interface OpenProblem {
  readonly code: OpenProblemCode;
  readonly file: string;
  readonly message: TextRef;
}

/**
 * The entry of the application in place of a damaged root element. It is not
 * in the files yet; it is written the next time something is saved.
 */
export interface RootReplacement {
  readonly object: ModelObject;
  /** The project before the counter of the short names was raised for it. */
  readonly projectBefore: Project;
}

export type ReadResult =
  | {
      readonly ok: true;
      readonly graph: Graph;
      readonly findings: readonly Finding[];
      readonly rootReplacement?: RootReplacement;
    }
  | { readonly ok: false; readonly problem: OpenProblem };

export function readProject(files: ProjectFiles, schema: Schema): ReadResult {
  const version = readFormatVersion(files);
  if (!version.ok) return version;
  if (version.version > FORMAT_VERSION) return failure('newer-format', PROJECT_FILE);
  if (version.version < FORMAT_VERSION) return failure('older-format', PROJECT_FILE);
  const { id, root } = version.content;
  if (!isId(id) || !isId(root)) return failure('invalid-project', PROJECT_FILE);
  const project = normalizeProject({ ...version.content, formatVersion: FORMAT_VERSION, id, root });
  const extension = readJsonFile(files, SCHEMA_FILE);
  if (!extension.ok) return extension;

  const sorter = new Sorter(files, schema, project);
  sorter.setAsideRootImpostors();
  sorter.setAsideRepeatedIds();
  const rootReplacement = sorter.replaceRoot();
  sorter.setAsideBrokenLinks();

  const graph = createNormalGraph({
    schema,
    project: sorter.project,
    objects: [...sorter.objects.values()],
    links: sorter.links,
    notes: {
      setAside: sorter.setAsideLines(),
      rootReplaced: rootReplacement !== undefined,
      unknownFiles: unknownFiles(files, schema),
      schemaExtension: normalizeUnknown(extension.content),
    } satisfies LoadNotes,
  });
  const findings = modelFindings(graph);
  return { ok: true, graph, findings, ...(rootReplacement && { rootReplacement }) };
}

export type FormatVersionResult =
  | { readonly ok: true; readonly version: number; readonly content: JsonObject }
  | { readonly ok: false; readonly problem: OpenProblem };

/** Works for every format version, also for later ones. */
export function readFormatVersion(files: ProjectFiles): FormatVersionResult {
  const file = readJsonFile(files, PROJECT_FILE);
  if (!file.ok) return file;
  const version = file.content['formatVersion'];
  if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1) {
    return failure('invalid-project', PROJECT_FILE);
  }
  return { ok: true, version, content: file.content };
}

type JsonFile =
  | { readonly ok: true; readonly content: JsonObject }
  | { readonly ok: false; readonly problem: OpenProblem };

function readJsonFile(files: ProjectFiles, path: string): JsonFile {
  if (!Object.hasOwn(files, path)) return failure('missing-file', path);
  const parsed = parseJsonObject(withoutMark(files[path] ?? ''));
  return parsed.ok ? { ok: true, content: parsed.value } : failure('unreadable-file', path);
}

function failure(code: OpenProblemCode, file: string): { ok: false; problem: OpenProblem } {
  const message = { key: `error.open-project.${code}`, params: { file } };
  return { ok: false, problem: { code, file, message } };
}

function unknownFiles(files: ProjectFiles, schema: Schema): readonly string[] {
  const known = dataFileNames(schema);
  return Object.keys(files)
    .flatMap((path) => dataFileName(path) ?? [])
    .filter((name) => !known.includes(name))
    .sort(compareText);
}

/** Only at the start of a file, and only one: anything else is content. */
function withoutMark(text: string): string {
  return text.startsWith(BYTE_ORDER_MARK) ? text.slice(BYTE_ORDER_MARK.length) : text;
}

interface Line {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

interface Row<T> extends Line {
  readonly record: T;
}

/** Sorts all lines of the data files into those that count and those set aside. */
class Sorter {
  readonly #schema: Schema;
  readonly #setAside: SetAsideLine[] = [];
  #objectRows: Row<ModelObject>[] = [];
  #linkRows: Row<Link>[] = [];
  readonly objects = new Map<Id, ModelObject>();
  readonly links: Link[] = [];
  project: Project;

  constructor(files: ProjectFiles, schema: Schema, project: Project) {
    this.#schema = schema;
    this.project = project;
    const { typesByFile, relations } = schemaIndex(schema);
    for (const file of dataFileNames(schema)) {
      const type = typesByFile.get(file);
      for (const line of linesOf(file, files[dataFilePath(file)] ?? '')) {
        const parsed = parseJsonObject(line.text);
        if (!parsed.ok) {
          this.#put(line, parsed.reason);
          continue;
        }
        const { id, type: typeId } = parsed.value;
        if (!isId(id)) this.#put(line, 'invalid-id');
        else if (type && typeId === type.id) {
          const record = normalizeObject(schema, { ...parsed.value, id, type: typeId });
          this.#objectRows.push({ ...line, record });
        } else if (!type && typeof typeId === 'string' && relations.has(typeId)) {
          const { source, target } = parsed.value;
          if (isId(source) && isId(target)) {
            const link = { ...parsed.value, id, type: typeId, source, target };
            this.#linkRows.push({ ...line, record: normalizeLink(schema, link) });
          } else this.#put(line, 'missing-end');
        } else this.#put(line, 'foreign-type');
      }
    }
  }

  #put({ file, line, text }: Line, reason: SetAsideReason): void {
    this.#setAside.push({ file, line, text, reason });
  }

  setAsideLines(): readonly SetAsideLine[] {
    return this.#setAside.sort((a, b) => compareText(a.file, b.file) || a.line - b.line);
  }

  /**
   * The first element line with the id of the root counts, whatever else
   * carries this id. So a replacement that was written once stays the root.
   */
  setAsideRootImpostors(): void {
    const { root } = this.project;
    const first = this.#objectRows.find(
      ({ record }) => record.id === root && record.type === ROOT_TYPE,
    );
    const isNoImpostor = (row: Row<ModelObject | Link>): boolean => {
      if (row.record.id !== root || row === first) return true;
      this.#put(row, row.record.type === ROOT_TYPE ? 'duplicate-id' : 'id-in-two-files');
      return false;
    };
    this.#objectRows = this.#objectRows.filter(isNoImpostor);
    this.#linkRows = this.#linkRows.filter(isNoImpostor);
  }

  /** In one file the first line counts; in two files neither does. */
  setAsideRepeatedIds(): void {
    const filesOfId = new Map<Id, Set<string>>();
    const isFirst = (row: Row<ModelObject | Link>): boolean => {
      const files = filesOfId.get(row.record.id) ?? new Set();
      const isRepeated = files.has(row.file);
      filesOfId.set(row.record.id, files.add(row.file));
      if (isRepeated) this.#put(row, 'duplicate-id');
      return !isRepeated;
    };
    const isInOneFile = (row: Row<ModelObject | Link>): boolean => {
      const isAlone = filesOfId.get(row.record.id)?.size === 1;
      if (!isAlone) this.#put(row, 'id-in-two-files');
      return isAlone;
    };
    const objectRows = this.#objectRows.filter(isFirst);
    const linkRows = this.#linkRows.filter(isFirst);
    this.#objectRows = objectRows.filter(isInOneFile);
    this.#linkRows = linkRows.filter(isInOneFile);
  }

  /**
   * Without a valid line for the root element, an element with its id takes
   * its place. So its links stay valid and the structure is kept.
   */
  replaceRoot(): RootReplacement | undefined {
    const { root } = this.project;
    for (const { record } of this.#objectRows) this.objects.set(record.id, record);
    if (this.objects.has(root)) return undefined;

    const projectBefore = this.project;
    const title = titleOf(projectBefore);
    const prefix = schemaIndex(this.#schema).types.get(ROOT_TYPE)?.keyPrefix;
    const key = prefix === undefined ? undefined : this.#nextKey(prefix);
    if (prefix !== undefined && key) {
      this.project = normalizeProject(raiseCounter(projectBefore, prefix, key.number));
    }
    const object = normalizeObject(this.#schema, {
      id: root,
      type: ROOT_TYPE,
      ...(key && { key: key.key }),
      ...(title !== undefined && { title }),
    });
    this.objects.set(root, object);
    return { object, projectBefore };
  }

  #nextKey(prefix: string): { key: string; number: number } {
    const objects = [...this.objects.values()];
    return nextKey(
      {
        project: this.project,
        objectsWithKey: (key) => objects.filter((object) => object.key === key),
      },
      prefix,
    );
  }

  /** Older links go first, so of all links that break a rule together the youngest goes. */
  setAsideBrokenLinks(): void {
    const rows = this.#linkRows.sort((a, b) => compareText(a.record.id, b.record.id));
    const nearCycles = linksNearCycles(
      this.#schema,
      rows.map((row) => row.record),
    );
    const outgoing = new Map<Id, Link[]>();
    const incoming = new Map<Id, Link[]>();
    const surroundings: LinkSurroundings = {
      schema: this.#schema,
      project: this.project,
      object: (id) => this.objects.get(id),
      linksOf: (id, { type, direction } = {}) =>
        [
          ...(direction === 'in' ? [] : (outgoing.get(id) ?? [])),
          ...(direction === 'out' ? [] : (incoming.get(id) ?? [])),
        ].filter((link) => link.type === type),
    };
    for (const row of rows) {
      const link = row.record;
      const problem =
        problemWithoutCycle(surroundings, link) ??
        (nearCycles.has(link.id) && closesCycle(surroundings, link) ? 'cycle' : undefined);
      if (problem) {
        this.#put(row, problem);
        continue;
      }
      this.links.push(link);
      append(outgoing, link.source, link);
      append(incoming, link.target, link);
    }
  }
}

function append(lists: Map<Id, Link[]>, id: Id, link: Link): void {
  const list = lists.get(id);
  if (list) list.push(link);
  else lists.set(id, [link]);
}

/**
 * Accepts CRLF, blank lines and a byte order mark at the start of the file.
 * CR belongs to the end of a line. The number counts every line.
 */
function linesOf(file: string, content: string): Line[] {
  return withoutMark(content)
    .split('\n')
    .map((text, index) => ({ file, line: index + 1, text: text.replace(/\r+$/, '') }))
    .filter(({ text }) => !/^[ \t\r]*$/.test(text));
}
