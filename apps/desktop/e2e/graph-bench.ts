// What the tests of the system graph have in common: finding boxes and lines,
// and doing with the pointer what a user does.

import type { Id } from '@platform/core/model';
import { fixedId, loadSampleProject } from '@platform/testing';
import type { App } from '@platform/ui';
import type { Locator } from 'playwright';
import { expect } from 'vitest';
import type { Showcase } from './showcase/open-showcase.ts';

export interface Place {
  readonly x: number;
  readonly y: number;
}

/** In the page: what window.ts lays there for the tests. */
type Page = typeof globalThis & { readonly app: App };

export class GraphBench {
  readonly showcase: Showcase;

  constructor(showcase: Showcase) {
    this.showcase = showcase;
  }

  get page() {
    return this.showcase.page;
  }

  get canvas(): Locator {
    return this.page.locator('.g-canvas');
  }

  /** The box of the object with this key or title. */
  box(name: string): Locator {
    const isKey = /^[A-Z]+-\d+$/.test(name);
    const attribute = isKey ? `[aria-label^="${name} "]` : `[aria-label$="${name}"]`;
    return this.page.locator(`.react-flow__node${attribute}`);
  }

  /** The line with this text in its name: "UART: ESP32 module – …" */
  line(name: string): Locator {
    return this.page.locator(`.react-flow__edge[aria-label*="${name}"]`);
  }

  async rect(place: Locator) {
    const found = await place.boundingBox();
    if (!found) throw new Error('Nothing to measure');
    return found;
  }

  async middle(place: Locator): Promise<Place> {
    const { x, y, width, height } = await this.rect(place);
    return { x: x + width / 2, y: y + height / 2 };
  }

  /** A place on the header of a frame that is neither its arrow nor its title. */
  async header(name: string): Promise<Place> {
    const { x, y, width } = await this.rect(this.box(name).locator('.g-sub__head'));
    return { x: x + width - 120, y: y + 12 };
  }

