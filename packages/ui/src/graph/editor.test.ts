// @vitest-environment jsdom
// The name of a new interface: what is typed before its field is there, and that
// this ends whatever happens. Everything else about the editor is tested at the
// real window (apps/desktop/e2e, graph*.test.ts).

import { readProject, type Graph, type Id } from '@platform/core/model';
import { createGraphProject, loadSampleProject, referenceSchema } from '@platform/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStore } from 'zustand/vanilla';
import type { Outcome, Session } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { holdKeys } from './early-keys.ts';
import { createGraphEditor, type GraphEditor } from './editor.ts';
import { isComplete, routeLines } from './routes.ts';
import type { StructureCommands } from './steps.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error('The sample project cannot be read');
const { graph } = read;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const option = { kind: 'interface', source: idOf('EL-012'), target: idOf('EL-010') } as const;

const commands: StructureCommands = {
  create: () => ({ name: 'create', input: {} }),
  move: () => ({ name: 'move', input: {} }),
  remove: () => ({ name: 'remove', input: {} }),
  connect: () => ({ name: 'connect', input: {} }),
};

let editor: GraphEditor | undefined;
afterEach(() => {
  editor?.endEarlyKeys();
  editor?.dispose();
  vi.useRealTimers();
});

function start(
  execute: Session['execute'],
  own: Partial<StructureCommands> = {},
  of: Graph = graph,
): GraphEditor {
  const visible = { graph: of };
  const store = createStore(() => ({ visible, selection: [] as readonly Id[] }));
  const session = {
    store,
    select: (selection: readonly Id[]) => {
      store.setState({ selection });
    },
    execute,
  } as unknown as Session;
  const made = createGraphEditor({
    session,
    commands: { ...commands, ...own },
    interfaces: { type: 'interface', ends: 'connects' },
    layers: () => [],
    arranger: { arrange: () => Promise.resolve({ kind: 'canceled' }), cancel: () => undefined },
  });
  made.attach({
    show: () => Promise.resolve(),
    fit: () => undefined,
    focus: () => undefined,
    holdKeys,
  });
  editor = made;
  return made;
}
/** Whether somebody keeps the key for himself. */
const isHeld = (key: string): boolean => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.body.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('what is typed while a new interface is made', () => {
  it('is there for its name', async () => {
    const made = start(() =>
      Promise.resolve({ ok: true, result: { id: idOf('IF-001') } } as unknown as Outcome),
    );
    const work = made.pickOption(option);
    expect(isHeld('a')).toBe(true);
    await work;
    expect(made.store.getState().naming?.id).toBe(idOf('IF-001'));
    expect(made.earlyKeys()).toBe('a');
  });

  it('means the graph again at once if the step cannot be made at all', async () => {
    vi.useFakeTimers();
    const made = start(() => new Promise(() => undefined), {
      connect: () => {
        throw new Error('No such command');
      },
    });
    await expect(made.pickOption(option)).rejects.toThrow('No such command');
    // Two pictures later, long before the time is over.
    vi.advanceTimersByTime(tokens['motion.delay.waiting'] / 10);
    expect(isHeld('a')).toBe(false);
    expect(made.earlyKeys()).toBe('');
  });

  it('means the graph again after a while if no answer comes, and is in no later name', async () => {
    vi.useFakeTimers();
    let answer: (outcome: Outcome) => void = () => undefined;
    const made = start(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );
    const work = made.pickOption(option);
    expect(isHeld('a')).toBe(true);
    vi.advanceTimersByTime(tokens['motion.delay.waiting']);
    expect(isHeld(' ')).toBe(false);
    made.startNaming(idOf('EL-003'));
    expect(made.earlyKeys()).toBe('');
    made.cancelNaming();
    // The answer comes after all.
    answer({ ok: true, result: { id: idOf('IF-001') } } as unknown as Outcome);
    await work;
    expect(made.store.getState().naming?.id).toBe(idOf('IF-001'));
    expect(made.earlyKeys()).toBe('');
  });

  it('is for its own name if a second one is made before the first is answered', async () => {
    vi.useFakeTimers();
    const answers: ((outcome: Outcome) => void)[] = [];
    const made = start(() => new Promise((resolve) => answers.push(resolve)));
    const answer = (index: number, key: string) => {
      answers[index]?.({ ok: true, result: { id: idOf(key) } } as unknown as Outcome);
    };
    const first = made.pickOption(option);
    expect(isHeld('a')).toBe(true);
    // The first one gets no answer for so long that its time is over.
    vi.advanceTimersByTime(tokens['motion.delay.waiting']);
    const second = made.pickOption(option);
    expect(isHeld('b')).toBe(true);
    answer(0, 'IF-001');
    await first;
    expect(made.store.getState().naming?.id).toBe(idOf('IF-001'));
    expect(made.earlyKeys()).toBe('');
    // Neither its field nor its end takes anything from the second one.
    made.endEarlyKeys();
    vi.advanceTimersByTime(100);
    expect(isHeld('c')).toBe(true);
    answer(1, 'IF-002');
    await second;
    expect(made.store.getState().naming?.id).toBe(idOf('IF-002'));
    expect(made.earlyKeys()).toBe('bc');
  });

  it('is for the one that was picked last, also while the first is still waited for', async () => {
    const answers: ((outcome: Outcome) => void)[] = [];
    const made = start(() => new Promise((resolve) => answers.push(resolve)));
    const first = made.pickOption(option);
    expect(isHeld('a')).toBe(true);
    made.holdKeys();
    const second = made.pickOption(option);
    expect(isHeld('b')).toBe(true);
    for (const [index, key] of ['IF-001', 'IF-002'].entries()) {
      answers[index]?.({ ok: true, result: { id: idOf(key) } } as unknown as Outcome);
      await (index === 0 ? first : second);
      expect(made.earlyKeys()).toBe(index === 0 ? '' : 'b');
    }
  });
});

describe('a graph with more lines than can be looked at in one moment', () => {
  const nothing = () => Promise.resolve({ ok: true } as unknown as Outcome);

  it('is there at once, and the lines that are left follow', () => {
    vi.useFakeTimers();
    const big = createGraphProject({ elements: 1500 });
    const made = start(nothing, {}, big);
    const { structure, placement, routes } = made.store.getState();
    expect(routes.size).toBe(structure.lines.length);
    expect(isComplete(routes)).toBe(false);
    vi.runAllTimers();
    const now = made.store.getState().routes;
    expect(isComplete(now)).toBe(true);
    const all = routeLines(structure, placement);
    for (const [id, { path }] of now) expect(path).toBe(all.get(id)?.path);
  });

  it('waits with them while a box is pulled, and goes on afterwards', async () => {
    vi.useFakeTimers();
    const big = createGraphProject({ elements: 1500 });
    const made = start(nothing, {}, big);
    const box = big.objectsWithKey('EL-900')[0]?.id ?? '';
    const at = made.store.getState().placement.onCanvas.get(box) ?? { x: 0, y: 0 };
    made.drag(box, new Map([[box, { x: at.x + 80, y: at.y }]]), at);
    vi.advanceTimersByTime(1000);
    expect(isComplete(made.store.getState().routes)).toBe(false);
    await made.drop();
    vi.runAllTimers();
    expect(isComplete(made.store.getState().routes)).toBe(true);
  });
});
