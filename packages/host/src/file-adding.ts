// Brings files from outside into the project (06-speicher.md, section 8,
// "Aufnehmen"). The copies are made completely, under names that nobody sees,
// before anything else happens. What is replaced goes into the trash only then,
// and its copy takes its place at once. The model is changed when all files are
// there, as one step for undo. Each file is as it was or as it is to be, whatever
// goes wrong; and nothing is ever removed for good.

import type { Id } from '@platform/core/model';
import type { CopyProgress, FilesResult, PreparedCopies, WorkFolder } from '@platform/core/ports';
import { afterRegistering, type InternalCall } from '@platform/module-resources/model';
import type { MethodMap } from '@platform/protocol';
import { planSteps, type Placement, type Step } from './adding.ts';
import { refuseFiles } from './file-problems.ts';
import type { FileActions } from './file-actions.ts';
import {
  findPlaced,
  isLinked,
  placedArtifacts,
  registerCall,
  withOwnFiles,
  type Linking,
  type NewArtifact,
} from './own-entries.ts';
import { commandTexts, hostTexts, refuse } from './problems.ts';
import { done, type LastRun, type Outcome, type ProjectFiles } from './project-files.ts';
import { sortByName, type HeldSelection } from './selections.ts';
import type { Throttled } from './throttle.ts';

export type Added = MethodMap['files.add']['result'];

export interface AddRequest extends Linking {
  readonly placement: Placement;
  readonly sameName?: 'replace' | 'keep-both' | undefined;
}

export interface AddingOptions {
  readonly files: ProjectFiles;
  readonly actions: FileActions;
  readonly newId: () => Id;
  readonly progress: Throttled<CopyProgress>;
}

/** Copies that get their names together, or none of them. */
interface Group {
  readonly steps: readonly Step[];
  readonly copies: PreparedCopies;
  /** What goes into the trash first. */
  readonly replaced: string | undefined;
}

const nothingDone = { added: [], replaced: [], skipped: [], conflicts: [] };

export async function addSelection(
  held: HeldSelection,
  request: AddRequest,
  options: AddingOptions,
): Promise<Outcome<Added>> {
  const { files, actions, newId } = options;
  const compared = await files.compareAll();
  if (!compared.ok) return compared;
  const { last } = files;
  if (!last) return refuse('internal', { key: hostTexts.filesUnreadable });
  const { linkTo, sameName } = request;
  const { session } = files;
  if (linkTo !== undefined && !session.graph.object(linkTo)) {
    return refuse('not-found', { key: commandTexts.unknownObject });
  }

  const planned = await files.onDisk((folder) =>
    plan(folder, held, request.placement, last, files),
  );
  if (!planned.ok) return planned;
  const steps = planned.result;
  const conflicts = steps.flatMap((step) =>
    step.kind === 'conflict' ? step.there.path : step.kind === 'blocked' ? step.path : [],
  );
  if (conflicts.length > 0 && !sameName) return done({ ...nothingDone, conflicts });
  const blocked = steps.find(({ kind }) => kind === 'blocked');
  if (blocked && sameName === 'replace') {
    return refuseFiles({ code: 'target-exists', paths: [blocked.target] });
  }

  const prepared = await prepare(steps, held, request, options);
  if (!prepared.ok) return prepared;
  const groups = prepared.result;
  const discardFrom = async (index: number): Promise<void> => {
    for (const { copies } of groups.slice(index)) await copies.discard();
  };
  if (held.isCancelled) {
    await discardFrom(0);
    return refuseFiles({ code: 'cancelled' });
  }

  const known = steps.filter((step) => step.kind === 'known');
  const entry = new Entry(steps, last, newId, request);
  // Before anything is in the trash: would the model take it?
  const wanted = entry.wanted(session.graph, groups);
  const refusal = wanted && (await session.queue.run(() => session.refusalOf(wanted)));
  if (refusal) {
    await discardFrom(0);
    return refusal;
  }

  let failure: Outcome<never> | undefined;
  let placed = 0;
  for (const group of groups) {
    const { replaced, copies } = group;
    const taken = replaced === undefined ? done(null) : await actions.trash(replaced);
    const given = taken.ok ? await files.onDisk(() => copies.place()) : taken;
    if (!given.ok) {
      failure = given;
      break;
    }
    placed++;
  }
  if (failure) await discardFrom(placed);
  const there = groups.slice(0, placed);
  // What could be replaced is replaced, and the model has to say so, also if the rest failed.
  if (failure && there.length === 0) return failure;
  const entered = await files.compare(undefined, (found, memory, graph) =>
    entry.make(found, memory, graph, there, failure === undefined),
  );
  if (!entered.ok) {
    // Nobody knows these files then. What was replaced has its artifact, and stays.
    for (const { copies, replaced } of there) {
      if (replaced !== undefined) continue;
      for (const { path } of copies.files) await actions.trash(path);
    }
    await files.compareAll();
    return entered;
  }
  if (failure) return failure;
  const { notReadable } = held.chosen;
  return done({
    ...entered.result,
    skipped: [
      ...sortByName(held.chosen).wrong.map(({ name }) => ({ name, reason: 'name' as const })),
      ...notReadable.map((name) => ({ name, reason: 'unreadable' as const })),
      ...known
        .filter(({ artifact }) => artifact !== undefined)
        .map(({ file: { name } }) => ({ name, reason: 'already-there' as const })),
    ],
  });
}

