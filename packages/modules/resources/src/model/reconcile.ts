// Which file on the disk belongs to which artifact, after files were renamed,
// moved, saved or deleted outside (06-speicher.md, section 8, "Abgleich"). The
// numbers of the rules are the ones of the table there. A file is given to an
// artifact only if its content says so; everything else becomes a question.

import { compareText, type Id } from '@platform/core/model';
import { bestOf, MOST_CANDIDATES, type Pool } from './candidates.ts';
import type { FilesMemory, FoundFile, KnownFile, LastSeen, RejectedFile } from './files.ts';
import { groupBy, hasContent } from './groups.ts';
import { endingOfPath, nameOfPath, pathFault } from './paths.ts';
import { rejectedAmong, type FoundAgain } from './rejected.ts';

/** How it stands with the file of an artifact. */
export type FileState =
  /** It lies where the model says, as it was. */
  | 'present'
  /** It lies somewhere else now. */
  | 'moved'
  /** It has another content now. */
  | 'changed'
  /** Nobody can tell which file it is: see the question. */
  | 'unclear'
  | 'missing'
  /** It is being written. What was known about it before still counts. */
  | 'unfinished';

export interface ComparedFile {
  readonly id: Id;
  readonly state: FileState;
  /** Where its file lies. Missing if it has none, or nobody can tell. */
  readonly path?: string;
}

export type QuestionKind =
  /** The file is not at its place, but others could be it. */
  | 'missing'
  /** At its place lies a file that may be another one. */
  | 'replaced'
  /** Two files have the same name. Nothing can be chosen; one has to get another name. */
  | 'twin';

/** Why the file in place may be another one, by the cases of rule 3. */
export type Doubt =
  /** (a) What the artifact had is in another file now. */
  | 'content-elsewhere'
  /** (b) Another file is the one that the file system knew here, whoever it belongs to. */
  | 'id-elsewhere'
  /** (c) It came there when its own was gone: nothing was there, or what was not its own. */
  | 'new-in-place'
  /** (d) It is, or has in it, what another artifact is looking for. */
  | 'fits-another'
  /** (f) In the last run it was the file of another artifact, and was moved here over this one. */
  | 'came-from-elsewhere'
  /** (e) The file system has another name for it, and another file of this kind is new. */
  | 'another-is-new';

export interface Candidate {
  readonly file: FoundFile;
  /** It lies where the model says. */
  readonly isInPlace: boolean;
}

export interface Question {
  readonly artifact: KnownFile;
  readonly kind: QuestionKind;
  /** Only if a file was replaced. For the log and for tests. */
  readonly doubts: readonly Doubt[];
  /** The one in place first, then the most likely one. At most five. */
  readonly candidates: readonly Candidate[];
  /** Where they were taken from: everything that was in question, for "none of these". */
  readonly pools: readonly Pool[];
}

export interface UnregisteredFile {
  readonly file: FoundFile;
  /** Why it cannot be added before it has got another name. */
  readonly problem?: 'name' | 'twin';
}

/** One of the internal commands of this module. */
export type InternalCall =
  | {
      readonly name: 'artifact.relink';
      readonly input: {
        readonly id: Id;
        readonly path: string;
        readonly size?: number;
        readonly hash?: string;
      };
    }
  | {
      readonly name: 'artifact.updateFromDisk';
      readonly input: { readonly id: Id; readonly size: number; readonly hash: string };
    };

/**
 * What the service has to enter because something changed outside: all of it as
 * one change set, with this origin and no other, so it is never a step to undo.
 */
export interface LateEntry {
  readonly origin: 'external';
  readonly commands: readonly InternalCall[];
}

export interface Reconciled {
  /** In the order of their identifiers. */
  readonly files: readonly ComparedFile[];
  readonly lateEntry: LateEntry;
  readonly questions: readonly Question[];
  /** In the order of their paths. Also those that are candidates of a question. */
  readonly unregistered: readonly UnregisteredFile[];
  /** Files that are being written and belong to nobody. They were or were not there before. */
  readonly unfinished: readonly string[];
  /** To be kept as soon as the late entry is in the model. */
  readonly memory: FilesMemory;
}