  /** A place where nothing else lies above this element, such as a line that crosses it. */
  async free(place: Locator): Promise<Place> {
    const { found, above } = await place.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const names = new Set<string>();
      // The middle first; a line can run along all of it.
      for (const down of [0.5, 0.2, 0.8]) {
        for (let across = 0.5; across < 0.95; across += 0.02) {
          const [x, y] = [left + width * across, top + height * down];
          const there = document.elementFromPoint(x, y);
          if (there && element.contains(there) && !there.closest('button')) {
            return { found: { x, y }, above: '' };
          }
          names.add(there?.getAttribute('class') ?? 'nothing');
        }
      }
      return {
        found: undefined,
        above: `${[...names].join(', ')} at ${[left, top, width, height].join(' ')}`,
      };
    });
    if (!found) throw new Error(`Something lies above it everywhere: ${above}`);
    return found;
  }

  /** Waits until nothing moves any more and the last command is answered. */
  async settled(): Promise<void> {
    await this.page.evaluate(async () => {
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      await frame();
      await frame();
      await Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => null)));
      await frame();
    });
    // The canvas glides for 220 ms.
    await this.page.waitForTimeout(260);
  }

  /** Presses, moves in small steps, and lets go. */
  async pull(from: Place, to: Place, atEnd?: () => Promise<void>): Promise<void> {
    const { mouse } = this.page;
    await mouse.move(from.x, from.y);
    await mouse.down();
    const steps = 8;
    for (let step = 1; step <= steps; step++) {
      await mouse.move(
        from.x + ((to.x - from.x) * step) / steps,
        from.y + ((to.y - from.y) * step) / steps,
      );
    }
    await atEnd?.();
    await mouse.up();
    await this.settled();
  }

  async press(keys: string): Promise<void> {
    await this.page.keyboard.press(keys);
    await this.settled();
  }

  /** The revision of the model, and what "Undo" would take back. */
  history(): Promise<{ readonly rev: number; readonly undo: string | undefined }> {
    return this.page.evaluate(() => {
      const state = (globalThis as Page).app.store.getState().session?.store.getState();
      const label = document.querySelector('.top-bar [aria-label^="Undo"]');
      return {
        rev: state?.rev ?? 0,
        undo: label?.getAttribute('aria-label')?.replace(/^Undo(: )?/, ''),
      };
    });
  }

  /** Everything the project holds, as its files have it: to compare before and after. */
  content(): Promise<string> {
    return this.page.evaluate(() => {
      const state = (globalThis as Page).app.store.getState().session?.store.getState();
      return JSON.stringify([state?.graph.objects(), state?.graph.links()]);
    });
  }

  idOf(key: string): Promise<Id> {
    return this.page.evaluate((name) => {
      const state = (globalThis as Page).app.store.getState().session?.store.getState();
      const [object] = state?.graph.objectsWithKey(name) ?? [];
      if (!object) throw new Error(`Nothing is called ${name}`);
      return object.id;
    }, key);
  }

  /** The key of the element that contains this one. */
  parentOf(key: string): Promise<string | undefined> {
    return this.page.evaluate((name) => {
      const graph = (globalThis as Page).app.store.getState().session?.store.getState().graph;
      const [object] = graph?.objectsWithKey(name) ?? [];
      const [parent] =
        graph?.neighbors(object?.id ?? '', { type: 'contains', direction: 'in' }) ?? [];
      return typeof parent?.key === 'string' ? parent.key : undefined;
    }, key);
  }

  selection(): Promise<readonly Id[]> {
    return this.page.evaluate(
      () => (globalThis as Page).app.store.getState().session?.store.getState().selection ?? [],
    );
  }

  /** As a finding or a table does it, with nothing of the graph involved. */
  async select(...keys: readonly string[]): Promise<void> {
    await this.selectIds(...(await Promise.all(keys.map((key) => this.idOf(key)))));
  }

  /** For what has no key, such as a note. */
  async selectIds(...ids: readonly Id[]): Promise<void> {
    await this.page.evaluate((all) => {
      (globalThis as Page).app.store.getState().session?.select(all);
    }, ids);
    await this.settled();
  }

  /** What "Show" at a finding does. */
  async show(...keys: readonly string[]): Promise<void> {
    const ids = await Promise.all(keys.map((key) => this.idOf(key)));
    await this.page.evaluate((all) => {
      (globalThis as Page).app.show(all);
    }, ids);
    await this.settled();
  }

  /** Whether there is a step that "Redo" would bring back. */
  canRedo(): Promise<boolean> {
    return this.page.evaluate(() => (globalThis as Page).app.actions.state('edit.redo').enabled);
  }

  /** Runs an action as the menu bar does it, from wherever the focus is. */
  async run(id: Parameters<App['actions']['run']>[0]): Promise<void> {
    await this.page.evaluate((action) => {
      (globalThis as Page).app.actions.run(action);
    }, id);
    await this.settled();
  }

  /** The same from the inspector: about all that is selected, also what the graph does not show. */
  async runBeside(id: Parameters<App['actions']['run']>[0]): Promise<void> {
    await this.page.evaluate((action) => {
      (globalThis as Page).app.actions.beside.run(action);
    }, id);
    await this.settled();
  }

  /** The id of the graph view that comes first. */
  viewId(): Promise<Id | undefined> {
    return this.page.evaluate(() => {
      const graph = (globalThis as Page).app.store.getState().session?.store.getState().graph;
      return graph
        ?.objects('view')
        .find((view) => JSON.stringify(view['props']).includes('"graph"'))?.id;
    });
  }

  /** What the first graph view stores for the object with this key. */
  async placeOf(key: string): Promise<object | undefined> {
    const [view, id] = [await this.viewId(), await this.idOf(key)];
    return this.page.evaluate(
      ([viewId, objectId]) => {
        const graph = (globalThis as Page).app.store.getState().session?.store.getState().graph;
        const props = graph?.object(viewId)?.['props'] as
          { readonly nodes?: Readonly<Record<string, object>> } | undefined;
        return props?.nodes?.[objectId];
      },
      [view ?? '', id] as const,
    );
  }

  /** Closes the project and opens it again, as after a new start. */
  async reopen(): Promise<void> {
    await this.page.evaluate(async () => {
      const { app } = globalThis as Page;
      const id = app.store.getState().session?.projectId ?? '';
      await app.closeProject();
      await app.openProject(id);
    });
    await this.page.locator('.react-flow__node').first().waitFor();
    await this.settled();
  }

  /** Runs a command as another part of the window would. */
  execute(name: string, input: unknown): Promise<void> {
    return this.page.evaluate(
      async ([command, content]) => {
        const { session } = (globalThis as Page).app.store.getState();
        const outcome = await session?.execute(command, JSON.parse(content) as never);
        if (outcome?.ok !== true) throw new Error(`${command} was refused`);
      },
      [name, JSON.stringify(input)] as const,
    );
  }

  /**
   * A gesture is one command and one entry for "Undo", called like this; and
   * "Undo" brings back what was there before. Leaves the gesture done.
   */
  async isOneStep(label: string, gesture: () => Promise<void>): Promise<void> {
    const before = { ...(await this.history()), content: await this.content() };
    await gesture();
    await this.settled();
    const after = { ...(await this.history()), content: await this.content() };
    expect(after).toMatchObject({ rev: before.rev + 1, undo: label });
    expect(after.content).not.toBe(before.content);
    await this.step('undo');
    expect(await this.content()).toBe(before.content);
    await this.step('redo');
    expect(await this.content()).toBe(after.content);
  }

  async step(kind: 'undo' | 'redo'): Promise<void> {
    await this.page.evaluate(
      (which) => (globalThis as Page).app.store.getState().session?.[which](),
      kind,
    );
    await this.settled();
  }
}