async function plan(
  folder: WorkFolder,
  { chosen }: HeldSelection,
  placement: Placement,
  { found, compared }: LastRun,
  files: ProjectFiles,
): Promise<FilesResult<readonly Step[]>> {
  let problem: FilesResult<never> | undefined;
  const steps = await planSteps(sortByName(chosen).possible, placement, {
    found,
    artifacts: placedArtifacts(compared, files.session.graph),
    hashOf: async ({ number }) => {
      if (problem) return '';
      const hash = await folder.hashSelected(chosen, number);
      if (hash.ok) return hash.value;
      problem = hash;
      return '';
    },
  });
  return problem ?? { ok: true, value: steps };
}

/** All copies, complete, or none. Each that replaces something is a group of its own. */
async function prepare(
  steps: readonly Step[],
  held: HeldSelection,
  { sameName }: AddRequest,
  { files, progress }: AddingOptions,
): Promise<Outcome<readonly Group[]>> {
  const isReplacing = (step: Step) => step.kind === 'conflict' && sameName === 'replace';
  const others = steps.filter((step) => step.kind !== 'known' && !isReplacing(step));
  const wanted: readonly (readonly Step[])[] = [
    ...steps.filter(isReplacing).map((step) => [step]),
    ...(others.length > 0 ? [others] : []),
  ];
  const groups: Group[] = [];
  let before: CopyProgress = { files: 0, bytes: 0 };
  for (const group of wanted) {
    const [first] = group;
    const there = first?.kind === 'conflict' && isReplacing(first) ? first.there : undefined;
    const requests = group.map((step) => ({
      file: step.file.number,
      to: step.target,
      ifTaken: there
        ? ('replace' as const)
        : step.kind === 'conflict' ||
            step.kind === 'blocked' ||
            (step.kind === 'copy' && step.isNumbered)
          ? ('number' as const)
          : ('refuse' as const),
    }));
    const start = before;
    const copies = await files.onDisk((folder) =>
      folder.prepareCopies(held.chosen, requests, {
        onProgress: ({ files: count, bytes }) => {
          before = { files: start.files + count, bytes: start.bytes + bytes };
          progress.tell(before);
        },
        isCancelled: () => held.isCancelled || files.isClosed,
      }),
    );
    let refusal = copies.ok ? undefined : copies;
    if (copies.ok) {
      groups.push({ steps: group, copies: copies.result, replaced: there?.path });
      // Somebody else has changed something since it was read.
      const { inTheWay } = copies.result;
      const isExpected = there ? inTheWay.length === 1 && inTheWay[0] === there.path : true;
      if (!isExpected) refusal = refuse('conflict', { key: hostTexts.fileChanged });
    }
    if (refusal) {
      for (const { copies: made } of groups) await made.discard();
      return refusal;
    }
  }
  progress.finish();
  return done(groups);
}

