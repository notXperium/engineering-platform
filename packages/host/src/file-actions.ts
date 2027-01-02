// What the user does with files that are in the project already
// (06-speicher.md, section 8, "Umbenennen, Verschieben und Löschen"): first the
// disk, then the model. If the disk refuses, nothing changes. Before each action
// everything is read, and after it once more: where a file lies now only the
// disk can say, because a folder that is there can have other capital letters
// than was asked for.

import type { Graph, Id } from '@platform/core/model';
import {
  afterRegistering,
  chooseFile,
  FILES_FOLDER,
  nameOfPath,
  rejectFiles,
  type FoundFile,
  type InternalCall,
  type Question,
} from '@platform/module-resources/model';
import { refuseFiles, refuseWrongPath } from './file-problems.ts';
import {
  countLinks,
  deleteCall,
  findFolder,
  findPlaced,
  isInside,
  placedArtifacts,
  registerCall,
  withOwnFiles,
  type Linking,
  type NewArtifact,
  type PlacedArtifact,
} from './own-entries.ts';
import { commandTexts, hostTexts, refuse } from './problems.ts';
import { done, type LastRun, type Outcome, type ProjectFiles } from './project-files.ts';
import type { FilesShell } from './surroundings.ts';
import type { Journal } from './journal.ts';

export interface FileActionsOptions {
  readonly files: ProjectFiles;
  readonly shell: FilesShell;
  readonly journal: Journal;
  readonly newId: () => Id;
}

/** What some paths mean, as the last run has seen it. */
interface Meant {
  /** Without what lies in a folder that is among them as well. */
  readonly paths: readonly string[];
  readonly files: readonly FoundFile[];
  readonly artifacts: readonly PlacedArtifact[];
}

const fileGone = (path: string) => refuseFiles({ code: 'not-found', path });

export class FileActions {
  readonly #options: FileActionsOptions;

  constructor(options: FileActionsOptions) {
    this.#options = options;
  }