/** An artifact during the run. */
interface Subject {
  readonly known: KnownFile;
  readonly seen: number | undefined;
  readonly fileId: string | undefined;
  isLost: boolean;
  readonly rejected: FoundAgain;
  /** What lies at its path, if this is the artifact at this path and the file is finished. */
  place?: FoundFile;
  /** Set as soon as a rule has decided. */
  state?: FileState;
  file?: FoundFile;
  question?: Question;
}

/**
 * Compares the files in the model with the files on the disk. `found` is
 * everything below "files", also if only some folders were read again: what was
 * not read again stands there as it was before. The order of neither matters.
 */
export function reconcile(
  known: readonly KnownFile[],
  found: readonly FoundFile[],
  memory: FilesMemory,
): Reconciled {
  const files = found.toSorted(byPath);
  const findRejected = rejectedAmong(files);
  const subjects = known
    .map((one): Subject => ({
      known: one,
      seen: memory.artifacts[one.id]?.seen,
      fileId: memory.artifacts[one.id]?.fileId,
      isLost: memory.artifacts[one.id]?.lost === true,
      rejected: findRejected(memory.rejected[one.id]),
    }))
    .sort((a, b) => compareText(a.known.id, b.known.id));
  const free = new FreeFiles(files.filter((file) => !file.twin && file.hash !== undefined));
  // Nobody can be given one of the others, but the file of an artifact may be among them.
  const unclaimed = new FreeFiles(files);

  const give = (subject: Subject, state: FileState, file: FoundFile): void => {
    subject.state = state;
    subject.file = file;
    free.take(file);
    unclaimed.take(file);
  };
  const waiting = (): readonly Subject[] => subjects.filter(({ state }) => state === undefined);

  const passOn = findPlaces(subjects, files);

  // Rule 1
  for (const subject of waiting()) {
    if (subject.place?.hash === subject.known.hash) give(subject, 'present', subject.place);
  }
  const inPlace = () =>
    waiting().flatMap((subject) => {
      const place = placeOf(subject, free);
      return place ? [{ subject, place }] : [];
    });
  const carriers = groupBy(files, ({ fileId }) => fileId);
  const isOfAnother = filesOfOthers(subjects);
  const doubts = () =>
    doubtsAmong({ unclaimed, carriers, lost: subjects.filter(hasNoFile), isOfAnother });
  // Rules 2, 2a and 4, until nothing changes any more: whoever gets a file makes
  // room for another one, or is no longer a reason to ask about it. So the next
  // run finds nothing that this one could have found.
  for (let areSettled = false; !areSettled;) {
    const moved = movedFiles(subjects, free);
    for (const [subject, file] of moved) give(subject, 'moved', file);
    passOn(free);
    if (moved.length > 0) continue;
    const doubtsAbout = doubts();
    const sure = inPlace().filter((one) => doubtsAbout(one).reasons.length === 0);
    for (const { subject, place } of sure) give(subject, 'changed', place);
    areSettled = sure.length === 0;
  }
  // Nobody gets a file any more, so these lists can serve everybody.
  const pools = poolsOf(free);
  // Rule 3: whoever is still in doubt
  const doubtsAbout = doubts();
  for (const { subject, place } of inPlace()) {
    const { reasons } = doubtsAbout({ subject, place });
    const others = pools.besides(subject, reasons);
    const best = bestOf(subject, others, MOST_CANDIDATES - 1, place);
    ask(subject, 'replaced', {
      files: [place, ...best],
      pools: [{ files: [place], onlySimilar: false }, ...others],
      doubts: reasons,
    });
  }
  // Rules 5 and 6
  for (const subject of waiting()) {
    const all = pools.instead(subject);
    const best = bestOf(subject, all, MOST_CANDIDATES);
    if (best.length > 0) ask(subject, 'missing', { files: best, pools: all });
    else subject.state = 'missing';
  }

  // A file that is being written, or the one in place that somebody is asked about.
  const spokenFor = new Set(
    subjects.flatMap(({ question, file }) => [
      file,
      ...(question?.candidates ?? []).filter(({ isInPlace }) => isInPlace).map((one) => one.file),
    ]),
  );
  return {
    files: subjects.map(({ known: { id }, state = 'missing', file }) => ({
      id,
      state,
      ...(file && { path: file.path }),
    })),
    lateEntry: { origin: 'external', commands: subjects.flatMap(entryOf) },
    questions: subjects.flatMap(({ question }) => question ?? []),
    // Rule 8
    unregistered: files
      .filter((file) => file.twin === true || (free.has(file) && !spokenFor.has(file)))
      .map((file) => {
        const problem = file.twin ? 'twin' : pathFault(file.path) ? 'name' : undefined;
        return { file, ...(problem && { problem }) };
      }),
    unfinished: files
      .filter((file) => !file.twin && file.hash === undefined && !spokenFor.has(file))
      .map(({ path }) => path),
    memory: nextMemory(subjects, memory, isOfAnother),
  };
}

