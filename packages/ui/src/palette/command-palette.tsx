import {
  descriptionOf,
  keyOf,
  titleOf,
  type GraphReader,
  type ModelObject,
} from '@platform/core/model';
import type { SearchHit } from '@platform/protocol';
import { actionTexts, foundTitle, paletteTexts } from '@platform/texts';
import { Dialog as Radix } from 'radix-ui';
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useStore } from 'zustand';
import { NewObjectActions } from '../actions/new-object.tsx';
import {
  canShowInGraph,
  CopyKeyAction,
  LinkToAction,
  openObjects,
  showInGraph,
} from '../actions/object-actions.tsx';
import { shortcutText } from '../actions/shortcuts.ts';
import { Kbd } from '../components/kbd.tsx';
import { OverlayRootProvider } from '../components/overlay-root.ts';
import { objectIcon } from '../components/object-ref.tsx';
import { ReferenceMenu } from '../context-menu/reference-menu.tsx';
import { Icon } from '../icons/icon.tsx';
import type { App } from '../state/app.ts';
import { useAction, useApp, useAppState } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { CommandList, type ListGroup } from './command-list.tsx';
import { isOnField, useFocusMemory, type FocusBefore } from './focus-memory.ts';
import {
  commandEntries,
  createEntries,
  findEntries,
  goToEntries,
  type PaletteEntry,
} from './palette-entries.ts';
import { BEFORE_IN_TITLE, excerptOf, hintOf, useSearch } from './search.ts';

/** Always there: "Search or run a command", and what works with any object. */
export function CommandPalette() {
  const session = useAppState((state) => state.session);
  const focusNow = useFocusMemory();
  const [isOpen, setIsOpen] = useState(false);
  const [before, setBefore] = useState<FocusBefore>();
  /** What was picked. It runs once the focus is back. */
  const picked = useRef<() => void>(undefined);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useAction('go.search', {
    run: () => {
      if (!isOpen) setBefore(focusNow());
      // It was opened again before what was picked could run.
      picked.current = undefined;
      setIsOpen(!isOpen);
    },
  });
  return (
    <>
      {session && (
        <>
          <NewObjectActions />
          <CopyKeyAction />
          <LinkToAction />
        </>
      )}
      <Radix.Root open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <Radix.Portal>
          <Radix.Content
            ref={setRoot}
            className="palette"
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              root?.querySelector('input')?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              // A click elsewhere, or a shortcut, has already moved the focus. The
              // field in the top bar only took it to close the palette.
              const { activeElement } = document;
              const isFree = !activeElement || activeElement === document.body;
              const isHere = root?.contains(activeElement) ?? false;
              if (isFree || isHere || isOnField(activeElement)) before?.giveBack();
              const run = picked.current;
              picked.current = undefined;
              if (run) window.setTimeout(run);
            }}
            onPointerDownOutside={(event) => {
              // The field in the top bar closes it by itself.
              if (isOnField(event.target)) event.preventDefault();
            }}
            onFocusOutside={(event) => {
              if (isOnField(event.target)) event.preventDefault();
            }}
          >
            <Radix.Title hidden>{actionTexts['go.search']}</Radix.Title>
            {/* The context menu of a hit lies above the palette, so it hangs in it. */}
            <OverlayRootProvider value={root}>
              <Palette
                session={session}
                reach={before?.reach ?? null}
                onRun={(run) => {
                  picked.current = run;
                  setIsOpen(false);
                }}
              />
            </OverlayRootProvider>
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>
    </>
  );
}

/** In each group stands no more than this; typing on narrows it down (8.19). */
const MOST = 5;

/** What Enter does with an entry, and what it does with the main key. */
interface Behavior {
  readonly run: () => void;
  readonly runMain?: (() => void) | undefined;
  /** It comes from the search, so it can belong to an older text. */
  readonly isFound?: boolean;
}

interface PaletteProps {
  readonly session: Session | undefined;
  readonly reach: Element | null;
  readonly onRun: (run: () => void) => void;
}