  get #files(): ProjectFiles {
    return this.#options.files;
  }

  /** Runs with the state of this very moment. */
  #act<T>(action: (last: LastRun) => Promise<Outcome<T>> | Outcome<T>): Promise<Outcome<T>> {
    return this.#files.act(async () => {
      const compared = await this.#files.compareAll();
      if (!compared.ok) return compared;
      const { last } = this.#files;
      return last ? action(last) : refuse('internal', { key: hostTexts.filesUnreadable });
    });
  }

  // ---------------------------------------------------------- into the model

  /** Files that lie in the project already. One step for undo. */
  register(
    paths: readonly string[],
    linking: Linking,
  ): Promise<Outcome<{ readonly added: readonly Id[] }>> {
    return this.#act(({ compared }) => {
      const files: FoundFile[] = [];
      for (const path of new Set(paths)) {
        if (compared.unfinished.includes(path)) {
          const params = { name: nameOfPath(path) };
          return refuse('conflict', { key: hostTexts.fileUnfinished, params });
        }
        const one = compared.unregistered.find(({ file }) => file.path === path);
        if (!one) return fileGone(path);
        if (one.problem === 'twin') return refuseFiles({ code: 'twin', path });
        if (one.problem === 'name') {
          const params = { name: nameOfPath(path) };
          return refuse('constraint', { key: hostTexts.fileNameNotAllowed, params });
        }
        files.push(one.file);
      }
      const added = files.map((file) => this.#newArtifact(file, file.hash ?? ''));
      return this.#files.compare([], (_, __, graph) => {
        const wrong = this.#unknownObject(graph, linking);
        if (wrong) return wrong;
        const pairs = added.map(({ id }, index) => [id, files[index]] as const);
        return {
          wanted: registerCall(added, linking),
          memory: withOwnFiles(afterRegistering(compared, paths), pairs),
          result: { added: added.map(({ id }) => id) },
        };
      });
    });
  }

  #newArtifact({ path, size }: Pick<FoundFile, 'path' | 'size'>, hash: string): NewArtifact {
    return { id: this.#options.newId(), path, size, hash };
  }

  #unknownObject(graph: Graph, { linkTo }: Linking) {
    return linkTo !== undefined && !graph.object(linkTo)
      ? refuse('not-found', { key: commandTexts.unknownObject })
      : undefined;
  }

  /** An empty file, for the user to fill. */
  create(folder: string, name: string): Promise<Outcome<{ readonly id: Id }>> {
    const path = `${folder}/${normal(name)}`;
    const wrong = refuseName(name) ?? refuseWrongPath(path, 'name');
    if (wrong) return Promise.resolve(wrong);
    return this.#act(async () => {
      const made = await this.#files.onDisk((open) => open.createFile(path));
      if (!made.ok) return made;
      const { size, hash } = made.result;
      const id = this.#options.newId();
      return this.#files.compare(undefined, (found, memory) => {
        const file = findPlaced(found, made.result.path);
        const artifact = { id, path: file?.path ?? made.result.path, size, hash };
        return {
          wanted: registerCall([artifact], {}),
          memory: withOwnFiles(memory, [[id, file]]),
          result: { id },
        };
      });
    });
  }

  createFolder(path: string): Promise<Outcome<null>> {
    const wrong = refuseWrongPath(normal(path), 'path');
    if (wrong) return Promise.resolve(wrong);
    return this.#act(async () => {
      const made = await this.#files.onDisk((folder) => folder.createFolder(normal(path)));
      return made.ok ? this.#files.compare(undefined, () => ({ result: null })) : made;
    });
  }

  // ------------------------------------------------------- another name or place

  rename(path: string, name: string): Promise<Outcome<null>> {
    const to = `${folderOf(path)}/${normal(name)}`;
    const wrong = refuseName(name) ?? refuseWrongPath(to, 'name');
    return wrong ? Promise.resolve(wrong) : this.#move([path], () => to);
  }

  move(paths: readonly string[], folder: string): Promise<Outcome<null>> {
    const wrong = refuseWrongFolder(folder);
    return wrong
      ? Promise.resolve(wrong)
      : this.#move(paths, (path) => `${normal(folder)}/${nameOfPath(path)}`);
  }

  /** All of them or none. What is there already stays. */
  #move(paths: readonly string[], goal: (path: string) => string): Promise<Outcome<null>> {
    return this.#act(async (last) => {
      const meant = this.#meant(last, paths);
      if (!meant.ok) return meant;
      const moves = meant.result.paths
        .map((from) => ({ from, to: goal(from) }))
        .filter(({ from, to }) => from !== to);
      if (moves.length === 0) return done(null);
      const moved = await this.#files.onDisk((folder) => folder.move(moves));
      if (!moved.ok) return moved;
      return this.#files.compare(undefined, (found, memory) => {
        const late: InternalCall[] = [];
        const own: (readonly [Id, FoundFile | undefined])[] = [];
        for (const { id, path, file } of meant.result.artifacts) {
          const old = file ?? path;
          const move = moves.find(({ from }) => old === from || isInside(old, from));
          if (!move) continue;
          const isFolder = old !== move.from;
          const top = isFolder ? (findFolder(found, move.to) ?? move.to) : '';
          const to = isFolder ? `${top}${old.slice(move.from.length)}` : move.to;
          // A missing file has nothing there; its path only follows the folder.
          const now = file === undefined ? undefined : findPlaced(found, to);
          late.push({ name: 'artifact.relink', input: { id, path: now?.path ?? to } });
          own.push([id, now]);
        }
        return { late, memory: withOwnFiles(memory, own), result: null };
      });
    });
  }

  // -------------------------------------------------------------------- deleting

  /** What "delete" would do. Nothing waits for it, so it goes by the last run. */
  async previewDelete(
    paths: readonly string[],
  ): Promise<Outcome<{ files: number; artifacts: readonly Id[]; links: number }>> {
    const { last } = this.#files;
    if (!last) {
      // The first run is still under way: the answer has to wait for it.
      const compared = await this.#files.act(() => Promise.resolve(done(null)));
      if (!compared.ok) return compared;
    }
    const meant = this.#meant(last ?? this.#files.last, paths);
    if (!meant.ok) return meant;
    const artifacts = meant.result.artifacts.map(({ id }) => id).sort();
    const links = countLinks(this.#files.session.graph, artifacts);
    return done({ files: meant.result.files.length, artifacts, links });
  }

  /** Into the trash of the system; nothing is ever removed for good. One step for undo. */
  delete(paths: readonly string[]): Promise<Outcome<{ readonly links: number }>> {
    return this.#act(async (last) => {
      const meant = this.#meant(last, paths);
      if (!meant.ok) return meant;
      const gone: string[] = [];
      let refusal: Outcome<never> | undefined;
      for (const path of meant.result.paths) {
        const trashed = await this.trash(path);
        if (!trashed.ok) {
          refusal = trashed;
          break;
        }
        gone.push(path);
      }
      if (gone.length === 0) return refusal ?? done({ links: 0 });
      // What is in the trash by now is gone, also if the rest has to stay.
      const entered = await this.#files.compare(undefined, (_, __, graph) => {
        const ids = meant.result.artifacts
          .filter(({ id, path, file = path }) => graph.object(id) && liesIn(file, gone))
          .map(({ id }) => id);
        return { wanted: deleteCall(ids), result: { links: countLinks(graph, ids) } };
      });
      return refusal ?? entered;
    });
  }

  /** By the name that the disk has for it, or the system would not find it. */
  async trash(path: string): Promise<Outcome<null>> {
    const { files, shell, journal } = this.#options;
    const onDisk = await files.onDisk((folder) => folder.pathOnDisk(path));
    if (!onDisk.ok) return onDisk;
    try {
      await shell.trash(files.session.folder, onDisk.result);
      return done(null);
    } catch (cause) {
      journal.crash('files.trash', cause);
      return refuse('internal', {
        key: hostTexts.fileTrashFailed,
        params: { name: nameOfPath(path) },
      });
    }
  }

  /**
   * The artifacts to a path are the one that has the file there, and in a folder
   * also those that are missing in it: otherwise they would be left in a folder
   * that is no more.
   */
  #meant(last: LastRun | undefined, wanted: readonly string[]): Outcome<Meant> {
    if (!last) return refuse('internal', { key: hostTexts.filesUnreadable });
    const { files, folders } = last.found;
    const paths = [...new Set(wanted)].filter((path) => !wanted.some((one) => isInside(path, one)));
    const isThere = (path: string) =>
      folders.includes(path) || files.some((file) => file.path === path);
    const missing = paths.find((path) => !isThere(path));
    if (missing !== undefined) return fileGone(missing);
    const artifacts = placedArtifacts(last.compared, this.#files.session.graph);
    return done({
      paths,
      files: files.filter(({ path }) => liesIn(path, paths)),
      artifacts: artifacts.filter(({ path, file }) =>
        file === undefined ? paths.some((one) => isInside(path, one)) : liesIn(file, paths),
      ),
    });
  }

  // ------------------------------------------------------- which file is it

  /**
   * The answer is about what the window was shown, `asked`. If the chosen file
   * has another content by now, the user has to look again.
   */
  resolve(
    artifact: Id,
    choice: 'none' | { readonly path: string },
    asked: LastRun | undefined,
  ): Promise<Outcome<null>> {
    return this.#act(({ compared }) => {
      const question = questionAbout(artifact, compared);
      const before = asked && questionAbout(artifact, asked.compared);
      if (!question || !before) return refuse('conflict', { key: hostTexts.fileChanged });
      if (question.candidates.length === 0) {
        return refuse('constraint', {
          key: hostTexts.twins,
          params: nameParams(question.artifact),
        });
      }
      if (choice === 'none') {
        const memory = rejectFiles(compared, artifact);
        // Nobody can turn down what he was not shown.
        return memory && contentsOf(question) === contentsOf(before)
          ? this.#files.compare([], () => ({ memory, result: null }))
          : refuse('conflict', { key: hostTexts.fileChanged });
      }
      const { path } = choice;
      const answered = chooseFile(compared, artifact, path);
      const hash = hashOfCandidate(question, path);
      if (!answered || hash === undefined || hash !== hashOfCandidate(before, path)) {
        return refuse('conflict', { key: hostTexts.fileChanged });
      }
      const { lateEntry, memory } = answered;
      return this.#files.compare([], () => ({ late: lateEntry.commands, memory, result: null }));
    });
  }
}