const byPath = (a: FoundFile, b: FoundFile): number =>
  compareText(a.path, b.path) ||
  // Only twins have the same path. Nobody chooses between them.
  compareText(a.fileId ?? '', b.fileId ?? '') ||
  compareText(a.hash ?? '', b.hash ?? '') ||
  a.size - b.size;

/** Also while it is being written, or if there are two: it may still turn out to be elsewhere. */
const hasNoFile = ({ state }: Subject): boolean =>
  state === undefined || state === 'unfinished' || state === 'unclear';

/** The files that belong to nobody yet, by what the rules ask for. */
class FreeFiles {
  readonly #all: Set<FoundFile>;
  readonly #byHash: ReadonlyMap<string | undefined, readonly FoundFile[]>;
  /** Those that came last first. */
  readonly #byEnding: ReadonlyMap<string, readonly FoundFile[]>;

  constructor(files: readonly FoundFile[]) {
    this.#all = new Set(files);
    this.#byHash = groupBy(files.filter(hasContent), ({ hash }) => hash);
    const lastFirst = files.toSorted((a, b) => b.first - a.first);
    this.#byEnding = groupBy(lastFirst, ({ path }) => endingOfPath(path));
  }

  has(file: FoundFile): boolean {
    return this.#all.has(file);
  }

  take(file: FoundFile): void {
    this.#all.delete(file);
  }