/** What the model gets. The identifiers stay the same, however often it is asked. */
class Entry {
  readonly #steps: readonly Step[];
  readonly #last: LastRun;
  readonly #request: AddRequest;
  readonly #ids: ReadonlyMap<Step, Id>;

  constructor(steps: readonly Step[], last: LastRun, newId: () => Id, request: AddRequest) {
    this.#steps = steps;
    this.#last = last;
    this.#request = request;
    this.#ids = new Map(steps.map((step) => [step, newId()]));
  }

  /** The step for undo, as if all files were there already. */
  wanted(graph: Parameters<typeof isLinked>[0], groups: readonly Group[]) {
    const { created, known } = this.#artifacts(groups, true, (path) => path);
    return registerCall(created, this.#request, this.#toLink(graph, known));
  }

  make(
    found: LastRun['found'],
    memory: Parameters<typeof withOwnFiles>[0],
    graph: Parameters<typeof isLinked>[0],
    groups: readonly Group[],
    isComplete: boolean,
  ) {
    const pathNow = (path: string) => findPlaced(found, path)?.path ?? path;
    const { created, replaced, known } = this.#artifacts(groups, isComplete, pathNow);
    const late = replaced.map(({ id, path, size, hash, old }): InternalCall =>
      path === old
        ? { name: 'artifact.updateFromDisk', input: { id, size, hash } }
        : { name: 'artifact.relink', input: { id, path, size, hash } },
    );
    const own = [...created, ...replaced].map(
      ({ id, path }) => [id, findPlaced(found, path)] as const,
    );
    // Whoever was asked about a file that is added on its own now need not be asked again.
    const added = created.map(({ path }) => path);
    const { rejected } = afterRegistering(this.#last.compared, added);
    return {
      late,
      wanted: registerCall(created, this.#request, this.#toLink(graph, known)),
      memory: withOwnFiles({ ...memory, rejected }, own),
      result: {
        ...nothingDone,
        added: created.map(({ id }) => id),
        replaced: [...replaced.map(({ id }) => id), ...this.#givenBack(groups)],
      },
    };
  }

  #givenBack(groups: readonly Group[]): readonly Id[] {
    return groups
      .flatMap(({ steps }) => steps)
      .flatMap((step) => (step.kind === 'give-back' ? step.artifact : []));
  }

  #artifacts(
    groups: readonly Group[],
    isComplete: boolean,
    pathNow: (path: string) => string,
  ): {
    readonly created: readonly NewArtifact[];
    readonly replaced: readonly (NewArtifact & { readonly old: string })[];
    /** Those that are there already, by the names of their files. */
    readonly known: ReadonlyMap<Id, string>;
  } {
    const created: NewArtifact[] = [];
    const replaced: (NewArtifact & { readonly old: string })[] = [];
    const known = new Map<Id, string>();
    for (const { steps, copies, replaced: old } of groups) {
      for (const [index, step] of steps.entries()) {
        const copy = copies.files[index];
        if (!copy) continue;
        const { size, hash } = copy;
        const path = pathNow(copy.path);
        const owner = step.kind === 'conflict' && old !== undefined ? step.artifact : undefined;
        if (step.kind === 'give-back') known.set(step.artifact, path);
        else if (owner !== undefined && old !== undefined) {
          replaced.push({ id: owner, path, size, hash, old });
          known.set(owner, path);
        } else created.push({ id: this.#idOf(step), path, size, hash });
      }
    }
    for (const step of isComplete ? this.#steps : []) {
      if (step.kind !== 'known') continue;
      const { path, size, hash = '' } = step.there;
      if (step.artifact !== undefined) known.set(step.artifact, path);
      else created.push({ id: this.#idOf(step), path, size, hash });
    }
    return { created, replaced, known };
  }

  #idOf(step: Step): Id {
    return this.#ids.get(step) ?? '';
  }

  /** Nothing is linked twice with the same object. */
  #toLink(
    graph: Parameters<typeof isLinked>[0],
    known: ReadonlyMap<Id, string>,
  ): ReadonlyMap<Id, string> {
    const { linkTo } = this.#request;
    return new Map(
      linkTo === undefined ? [] : [...known].filter(([id]) => !isLinked(graph, linkTo, id)),
    );
  }
}