type Row = Readonly<Record<string, unknown>> & { readonly id: Id; readonly key?: string };

/**
 * The sample project with other places in its graph view, by the keys of the
 * objects, and with other properties of that view; `scope` is a key as well.
 */
export function sampleWithView(
  places: Readonly<Record<string, object>>,
  props: Readonly<Record<string, unknown>> = {},
) {
  const files = { ...loadSampleProject() };
  const rows = (name: string) =>
    (files[`data/${name}.jsonl`] ?? '')
      .trimEnd()
      .split('\n')
      .map((line) => JSON.parse(line) as Row);
  const ids = new Map(
    ['elements', 'interfaces', 'functions', 'requirements']
      .flatMap(rows)
      .map(({ key, id }) => [key, id]),
  );
  const nodes = Object.fromEntries(
    Object.entries(places)
      .map(([key, place]) => [ids.get(key) ?? key, place] as const)
      .toSorted(([a], [b]) => (a < b ? -1 : 1)),
  );
  const part = ids.get(props['scope'] as string);
  const scope = part === undefined ? {} : { scope: part };
  const views = rows('views').map((view) => {
    const { kind } = view['props'] as { readonly kind: string };
    // Older than what the showcase creates, as in a real project.
    return kind === 'graph'
      ? { ...view, id: fixedId(0), props: { kind, nodes, ...props, ...scope } }
      : view;
  });
  files['data/views.jsonl'] = `${views.map((view) => JSON.stringify(view)).join('\n')}\n`;
  return { files };
}

/** An arrangement like the one of the pattern (docs/design/muster/03-systemgraph.html). */
export const likeThePattern: Readonly<Record<string, object>> = {
  'EL-001': { x: 0, y: 0 },
  'EL-021': { x: 336, y: 48 },
  'EL-022': { x: 640, y: 48 },
  'EL-002': { x: 16, y: 136 },
  'EL-007': { x: 16, y: 48 },
  'EL-003': { x: 320, y: 48 },
  'EL-008': { x: 16, y: 152 },
  'EL-004': { x: 320, y: 152 },
  'EL-009': { x: 16, y: 256 },
  'EL-006': { x: 320, y: 256 },
  'EL-011': { x: 16, y: 360 },
  'EL-005': { x: 320, y: 360 },
  'EL-010': { x: 16, y: 464 },
  'EL-012': { x: 320, y: 464 },
  'EL-013': { x: 736, y: 136 },
  'EL-014': { x: 16, y: 48 },
  'EL-015': { x: 16, y: 152 },
  'EL-018': { x: 736, y: 416, collapsed: true },
  'EL-016': { x: 736, y: 528 },
  'EL-017': { x: 736, y: 616 },
  'IF-001': { x: 640, y: 320 },
  'IF-002': { x: 640, y: 368 },
  'IF-011': { x: 640, y: 416 },
  'IF-009': { x: 640, y: 584 },
  'IF-013': { x: 688, y: 480 },
};