  all(): readonly FoundFile[] {
    return [...this.#all];
  }

  withContentOf(known: KnownFile): readonly FoundFile[] {
    return (this.#byHash.get(known.hash) ?? []).filter((file) => this.#all.has(file));
  }

  /** Whether one with the same ending may have come in the meantime, besides this one. */
  hasNewOne(subject: Subject, besides: FoundFile): boolean {
    for (const file of this.#byEnding.get(endingOfPath(subject.known.path)) ?? []) {
      if (!mayBeNew(subject, file)) return false;
      if (file !== besides && this.#all.has(file)) return true;
    }
    return false;
  }
}

/**
 * The files that can be chosen, for each reason to ask. Many artifacts have the
 * same reason, so each list is made once.
 */
function poolsOf(free: FreeFiles) {
  const files = free
    .all()
    .filter(({ path }) => !pathFault(path))
    .sort(byPath);
  const byHash = groupBy(files.filter(hasContent), ({ hash }) => hash);
  const byId = groupBy(files, ({ fileId }) => fileId);
  const byEnding = groupBy(files, ({ path }) => endingOfPath(path));
  const made = new Map<string, readonly FoundFile[]>();
  const once = (key: string, make: () => readonly FoundFile[]): readonly FoundFile[] => {
    const files = made.get(key) ?? make();
    made.set(key, files);
    return files;
  };
  const same = ({ known }: Subject) => byHash.get(known.hash) ?? [];
  const sameAndNew = (subject: Subject) => {
    const { known, seen, fileId } = subject;
    return once(`${known.hash} ${String(seen)} ${String(fileId === undefined)}`, () =>
      same(subject).filter((file) => mayHaveMoved(subject, file)),
    );
  };
  const newWithEnding = (subject: Subject) => {
    const ending = endingOfPath(subject.known.path);
    return once(`${String(subject.seen)} ${ending}`, () =>
      (byEnding.get(ending) ?? []).filter((file) => mayBeNew(subject, file)),
    );
  };
  const withId = ({ fileId }: Subject) => (fileId === undefined ? [] : (byId.get(fileId) ?? []));
  const pool = (list: readonly FoundFile[], onlySimilar = false): readonly Pool[] =>
    list.length > 0 ? [{ files: list, onlySimilar }] : [];

  return {
    /** Rule 3: besides the one in place. */
    besides: (subject: Subject, doubts: readonly Doubt[]): readonly Pool[] => [
      ...(doubts.includes('content-elsewhere') ? pool(sameAndNew(subject)) : []),
      ...(doubts.includes('id-elsewhere') ? pool(withId(subject)) : []),
      ...(doubts.includes('another-is-new') ? pool(newWithEnding(subject)) : []),
    ],
    /** Rule 5 */
    instead: (subject: Subject): readonly Pool[] => [
      ...pool(same(subject)),
      ...pool(withId(subject).filter((file) => mayBeNew(subject, file))),
      ...pool(newWithEnding(subject), true),
    ],
  };
}

/**
 * Finds out which artifact is the one at each path, and settles what needs no
 * rule. Gives a function that finds the next one where the first has its file
 * somewhere else by now.
 */
function findPlaces(
  subjects: readonly Subject[],
  files: readonly FoundFile[],
): (free: FreeFiles) => void {
  const single = new Map(files.filter(({ twin }) => !twin).map((file) => [file.path, file]));
  const twins = groupBy(
    files.filter(({ twin }) => twin),
    ({ path }) => path.toLowerCase(),
  );
  const shared: { readonly file: FoundFile; readonly rivals: readonly Subject[] }[] = [];
  for (const [path, all] of groupBy(subjects, ({ known }) => known.path)) {
    const both = twins.get(path.toLowerCase());
    const file = single.get(path);
    const rivals = all.toSorted(byRight(both ?? (file ? [file] : [])));
    const [holder] = rivals;
    if (!holder) continue;
    // Rule 7 comes before all others: nobody else can have one of the two.
    if (both) ask(holder, 'twin', { files: [], pools: [] });
    else if (file?.hash === undefined) {
      if (file) {
        holder.state = 'unfinished';
        holder.file = file;
      }
    } else {
      holder.place = file;
      if (rivals.length > 1) shared.push({ file, rivals });
    }
  }
  return (free) => {
    for (const { file, rivals } of shared) {
      const waiting = rivals.filter(({ state }) => state === undefined);
      const [next] = waiting;
      if (!next || !free.has(file) || waiting.some(({ place }) => place)) continue;
      next.place = file;
      // It had nothing there until now.
      next.isLost = true;
    }
  };
}

/** Among artifacts with the same path: the one to which what lies there belongs comes first. */
const byRight =
  (lying: readonly FoundFile[]) =>
  (a: Subject, b: Subject): number => {
    const fits = ({ known: { hash } }: Subject) => lying.some((file) => file.hash === hash);
    const carries = ({ fileId }: Subject) =>
      fileId !== undefined && lying.some((file) => file.fileId === fileId);
    return (
      Number(fits(b)) - Number(fits(a)) ||
      (b.seen ?? -1) - (a.seen ?? -1) ||
      Number(carries(b)) - Number(carries(a)) ||
      compareText(a.known.id, b.known.id)
    );
  };

/** What lies at the path of an artifact and can still be its own. */
function placeOf({ place, rejected }: Subject, free: FreeFiles): FoundFile | undefined {
  return place && free.has(place) && !rejected.files.has(place) ? place : undefined;
}

/** Was not there when the artifact still had its file. undefined if nobody knows. */
const isNew = ({ seen }: Subject, { first }: FoundFile): boolean | undefined =>
  seen === undefined ? undefined : first > seen;

/** So it could have come here in the meantime. */
const mayBeNew = (subject: Subject, file: FoundFile): boolean => isNew(subject, file) ?? true;

/**
 * A file that lay there before cannot be the one that was moved. If it was moved over
 * that one, its identifier tells; where there is none, nobody can tell.
 */
const mayHaveMoved = (subject: Subject, file: FoundFile): boolean =>
  mayBeNew(subject, file) || subject.fileId === undefined || file.fileId === undefined;

const carriesId = ({ fileId }: Subject, file: FoundFile): boolean =>
  fileId !== undefined && file.fileId === fileId;

/** A path that the model does not take cannot be entered, so nobody is offered such a file. */
const canBeEntered = ({ rejected }: Subject, file: FoundFile): boolean =>
  !rejected.files.has(file) && !pathFault(file.path);

/** Rules 2 and 2a: which file is certainly which artifact, as it stands now. */
function movedFiles(
  subjects: readonly Subject[],
  free: FreeFiles,
): readonly (readonly [Subject, FoundFile])[] {
  const byHash = groupBy(subjects.filter(hasNoFile), ({ known: { hash } }) => hash);
  return [...byHash.values()].flatMap((lost) => {
    const [first, ...others] = lost;
    if (!first) return [];
    const same = free.withContentOf(first.known);
    if (same.length === 0) return [];
    // Somebody has a file at the place that may be changed, or is being written.
    if (lost.some((subject) => subject.state !== undefined || placeOf(subject, free))) return [];
    return others.length === 0 ? onlyOne(first, same) : byName(lost, same);
  });
}

/** Rule 2 */
function onlyOne(
  subject: Subject,
  same: readonly FoundFile[],
): readonly (readonly [Subject, FoundFile])[] {
  const possible = same.filter((file) => !subject.rejected.files.has(file));
  // A copy beside it does not matter if the identifier says which one it is.
  const own = possible.filter((file) => carriesId(subject, file));
  const [file, ...others] = own.length === 1 ? own : possible;
  if (!file || others.length > 0 || !canBeEntered(subject, file)) return [];
  return isNew(subject, file) || carriesId(subject, file) ? [[subject, file]] : [];
}

/** Rule 2a: a renamed folder with equal files in it. */
function byName(
  lost: readonly Subject[],
  same: readonly FoundFile[],
): readonly (readonly [Subject, FoundFile])[] {
  const fits = (subject: Subject, file: FoundFile): boolean =>
    isNew(subject, file) === true && canBeEntered(subject, file);
  const fresh = same.filter((file) => lost.some((subject) => fits(subject, file)));
  const files = groupBy(fresh, ({ path }) => nameOfPath(path));
  const owners = groupBy(lost, ({ known: { path } }) => nameOfPath(path));
  if (fresh.length !== lost.length || owners.size !== lost.length || files.size !== lost.length) {
    return [];
  }
  const pairs = lost.flatMap((subject) => {
    const file = files.get(nameOfPath(subject.known.path))?.[0];
    return file && fits(subject, file) ? [[subject, file] as const] : [];
  });
  return pairs.length === lost.length ? pairs : [];
}

type IsOfAnother = (subject: Subject, file: FoundFile) => boolean;

/**
 * Whether a file lay at the path of another artifact in the last run, and the user has
 * not said that it is not the file of that one. A file that belongs to nobody can take
 * the place of this one like any new version of it.
 */
function filesOfOthers(subjects: readonly Subject[]): IsOfAnother {
  const byPath = groupBy(subjects, ({ known }) => known.path);
  return (subject, file) =>
    file.from !== undefined &&
    !carriesId(subject, file) &&
    (byPath.get(file.from) ?? []).some(
      (other) => other !== subject && !other.rejected.files.has(file),
    );
}

/** Rule 3: why the file at the place may be another one than before. */
function doubtsAmong({
  unclaimed,
  carriers,
  lost,
  isOfAnother,
}: {
  readonly unclaimed: FreeFiles;
  /** All files by their identifiers, also those that belong to somebody. */
  readonly carriers: ReadonlyMap<string | undefined, readonly FoundFile[]>;
  readonly lost: readonly Subject[];
  readonly isOfAnother: IsOfAnother;
}) {
  const lostByHash = groupBy(lost, ({ known: { hash } }) => hash);
  const lostById = groupBy(lost, ({ fileId }) => fileId);

  return ({ subject, place }: { readonly subject: Subject; readonly place: FoundFile }) => {
    const { known, fileId } = subject;
    const isOther = (file: FoundFile): boolean => file !== place;
    // Or nobody knows one of the two.
    const hasOtherId = !carriesId(subject, place);
    const withContent = unclaimed
      .withContentOf(known)
      .filter((file) => isOther(file) && mayHaveMoved(subject, file));
    const withId = hasOtherId && fileId !== undefined ? (carriers.get(fileId) ?? []) : [];
    const fitting = [
      ...(place.fileId === undefined ? [] : (lostById.get(place.fileId) ?? [])),
      ...(hasContent(place) ? (lostByHash.get(place.hash ?? '') ?? []) : []),
    ];
    const cases: readonly (readonly [Doubt, boolean])[] = [
      ['content-elsewhere', withContent.length > 0],
      ['id-elsewhere', withId.length > 0],
      ['new-in-place', subject.isLost || mayBeNew(subject, place)],
      ['fits-another', fitting.some((other) => other !== subject && hasNoFile(other))],
      ['came-from-elsewhere', isOfAnother(subject, place)],
      ['another-is-new', hasOtherId && unclaimed.hasNewOne(subject, place)],
    ];
    return {
      reasons: cases.filter(([, applies]) => applies).map(([doubt]) => doubt),
    };
  };
}

function ask(
  subject: Subject,
  kind: QuestionKind,
  found: {
    readonly files: readonly FoundFile[];
    readonly pools: readonly Pool[];
    readonly doubts?: readonly Doubt[];
  },
): void {
  const { known } = subject;
  const { files, pools, doubts = [] } = found;
  const candidates = files.map((file) => ({ file, isInPlace: file.path === known.path }));
  subject.state = 'unclear';
  subject.question = { artifact: known, kind, doubts, candidates, pools };
}

function entryOf({ known: { id, title, path }, state, file }: Subject): readonly InternalCall[] {
  if (file?.hash === undefined) return [];
  if (state === 'changed') {
    const { size, hash } = file;
    return [{ name: 'artifact.updateFromDisk', input: { id, size, hash } }];
  }
  // The title is the name of the file; only somebody outside can have changed that.
  const isRight = state === 'present' && title === nameOfPath(path);
  return isRight ? [] : [{ name: 'artifact.relink', input: { id, path: file.path } }];
}

/**
 * What is at its place, or will be, may not be its own: it has no file there, or
 * there is more than a suspicion. One that is being written nobody has looked at.
 */
const hasLostIt = (subject: Subject, isOfAnother: IsOfAnother): boolean => {
  const { state, question, file } = subject;
  // Whose file it was is known only now, not any more when it is finished.
  const isOther = state === 'unfinished' && file !== undefined && isOfAnother(subject, file);
  return (
    isOther ||
    state === 'missing' ||
    question?.kind === 'missing' ||
    question?.doubts.some((doubt) => doubt !== 'another-is-new') === true
  );
};

function nextMemory(
  subjects: readonly Subject[],
  before: FilesMemory,
  isOfAnother: IsOfAnother,
): FilesMemory {
  const scan = before.scan + 1;
  // Undo can bring back an artifact that is out of the model. In the meantime nobody
  // knows what comes to its place.
  const artifacts: Record<Id, LastSeen> = Object.fromEntries(
    Object.entries(before.artifacts).map(([id, last]) => [id, { ...last, lost: true }]),
  );
  const rejected: Record<Id, readonly RejectedFile[]> = {};
  for (const subject of subjects) {
    const { known, state, file } = subject;
    const last = before.artifacts[known.id];
    if (file && state !== 'unfinished') {
      const { fileId } = file;
      artifacts[known.id] = { seen: scan, ...(fileId !== undefined && { fileId }) };
      continue;
    }
    if (last && !hasLostIt(subject, isOfAnother)) artifacts[known.id] = last;
    if (subject.rejected.memory.length > 0) rejected[known.id] = subject.rejected.memory;
  }
  return { scan, artifacts, rejected };
}