const questionAbout = (artifact: Id, { questions }: LastRun['compared']): Question | undefined =>
  questions.find((one) => one.artifact.id === artifact);
const hashOfCandidate = ({ candidates }: Question, path: string): string | undefined =>
  candidates.find(({ file }) => file.path === path)?.file.hash;
/** Everything that is in question, also what was not shown. */
const contentsOf = ({ pools }: Question): string =>
  JSON.stringify(pools.flatMap(({ files }) => files.map(({ path, hash }) => [path, hash])));
const nameParams = ({ path }: { readonly path: string }) => ({ name: nameOfPath(path) });
const normal = (name: string): string => name.normalize('NFC');
const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/'));
const liesIn = (path: string, paths: readonly string[]): boolean =>
  paths.some((one) => path === one || isInside(path, one));

/** One name, not a way to somewhere else. */
/** Where files are to go. "files" itself is the only folder that is no path of the format. */
export const refuseWrongFolder = (folder: string) =>
  folder === FILES_FOLDER ? undefined : refuseWrongPath(normal(folder), 'folder');

function refuseName(name: string) {
  if (!name.includes('/')) return undefined;
  const code = 'path-forbidden-character';
  const message = {
    key: `error.invalid-input.${code}`,
    params: { field: 'name', name, character: '/' },
  };
  const issues = [{ path: 'name', code, message }];
  return { ok: false, error: { code: 'invalid-input', message, issues } } as const;
}