function Palette({ session, reach, onRun }: PaletteProps) {
  const app = useApp();
  // The entries follow the registry.
  useStore(app.actions.store);
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<{ readonly list: string; readonly id: string }>();
  const found = useSearch(session, text, MOST);
  const wanted = text.trim();
  const isUpToDate = session === undefined || found.text === wanted;

  const goTo = session ? goToEntries(app, session) : [];
  const create = session ? createEntries(app, session) : [];
  const commands = commandEntries(app, reach);
  const behaviors = new Map<string, Behavior>();
  const groups: ListGroup[] = [];
  const add = (title: string, entries: readonly (readonly [PaletteEntry, ReactNode])[]) => {
    if (entries.length === 0) return;
    // The same action can stand in two groups.
    const idOf = (entry: PaletteEntry) => `${title} ${entry.id}`;
    for (const [entry] of entries) behaviors.set(idOf(entry), { run: entry.run });
    groups.push({
      title,
      entries: entries.map(([entry, label]) => ({
        id: idOf(entry),
        disabled: entry.disabled ?? false,
        checked: entry.checked,
        content: <EntryContent entry={entry} label={label} />,
      })),
    });
  };
  const plain = (entry: PaletteEntry) => [entry, entry.label] as const;
  if (wanted === '') {
    add(paletteTexts.goTo, goTo.map(plain));
    add(paletteTexts.create, create.map(plain));
    add(paletteTexts.commands, commands.map(plain));
  } else {
    add(
      paletteTexts.commands,
      findEntries([...goTo, ...create, ...commands], wanted, MOST).map(({ entry, start }) => [
        entry,
        <Marked key="label" text={entry.label} start={start} length={wanted.length} />,
      ]),
    );
    if (session) {
      const { graph } = session.store.getState().visible;
      for (const { type, hits } of found.groups) {
        const there = hits.flatMap((hit) => {
          const object = graph.object(hit.id);
          return object ? [{ hit, object }] : [];
        });
        if (there.length === 0) continue;
        for (const { object } of there) {
          behaviors.set(object.id, foundBehavior(app, session, object));
        }
        groups.push({
          title: foundTitle(type),
          entries: there.map(({ hit, object }) => ({
            id: object.id,
            object: object.id,
            content: <HitContent graph={graph} hit={hit} object={object} />,
          })),
        });
      }
    }
  }

  // The first one is marked until the user moves on; another list starts anew.
  const list = `${wanted}\n${found.text}`;
  const usable = groups.flatMap(({ entries }) => entries.filter(({ disabled }) => !disabled));
  const isThere = chosen?.list === list && usable.some(({ id }) => id === chosen.id);
  const marked = isThere ? chosen.id : usable[0]?.id;

  const pick = (id: string | undefined, isMain: boolean) => {
    const behavior = id === undefined ? undefined : behaviors.get(id);
    const run = isMain && behavior?.isFound ? behavior.runMain : behavior?.run;
    if (run) onRun(run);
  };
  /** Enter came before the answer: it means what is about to be found. */
  const waiting = useRef<{ readonly text: string; readonly isMain: boolean }>(undefined);
  const latest = useRef({ pick, marked });
  useEffect(() => {
    latest.current = { pick, marked };
  });
  useEffect(() => {
    const { current } = waiting;
    if (!current || !isUpToDate) return;
    waiting.current = undefined;
    if (current.text === wanted) latest.current.pick(latest.current.marked, current.isMain);
  }, [isUpToDate, wanted]);

  const key = (name: string) => <Kbd>{shortcutText(name, app.system)}</Kbd>;
  const hasHits = groups.some(({ entries }) =>
    entries.some(({ id }) => behaviors.get(id)?.isFound),
  );
  const commandList = (
    <CommandList
      label={paletteTexts.title}
      placeholder={actionTexts['go.search']}
      text={text}
      onText={setText}
      groups={groups}
      marked={marked}
      onMark={(id) => {
        setChosen({ list, id });
      }}
      onPick={pick}
      onEnter={(isMain) => {
        const isOld = marked === undefined || behaviors.get(marked)?.isFound === true;
        if (isOld && !isUpToDate) waiting.current = { text: wanted, isMain };
        else pick(marked, isMain);
      }}
      empty={isUpToDate ? paletteTexts.noResults(wanted) : undefined}
      foot={
        hasHits ? (
          <>
            <Hint keys={[key('Enter')]} text={paletteTexts.open} />
            <Hint keys={[key('Mod+Enter')]} text={paletteTexts.showInGraph} />
          </>
        ) : (
          <>
            <Hint
              keys={[<Kbd key="up">↑</Kbd>, <Kbd key="down">↓</Kbd>]}
              text={paletteTexts.move}
            />
            <Hint keys={[key('Enter')]} text={paletteTexts.run} />
            <Hint keys={[<Kbd key="esc">{paletteTexts.escape}</Kbd>]} text={paletteTexts.close} />
          </>
        )
      }
    />
  );
  // Without a project, there is no object either.
  if (!session) return commandList;
  return <ReferenceMenu carryOut={onRun}>{commandList}</ReferenceMenu>;
}

function foundBehavior(app: App, session: Session, object: ModelObject): Behavior {
  const { id } = object;
  return {
    isFound: true,
    run: () => {
      openObjects(app, session, [id]);
    },
    // A note has no place in the graph; then the key does nothing.
    runMain: canShowInGraph(app, session, id)
      ? () => {
          showInGraph(app, session, id);
        }
      : undefined,
  };
}

function Hint({ keys, text }: { readonly keys: readonly ReactNode[]; readonly text: string }) {
  return (
    <span className="palette__hint">
      {keys.map((one, index) => (
        <Fragment key={index}>{one}</Fragment>
      ))}
      {text}
    </span>
  );
}

interface EntryContentProps {
  readonly entry: PaletteEntry;
  readonly label: ReactNode;
}

function EntryContent({ entry, label }: EntryContentProps) {
  const { icon, checked, shortcut } = entry;
  return (
    <>
      <Icon name={checked ? 'check' : icon} />
      <span className="shortened">{label}</span>
      {shortcut !== undefined && <Kbd>{shortcut}</Kbd>}
    </>
  );
}

interface HitContentProps {
  readonly graph: GraphReader;
  readonly hit: SearchHit;
  readonly object: ModelObject;
}

/** Looks like a reference to the object everywhere, with the found part marked. */
function HitContent({ graph, hit, object }: HitContentProps) {
  const matchIn = (field: string) => hit.matches.find((match) => match.field === field);
  const key = keyOf(object);
  const title = titleOf(object) ?? '';
  const inTitle = matchIn('title');
  const inDescription = matchIn('key') || inTitle ? undefined : matchIn('description');
  const excerpt = useMemo(
    () =>
      inDescription &&
      excerptOf(descriptionOf(object) ?? '', inDescription.start, inDescription.length),
    [object, inDescription],
  );
  return (
    <>
      <Icon name={objectIcon(object)} />
      {key !== undefined && (
        <span className="key">
          <Marked text={key} {...matchIn('key')} />
        </span>
      )}
      {inTitle ? (
        <TitleWithMatch
          // Measured anew for everything else that is found.
          key={`${String(inTitle.start)} ${String(inTitle.length)} ${title}`}
          title={title}
          start={inTitle.start}
          length={inTitle.length}
        />
      ) : (
        <span className="palette__title shortened">{title}</span>
      )}
      {excerpt && (
        // What was found is always to be seen: first what stands behind it gives
        // way, then the title.
        <>
          <span className="palette__excerpt">
            <Marked {...excerpt} text={excerpt.text.slice(0, excerpt.start + excerpt.length)} />
          </span>
          <span className="palette__rest">
            {excerpt.text.slice(excerpt.start + excerpt.length)}
          </span>
        </>
      )}
      <span className="palette__place">{hintOf(graph, object)}</span>
    </>
  );
}

interface TitleWithMatchProps {
  readonly title: string;
  readonly start: number;
  readonly length: number;
}

/**
 * The title with the found part in it. If the row would cut that part off, the
 * title begins shortly before it (docs/design.md, 8.19).
 */
function TitleWithMatch({ title, start, length }: TitleWithMatchProps) {
  const element = useRef<HTMLSpanElement>(null);
  const [isLate, setIsLate] = useState(false);
  // Before anybody sees it: only the drawn row tells what has room.
  useLayoutEffect(() => {
    const { current } = element;
    const match = current?.querySelector('.match');
    if (!current || !match || current.scrollWidth <= current.clientWidth) return;
    // The "…" at the end takes room as well, never more than its font is high.
    const sign = Number.parseFloat(getComputedStyle(current).fontSize);
    const end = current.getBoundingClientRect().right - sign;
    setIsLate(match.getBoundingClientRect().right > end);
  }, []);
  return (
    <span ref={element} className="palette__title shortened">
      <Marked
        {...(isLate
          ? excerptOf(title, start, length, BEFORE_IN_TITLE)
          : { text: title, start, length })}
      />
    </span>
  );
}

interface MarkedProps {
  readonly text: string;
  /** Without a place, nothing was found in this text. */
  readonly start?: number;
  readonly length?: number;
}

function Marked({ text, start = 0, length = 0 }: MarkedProps) {
  if (length === 0) return text;
  return (
    <>
      {text.slice(0, start)}
      <mark className="match">{text.slice(start, start + length)}</mark>
      {text.slice(start + length)}
    </>
  );
}
