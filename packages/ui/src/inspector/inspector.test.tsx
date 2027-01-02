// @vitest-environment jsdom
// The inspector against the stand-in service (AP8). Sizes, pictures, the policy
// for content and real keys: apps/desktop/e2e/inspector.test.ts.

import {
  composeSchema,
  keyOf,
  propsOf,
  titleOf,
  type Finding,
  type GraphReader,
  type JsonObject,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import type { ModuleUi } from '@platform/extension-api/ui';
import {
  createChannelPair,
  createStandInService,
  loadSampleWithoutFiles,
  referenceContributions,
} from '@platform/testing';
import type { CommandError } from '@platform/protocol';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { fieldsOf, valueAt, type Field } from '../fields/field.ts';
import { createApp, type App } from '../state/app.ts';
import { AppProvider, SessionProvider } from '../state/context.ts';
import { completeBrowser } from '../test-browser.ts';
import { Inspector } from '../window/inspector.tsx';
import { LinkedObjectsSection, NotesSection } from './index.ts';

/** The model of the project that is open now. */
let shown: GraphReader | undefined;
/** What the modules add. The package "ui" does not know them, not even in a test. */
const types = ['element', 'function', 'interface', 'requirement', 'note'];
const moduleUis: readonly ModuleUi[] = [
  {
    id: 'architecture',
    links: [
      {
        relation: 'contains',
        direction: 'in',
        order: 1,
        // The real command belongs to the module; these two do the same in one step.
        move: (object, other) => {
          const links = shown?.linksOf(object, { type: 'contains', direction: 'in' }) ?? [];
          const into = { type: 'contains', source: other, target: object };
          return {
            name: 'batch',
            input: {
              commands: [
                { name: 'link.delete', input: { ids: links.map(({ id }) => id) } },
                ...(other === null ? [] : [{ name: 'link.create', input: into }]),
              ],
            },
          };
        },
      },
      { relation: 'contains', direction: 'out', order: 2 },
      {
        relation: 'connects',
        direction: 'out',
        order: 3,
        wantedBy: ['interface'],
        detail: 'props.role',
      },
      { relation: 'connects', direction: 'in', order: 4, detail: 'props.role' },
      { relation: 'runs-on', direction: 'out', order: 5 },
      { relation: 'runs-on', direction: 'in', order: 6 },
      { relation: 'realizes', direction: 'out', order: 7 },
      { relation: 'realizes', direction: 'in', order: 8, wantedBy: ['function'] },
    ],
    states: [{ rule: 'probe.few-ends', tone: 'attention', icon: 'warning', word: 'Incomplete' }],
    suggestions: [
      { type: 'element', path: 'props.label', values: ['System', 'Assembly', 'Component'] },
      { type: 'connects', path: 'props.role', values: ['source', 'sink'] },
    ],
  },
  {
    id: 'kernel',
    // As if every object could be seen in the active view: then a step back selects nothing.
    pages: [{ id: 'all', title: { key: 'page.elements' }, icon: 'view-table', shows: types }],
    inspector: [
      {
        id: 'notes',
        title: { key: 'page.notes' },
        order: 1000,
        content: ({ object }) => (
          <NotesSection object={object} relation="concerns" date="props.date" create={writeNote} />
        ),
      },
    ],
  },
  {
    id: 'requirements',
    links: [
      { relation: 'satisfies', direction: 'in', order: 9, wantedBy: ['requirement'] },
      { relation: 'derives-from', direction: 'out', order: 10, wantedBy: ['requirement'] },
      { relation: 'satisfies', direction: 'out', order: 11 },
    ],
    inspector: [
      {
        id: 'satisfied',
        title: { key: 'page.requirements' },
        order: 1,
        types: ['element', 'function'],
        content: ({ object }) => (
          <LinkedObjectsSection
            object={object}
            relation="satisfies"
            direction="out"
            detail="status"
          />
        ),
      },
    ],
  },
];
const writeNote = (text: string, about: string) => ({
  name: 'batch',
  input: {
    commands: [
      { name: 'object.create', input: { id: '$new:note', type: 'note', title: text } },
      { name: 'link.create', input: { type: 'concerns', source: '$new:note', target: about } },
    ],
  },
});

/** The schema of the stage, and fields that no code of the user interface knows. */
const contributions = [
  ...referenceContributions,
  {
    id: 'probe',
    kind: 'core',
    // A type of a later stage.
    types: [
      {
        id: 'gadget',
        module: 'probe',
        file: 'gadgets',
        keyPrefix: 'GA',
        linkable: true,
        props: {},
      },
    ],
    extendTypes: [
      {
        type: 'function',
        props: {
          voltage: { type: 'integer', min: 0 },
          grade: { type: 'enum', values: ['a', 'b'] },
          part: { type: 'ref', to: ['element'] },
          isDone: { type: 'boolean' },
        },
      },
    ],
  },
] as const;
const composed = composeSchema(contributions);
if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
const { schema } = composed;
const moduleModels = contributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

/** The rules of the module "architecture", as far as the head shows them. */
const rules = [
  {
    id: 'probe.few-ends',
    evaluate: (graph: { objects(type: string): readonly ModelObject[] } & GraphLinks): Finding[] =>
      graph
        .objects('interface')
        .filter(({ id }) => graph.linksOf(id, { type: 'connects' }).length < 2)
        .map(({ id }) => ({
          rule: 'probe.few-ends',
          severity: 'warning',
          objects: [id],
          message: { key: 'finding.interface-ends', params: { count: 1 } },
        })),
  },
];
interface GraphLinks {
  linksOf(id: string, filter: { type: string }): readonly unknown[];
}

let ends: (() => void)[] = [];

/** `change` edits the lines of the data files before the project is opened. */
async function start(select: string, change?: Changes) {
  const files = change ? changed(loadSampleWithoutFiles(), change) : loadSampleWithoutFiles();
  const service = createStandInService({
    schema,
    projects: [{ files }],
    rules,
  });
  const pair = createChannelPair();
  ends.push(() => {
    pair.close();
  });
  service.serve(pair.service);
  const app = createApp({
    channel: pair.client,
    shell: {
      setAppearance: vi.fn(),
      reportMenu: vi.fn(),
      run: vi.fn(),
      copyKey: vi.fn(),
      onAppearance: vi.fn(),
      onAction: vi.fn(),
    },
    system: 'windows',
    moduleUis,
    moduleModels,
  });
  await open(app);
  shown = state(app).graph;
  session(app).store.subscribe(({ graph }) => {
    shown = graph;
  });
  app.openPage('all');
  const view = render(<Panel app={app} />);
  const go = (...keys: readonly string[]) => {
    act(() => {
      session(app).select(keys.map((key) => byKey(app, key).id));
    });
  };
  go(select);
  return { app, service, go, view, user: userEvent.setup() };
}

function Panel({ app }: { readonly app: App }) {
  const { session: opened } = app.store.getState();
  if (!opened) return null;
  return (
    <AppProvider value={app}>
      <TooltipProvider>
        <SessionProvider value={opened}>
          <Inspector />
          <button type="button">{'elsewhere'}</button>
        </SessionProvider>
      </TooltipProvider>
    </AppProvider>
  );
}

async function open(app: App) {
  const list = await app.client.call('projects.list', null);
  const opened = await app.openProject((list.ok && list.result[0]?.id) || '');
  if (!opened.ok) throw new Error(opened.error.message.key);
}

type Line = Record<string, JsonValue>;
const textOf = (one: JsonValue | undefined): string => (typeof one === 'string' ? one : '');
type Changes = Readonly<Record<string, (line: Line) => Line>>;
/** By the key of the object. */
function changed(files: Readonly<Record<string, string>>, changes: Changes) {
  return Object.fromEntries(
    Object.entries(files).map(([name, content]) => [
      name,
      name.endsWith('.jsonl')
        ? content
            .split('\n')
            .map((text) => {
              const line = text === '' ? {} : (JSON.parse(text) as Line);
              const change = changes[textOf(line['key'] ?? line['id'])];
              return change ? JSON.stringify(change(line)) : text;
            })
            .join('\n')
        : content,
    ]),
  );
}
const withProps =
  (props: JsonObject) =>
  (line: Line): Line => ({ ...line, props: { ...(line['props'] as JsonObject), ...props } });

const session = (app: App) => {
  const { session: opened } = app.store.getState();
  if (!opened) throw new Error('No project is open');
  return opened;
};
const state = (app: App) => session(app).store.getState();
const byKey = (app: App, key: string): ModelObject => {
  const [found] = state(app).graph.objectsWithKey(key);
  if (!found) throw new Error(`No ${key}`);
  return found;
};
const execute = (app: App, name: string, input: JsonObject) =>
  act(async () => {
    const outcome = await session(app).execute(name, input);
    if (!outcome.ok) throw new Error(JSON.stringify(outcome.error));
  });
const undo = (app: App) => act(() => session(app).undo());
const undoText = (app: App) => {
  const { undo: step } = state(app);
  return step.can ? step.label : undefined;
};
const toasts = (app: App) => app.messages.store.getState().toasts.map(({ text }) => text);

/** The row of a field by its label. */
const row = (name: string): HTMLElement => {
  const label = [...document.querySelectorAll('.prop__label')].find(
    ({ textContent }) => textContent === name,
  );
  const found = label?.closest<HTMLElement>('.prop');
  if (!found) throw new Error(`No field ${name}`);
  return found;
};
const labels = () =>
  [...document.querySelectorAll('.prop__label')].map(({ textContent }) => textContent);
const value = (name: string): HTMLElement => {
  const found = row(name).querySelector<HTMLElement>('.prop__value');
  if (!found) throw new Error(`No value ${name}`);
  return found;
};
const below = (name: string) => row(name).querySelector('.prop__below')?.textContent;
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 3 }).textContent;
const section = (name: string): HTMLElement => {
  const head = [...document.querySelectorAll('.section__title')].find(
    ({ textContent }) => textContent === name,
  );
  const found = head?.closest<HTMLElement>('.section');
  if (!found) throw new Error(`No section ${name}`);
  return found;
};
const heads = () =>
  [...document.querySelectorAll<HTMLElement>('.section__toggle')].map(
    (one) =>
      `${one.getAttribute('aria-expanded') === 'true' ? '-' : '+'} ${one.textContent.trim()}`,
  );
const group = (name: string) => screen.getByRole('group', { name });
const groups = () =>
  [...document.querySelectorAll('.link-group__head')].map(({ textContent }) => textContent);
const linkRows = (within_: HTMLElement) =>
  [...within_.querySelectorAll('.link-row')].map(({ textContent }) => textContent);
/** An entry of the open menu. */
const entry = (name: string) =>
  waitFor(() => {
    const found = [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find(
      ({ firstElementChild, textContent }) =>
        [...(firstElementChild?.parentElement?.querySelectorAll('.menu__text') ?? [])].some(
          (text) => text.textContent === name,
        ) || textContent === name,
    );
    if (!found) throw new Error(`No entry ${name}`);
    return found;
  });

/**
 * Long texts are pasted: without a real browser, the editor for Markdown does
 * not get along with letters that come faster than it draws. Typing is tested
 * in the real window.
 */
const ALL = '{Control>}a{/Control}';
const TAKE_OVER = '{Control>}{Enter}{/Control}';

beforeAll(() => {
  completeBrowser();
  // Without a layout, no row of a list would be in sight, and no letter has a place.
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(260);
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
});
afterEach(() => {
  cleanup();
  for (const end of ends) end();
  ends = [];
});

describe('the head (11.1)', () => {
  it('has the key and the title, which a click makes a field', async () => {
    const { app, user } = await start('EL-018');
    expect(document.querySelector('.insp-head .key')?.textContent).toBe('EL-018');
    expect(title()).toBe('Enclosure');
    await user.click(button('Enclosure'));
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Title' }).value).toBe(
      'Enclosure',
    );
    await user.keyboard('Case{Enter}');
    await waitFor(() => {
      expect(title()).toBe('Case');
    });
    expect(document.activeElement).toBe(button('Case'));
    expect(undoText(app)).toEqual({ key: 'command.object.rename', params: { type: 'element' } });
    await undo(app);
    expect(title()).toBe('Enclosure');
  });

  it('says at the title why it was refused, and Escape brings the old one back', async () => {
    const { user } = await start('EL-018');
    await user.click(button('Enclosure'));
    await user.keyboard('{Backspace}{Enter}');
    expect(await screen.findByText('A title is required.')).toBeTruthy();
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
    await user.keyboard('{Escape}');
    expect(title()).toBe('Enclosure');
    expect(screen.queryByText('A title is required.')).toBeNull();
  });

  it('shows the state that a rule of a module has found', async () => {
    const { app } = await start('EL-018');
    const { graph } = state(app);
    const endsOf = ({ id }: ModelObject) => graph.linksOf(id, { type: 'connects' });
    const wire = graph.objects('interface').find((one) => endsOf(one).length === 2);
    if (!wire) throw new Error('No interface with two ends');
    act(() => {
      session(app).select([wire.id]);
    });
    const shown = () => document.querySelector('.insp-head .status')?.textContent;
    expect(shown()).toBeUndefined();
    await execute(app, 'link.delete', { ids: [endsOf(wire)[0]?.id ?? ''] });
    await waitFor(() => {
      expect(shown()).toBe('Incomplete');
    });
  });

  it('offers the actions of the object, switched off as long as nobody registers them', async () => {
    const { app, user } = await start('EL-018');
    const entries = () =>
      [...document.querySelectorAll('[role="menuitem"]')].map(
        (one) =>
          `${one.getAttribute('aria-disabled') === 'true' ? '(off) ' : ''}${one.querySelector('.menu__text')?.textContent ?? ''}`,
      );
    await user.click(button('More actions'));
    await entry('Delete');
    expect(entries()).toEqual([
      'Link to',
      '(off) Show in graph',
      'Rename',
      '(off) Copy key',
      '(off) Delete',
    ]);
    const run = vi.fn();
    act(() => void app.actions.register('object.delete', { run }));
    expect(entries().at(-1)).toBe('Delete');
    await user.click(await entry('Delete'));
    await waitFor(() => {
      expect(run).toHaveBeenCalledOnce();
    });
    await user.click(button('More actions'));
    await user.click(await entry('Rename'));
    expect(await screen.findByRole('textbox', { name: 'Title' })).toBeTruthy();
  });
});

describe('the properties (11.2 to 11.4)', () => {
  it('are the fields of the schema in the order of 17.4, the description last', async () => {
    const { go } = await start('EL-018');
    expect(labels()).toEqual([
      ...['Label', 'Disciplines', 'Phase', 'Quantity', 'Manufacturer', 'Model', 'Part number'],
      ...['Mass', 'Power', 'Cost', 'Description'],
    ]);
    expect(value('Label').textContent).toBe('Assembly');
    expect(value('Quantity').textContent).toBe('Add quantity');
    expect(value('Part number').textContent).toBe('Add part number');
    go('REQ-004');
    expect(labels()).toEqual([
      ...['Status', 'Kind', 'Priority', 'Verification', 'Rationale', 'Description'],
    ]);
    expect(value('Status').textContent).toBe('Draft');
    go('IF-001');
    expect(labels()).toEqual(['Kind', 'Spec', 'Description']);
  });

  /** How a new value is entered, by data type, and what then stands in the object. */
  const entered = (field: Field): { readonly keys: string; readonly after: JsonValue } => {
    const [, second] = field.options;
    const last = field.options.at(-1)?.value ?? '';
    switch (field.kind) {
      case 'text':
        return { keys: TAKE_OVER, after: 'New **text**' };
      case 'integer':
        return { keys: '7{Enter}', after: 7 };
      case 'quantity':
        return { keys: '12.5{Enter}', after: { unit: field.units[0] ?? '', value: 12.5 } };
      case 'choice':
      case 'state':
      case 'phase':
        return { keys: '{End}{Enter}', after: last };
      case 'choices':
        // Whatever was chosen, the second one is the other way round.
        return { keys: '{ArrowDown}[Space]{Enter}', after: [second?.value ?? ''] };
      case 'datetime':
        return {
          keys: '2026-01-02 03:04{Enter}',
          after: new Date(2026, 0, 2, 3, 4).toISOString().replace('.000Z', 'Z'),
        };
      case 'key':
      case 'string':
      case 'number':
      case 'boolean':
      case 'date':
      case 'object':
      case 'objects':
      case 'other':
        return { keys: 'New value{Enter}', after: 'New value' };
    }
  };

  // Everything that the stage has. The empty fields are the harder case for a patch.
  it.each(['EL-020', 'FN-002', 'IF-002', 'REQ-004', 'note'])(
    'can each be changed in one step, and are the same after the project was closed: %s',
    async (key) => {
      const started = await start('EL-001');
      const { app, user, view } = started;
      const [note] = state(app).graph.objects('note');
      const id = key === 'note' ? (note?.id ?? '') : byKey(app, key).id;
      const select = () => {
        act(() => {
          session(app).select([id]);
        });
      };
      select();
      const object = () => state(app).graph.object(id) ?? { id, type: '' };
      const fields = fieldsOf(state(app).graph, object().type).filter(
        ({ path }) => !['key', 'title'].includes(path) && !/voltage|grade|part$|isDone/.test(path),
      );
      expect(fields.length).toBeGreaterThan(0);
      const expected: [string, JsonValue][] = [];
      for (const field of fields) {
        const before = valueAt(object(), field.path);
        const { rev } = state(app);
        const { keys, after } = entered(field);
        await user.click(value(field.name));
        if (field.kind === 'text') {
          await user.keyboard(ALL);
          await user.paste(textOf(after));
        }
        await user.keyboard(keys);
        await waitFor(() => {
          expect(state(app).rev, field.path).toBe(rev + 1);
        });
        const now = valueAt(object(), field.path);
        if (field.kind === 'choices') expect(now).not.toEqual(before);
        else expect(now, field.path).toEqual(after);
        // One step back, and it is as it was.
        await undo(app);
        expect(valueAt(object(), field.path), field.path).toEqual(before);
        await act(() => session(app).redo());
        expected.push([field.path, now ?? null]);
      }
      view.unmount();
      await act(() => app.closeProject());
      await open(app);
      render(<Panel app={app} />);
      select();
      expect(expected.map(([path]) => [path, valueAt(object(), path)])).toEqual(expected);
      // Only the probe fields are left empty.
      expect(document.querySelectorAll('.prop__value--empty')).toHaveLength(
        labels().length - fields.length,
      );
    },
    60_000,
  );

  it('are emptied, each with its data type', async () => {
    const { app, user } = await start('EL-001');
    const gone = async (name: string, keys: string, path: string) => {
      await user.click(value(name));
      await user.keyboard(keys);
      await waitFor(() => {
        expect(valueAt(byKey(app, 'EL-001'), path), name).toBeUndefined();
      });
    };
    await gone('Label', '{Backspace}{Enter}', 'props.label');
    await gone('Mass', '{Backspace}{Enter}', 'props.metrics.mass');
    await gone('Phase', '{Home}{Enter}', 'props.phase');
    await gone(
      'Disciplines',
      '[Space]{ArrowDown}[Space]{ArrowDown}[Space]{Enter}',
      'props.disciplines',
    );
    await gone(
      'Description',
      '{Control>}a{/Control}{Backspace}{Control>}{Enter}{/Control}',
      'description',
    );
    expect(value('Description').textContent).toBe('Add description');
  });

  it('that only the schema knows appear and can be changed (point 4)', async () => {
    const { app, user } = await start('FN-001');
    expect(labels()).toEqual(['voltage', 'grade', 'part', 'isDone', 'Description']);
    await user.click(value('voltage'));
    await user.keyboard('12{Enter}');
    await waitFor(() => {
      expect(value('voltage').textContent).toBe('12');
    });
    await user.click(value('grade'));
    await user.click(await screen.findByRole('option', { name: 'b' }));
    await waitFor(() => {
      expect(value('grade').textContent).toBe('b');
    });
    await user.click(value('part'));
    await user.keyboard('el-003{Enter}');
    await waitFor(() => {
      expect(value('part').textContent).toContain('ESP32 module');
    });
    expect(propsOf(byKey(app, 'FN-001'))).toMatchObject({
      voltage: 12,
      grade: 'b',
      part: byKey(app, 'EL-003').id,
    });
  });

  it('show at the field why a value was refused, by the window or by the service (point 3)', async () => {
    const { app, user } = await start('EL-018');
    const { rev } = state(app);
    await user.click(value('Quantity'));
    await user.keyboard('two{Enter}');
    expect(below('Quantity')).toBe('Enter a whole number of 1 or more.');
    await user.keyboard('{Backspace}{Backspace}{Backspace}0{Enter}');
    await waitFor(() => {
      expect(below('Quantity')).toBe('Enter a whole number of 1 or more.');
    });
    const input = screen.getByRole('textbox', { name: 'Quantity' });
    expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Enter a whole number of 1 or more.',
    );
    await user.keyboard('{Escape}');
    expect(below('Quantity')).toBeUndefined();
    await user.click(value('Label'));
    await user.keyboard(`${'x'.repeat(41)}{Enter}`);
    expect(await within(row('Label')).findByText('Use 40 characters or fewer.')).toBeTruthy();
    expect(value('Label').className).toContain('prop__value--error');
    // Corrected, it goes through.
    await user.keyboard('{Backspace}{Enter}');
    await waitFor(() => {
      expect(value('Label').textContent).toBe('x'.repeat(40));
    });
    expect(state(app).rev).toBe(rev + 1);
    expect(toasts(app)).toEqual([]);
  });
});

describe('a number that looks like thousands (17.1, rule 10; Nr. 91)', () => {
  it.each<[string, string, string]>([
    ['Mass', '5.000', 'Enter 5000 or 5.0. “5.000” can be read both ways.'],
    ['Mass', '-5.000', 'Enter −5000 or −5.0. “−5.000” can be read both ways.'],
    ['Mass', '1.250.000 kg', 'Enter 1250000.'],
    ['Mass', '5,000', 'Enter 5000 or 5.0. A comma counts as a decimal point.'],
    ['Quantity', '5.000', 'Enter 5000. “5.000” can be read both ways.'],
    ['Quantity', '1.250.000', 'Enter 1250000.'],
  ])('is refused at the field: %s %s', async (name, typed, sentence) => {
    const { app, user } = await start('EL-018');
    const { rev } = state(app);
    await user.click(value(name));
    await user.keyboard(`${typed}{Enter}`);
    expect(below(name)).toContain(sentence);
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe(typed);
    expect(state(app).rev).toBe(rev);
  });

  it.each<[string, string, JsonValue]>([
    ['Mass', '5.5', { unit: 'g', value: 5.5 }],
    ['Mass', '5,5', { unit: 'g', value: 5.5 }],
    ['Mass', '0.125', { unit: 'g', value: 0.125 }],
    ['Mass', '5.0000', { unit: 'g', value: 5 }],
    ['Mass', '5000', { unit: 'g', value: 5000 }],
    ['Quantity', '5000', 5000],
  ])('is something else: %s %s', async (name, typed, after) => {
    const { app, user } = await start('EL-018');
    await user.click(value(name));
    await user.keyboard(`${typed}{Enter}`);
    const path = name === 'Mass' ? 'props.metrics.mass' : 'props.quantity';
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), path)).toEqual(after);
    });
  });
});

describe('the switch "Total value" (7.8)', () => {
  const mass = (app: App, key: string) => valueAt(byKey(app, key), 'props.metrics.mass');

  it('takes effect at once and leaves the number alone, also what is typed', async () => {
    const { app, user } = await start('EL-001');
    expect(value('Mass').textContent).toBe('150 gTotal');
    expect(screen.queryByRole('switch')).toBeNull();
    await user.click(value('Mass'));
    expect(screen.getByRole('switch', { name: 'Total value' }).ariaChecked).toBe('true');
    await user.keyboard('16');
    await user.click(screen.getByRole('switch'));
    await waitFor(() => {
      expect(mass(app, 'EL-001')).toEqual({ unit: 'g', value: 150 });
    });
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('16');
    await user.keyboard('0{Enter}');
    await waitFor(() => {
      expect(mass(app, 'EL-001')).toEqual({ unit: 'g', value: 160 });
    });
    expect(screen.queryByRole('switch')).toBeNull();
    // Two changes, two steps.
    await undo(app);
    await undo(app);
    expect(mass(app, 'EL-001')).toEqual({ basis: 'total', unit: 'g', value: 150 });
  });

  it('goes along with the first value', async () => {
    const { app, user } = await start('EL-018');
    await user.click(value('Mass'));
    await user.click(screen.getByRole('switch'));
    await user.keyboard('80{Enter}');
    await waitFor(() => {
      expect(mass(app, 'EL-018')).toEqual({ basis: 'total', unit: 'g', value: 80 });
    });
    await undo(app);
    expect(mass(app, 'EL-018')).toBeUndefined();
  });

  it('is the next stop after the number', async () => {
    const { app, user } = await start('EL-001');
    value('Mass').focus();
    await user.keyboard('{Enter}170{Tab}');
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole('switch'));
    });
    await user.keyboard('[Space]');
    await waitFor(() => {
      expect(mass(app, 'EL-001')).toEqual({ unit: 'g', value: 170 });
    });
    await user.tab();
    expect(document.activeElement).toBe(value('Power'));
    expect(screen.queryByRole('switch')).toBeNull();
  });
});

describe('a value that does not fit in the file (point 5)', () => {
  it('is shown word for word, and replaced or cleared', async () => {
    const { app, user } = await start('EL-018', {
      'EL-018': withProps({ quantity: 'two', phase: 'someday' }),
    });
    expect(value('Quantity').textContent).toBe('"two"');
    expect(value('Quantity').querySelector('code')).toBeTruthy();
    expect(below('Quantity')).toBe('This value is not a whole number.ReplaceClear');
    await user.click(within(row('Quantity')).getByRole('button', { name: 'Replace' }));
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantity' }).value).toBe('two');
    await user.keyboard('2{Enter}');
    await waitFor(() => {
      expect(value('Quantity').textContent).toBe('2');
    });
    expect(below('Quantity')).toBeUndefined();
    await user.click(within(row('Phase')).getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(value('Phase').textContent).toBe('Add phase');
    });
    expect(document.activeElement).toBe(value('Phase'));
    expect(propsOf(byKey(app, 'EL-018'))).not.toHaveProperty('phase');
    await undo(app);
    expect(value('Phase').textContent).toBe('"someday"');
  });

  it('is found wherever it stands, also in the head and where there is no field', async () => {
    const { app, user } = await start('EL-018', {
      'EL-018': (line) => ({
        ...withProps({ legacyNote: 'old' })(line),
        title: 7,
        variants: 'all',
      }),
    });
    expect(labels().slice(0, 1)).toEqual(['Title']);
    expect(labels().slice(-2)).toEqual(['Variants', 'legacyNote']);
    expect(value('legacyNote').textContent).toContain('old');
    // Unknown fields are kept: only to look at.
    expect(within(row('legacyNote')).queryAllByRole('button')).toEqual([]);
    await user.click(value('legacyNote'));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(within(row('Title')).queryByRole('button', { name: 'Clear' })).toBeNull();
    await user.click(within(row('Title')).getByRole('button', { name: 'Replace' }));
    await user.keyboard('{Control>}a{/Control}Case{Enter}');
    await waitFor(() => {
      expect(title()).toBe('Case');
    });
    expect(labels()).not.toContain('Title');
    await user.click(within(row('Variants')).getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(byKey(app, 'EL-018')).not.toHaveProperty('variants');
    });
    expect(labels()).not.toContain('Variants');
  });

  it('of the end of an interface as well', async () => {
    const files = loadSampleWithoutFiles();
    const line = (files['data/links.jsonl'] ?? '')
      .split('\n')
      .filter((text) => text !== '')
      .map((text) => JSON.parse(text) as Line)
      .find((one) => one['type'] === 'connects');
    if (!line) throw new Error('No end');
    const id = textOf(line['id']);
    const { app, user } = await start('EL-001', { [id]: withProps({ role: 5 }) });
    act(() => {
      session(app).select([textOf(line['source'])]);
    });
    const { graph } = state(app);
    const name = titleOf(graph.object(textOf(line['target'])) ?? { id: '', type: '' }) ?? '';
    await user.click(button(`${name}: Port, Role`));
    expect(value('Role').textContent).toBe('5');
    expect(below('Role')).toBe('This value is not text.ReplaceClear');
    await user.click(within(row('Role')).getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(
        propsOf(state(app).graph.link(id) ?? { id, type: '', source: '', target: '' }),
      ).not.toHaveProperty('role');
    });
  });
});

describe('what was typed is not lost (I8)', () => {
  it.each<[string, string, string, JsonValue]>([
    ['Label', 'Housing', 'props.label', 'Housing'],
    ['Quantity', '3', 'props.quantity', 3],
    ['Mass', '2 kg', 'props.metrics.mass', { unit: 'kg', value: 2 }],
    [
      'Description',
      ' More.',
      'description',
      'CNC-machined case, revision Rev-03. Source file Case.FCStd (FreeCAD) with STEP exports. More.',
    ],
  ])('when another object is selected: %s', async (name, keys, path, after) => {
    const { app, user, go } = await start('EL-018');
    await user.click(value(name));
    if (name === 'Description') await user.paste(keys);
    else await user.keyboard(keys);
    go('EL-003');
    expect(title()).toBe('ESP32 module');
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), path)).toEqual(after);
    });
    expect(valueAt(byKey(app, 'EL-003'), path)).not.toEqual(after);
  });

  it('when the focus goes elsewhere, but Escape gives it up', async () => {
    const { app, user } = await start('EL-018');
    await user.click(value('Model'));
    await user.keyboard('A1');
    await user.click(button('elsewhere'));
    await waitFor(() => {
      expect(value('Model').textContent).toBe('A1');
    });
    // The focus is where the user has put it.
    expect(document.activeElement).toBe(button('elsewhere'));
    const { rev } = state(app);
    await user.click(value('Model'));
    await user.keyboard('B2{Escape}');
    expect(value('Model').textContent).toBe('A1');
    expect(document.activeElement).toBe(value('Model'));
    expect(state(app).rev).toBe(rev);
  });

  it('and if it does not fit, a message names the field and the object', async () => {
    const { app, user, go } = await start('EL-018');
    await user.click(value('Quantity'));
    await user.keyboard('two');
    go('EL-003');
    expect(toasts(app)).toEqual([
      'Can’t change “Quantity” of “Enclosure”: enter a whole number of 1 or more.',
    ]);
    // The same if only the service finds it out.
    await user.click(value('Label'));
    await user.keyboard('x'.repeat(41));
    go('EL-018');
    await waitFor(() => {
      expect(toasts(app)).toEqual([
        'Can’t change “Label” of “ESP32 module”: use 40 characters or fewer.',
      ]);
    });
  });
});

describe('leaving the project while something is edited (state/leaving.ts)', () => {
  const close = async (app: App) => {
    let isClosed: boolean | undefined;
    app.closeProject().then(
      (answer) => {
        isClosed = answer;
      },
      () => undefined,
    );
    // Not inside of "act": the fields draw their answer while the project waits for it.
    await waitFor(() => {
      expect(isClosed).toBeDefined();
    });
    return isClosed;
  };
  /** Opens it again and shows the same object. */
  const again = async (app: App, key: string) => {
    cleanup();
    await act(() => open(app));
    render(<Panel app={app} />);
    act(() => {
      session(app).select([byKey(app, key).id]);
    });
  };

  it('takes over what was typed in a value, in the title and in a long text', async () => {
    const { app, user } = await start('EL-018');
    await user.click(value('Model'));
    await user.keyboard('A1');
    expect(await close(app)).toBe(true);
    await again(app, 'EL-018');
    expect(value('Model').textContent).toBe('A1');
    await user.click(button('Enclosure'));
    await user.keyboard('Case');
    expect(await close(app)).toBe(true);
    await again(app, 'EL-018');
    expect(title()).toBe('Case');
    await user.click(value('Description'));
    await user.keyboard(ALL);
    await user.paste('New text');
    expect(await close(app)).toBe(true);
    await again(app, 'EL-018');
    expect(value('Description').textContent).toBe('New text');
  });

  it.each<[string, string]>([
    ['Quantity', 'two'],
    // The one with suggestions; only the service finds it too long.
    ['Label', 'x'.repeat(41)],
  ])('stops at a value that was refused, until it is given up: %s', async (name, typed) => {
    const { app, user } = await start('EL-018');
    await user.click(value(name));
    await user.keyboard(typed);
    expect(await close(app)).toBe(false);
    expect(below(name)).toBeTruthy();
    const input = row(name).querySelector('input');
    expect(document.activeElement).toBe(input);
    expect(input?.value).toBe(typed);
    // Once more, now that its reason stands there.
    expect(await close(app)).toBe(false);
    await user.keyboard('{Escape}');
    expect(await close(app)).toBe(true);
  });

  it('stops at the end of an interface and at a long text as well', async () => {
    const { app, user, service, go } = await start('IF-001');
    await user.click(button('ESP32 module: Port, Role'));
    await user.click(value('Role'));
    await user.keyboard('x'.repeat(31));
    expect(await close(app)).toBe(false);
    await user.keyboard('{Escape}');
    go('EL-018');
    await user.click(value('Description'));
    await user.paste('More');
    service.failNext('session.execute', refusal('patch.description'));
    expect(await close(app)).toBe(false);
    const editor = screen.getByRole('textbox', { name: 'Description' });
    expect(document.activeElement).toBe(editor);
    expect(editor.closest('[data-refused-input]')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(await close(app)).toBe(true);
  });

  const refusal = (path: string): CommandError => {
    const message = { key: 'error.constraint.too-long', params: { max: 5 } };
    return { code: 'constraint', message, issues: [{ path, code: 'too-long', message }] };
  };

  it('stops at a note that was refused', async () => {
    const { app, user, service } = await start('EL-018');
    await user.click(button('Write a note'));
    await user.paste('Too much');
    service.failNext('session.execute', refusal('text'));
    await user.keyboard(TAKE_OVER);
    expect(await screen.findByText('Use 5 characters or fewer.')).toBeTruthy();
    expect(await close(app)).toBe(false);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Write a note' }));
    await user.click(button('Cancel'));
    expect(await close(app)).toBe(true);
  });

  it('keeps a note that was only begun for the next time', async () => {
    const { app, user } = await start('EL-018');
    await user.click(button('Write a note'));
    await user.paste('Half a thought');
    expect(await close(app)).toBe(true);
    await again(app, 'EL-018');
    await user.click(await screen.findByRole('button', { name: 'Half a thought' }));
    await user.click(button('Cancel'));
    expect(await close(app)).toBe(true);
    await again(app, 'EL-018');
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(button('Write a note')).toBeTruthy();
  });

  it('is not held up by a value that is faulty in the file, not even while it is open', async () => {
    const change = { 'EL-018': withProps({ quantity: 'two' }) };
    const first = await start('EL-018', change);
    expect(below('Quantity')).toContain('This value is not a whole number.');
    expect(await close(first.app)).toBe(true);
    cleanup();
    const second = await start('EL-018', change);
    await second.user.click(within(row('Quantity')).getByRole('button', { name: 'Replace' }));
    expect(below('Quantity')).toBe('This value is not a whole number.');
    expect(await close(second.app)).toBe(true);
  });
});

describe('a change from elsewhere (I9)', () => {
  it('is shown at once', async () => {
    const { app } = await start('EL-018');
    const { id } = byKey(app, 'EL-018');
    await execute(app, 'object.update', { id, patch: { title: 'Case', props: { label: 'Box' } } });
    expect(title()).toBe('Case');
    expect(value('Label').textContent).toBe('Box');
    await undo(app);
    expect(value('Label').textContent).toBe('Assembly');
  });

  it('leaves a field alone in which the user types, until it is taken over', async () => {
    const { app, user } = await start('EL-018');
    const { id } = byKey(app, 'EL-018');
    await user.click(value('Label'));
    await user.keyboard('Mine');
    await execute(app, 'object.update', { id, patch: { props: { label: 'Theirs', model: 'M' } } });
    expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Label' }).value).toBe('Mine');
    expect(value('Model').textContent).toBe('M');
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(value('Label').textContent).toBe('Mine');
    });
    expect(propsOf(byKey(app, 'EL-018'))).toMatchObject({ label: 'Mine', model: 'M' });
  });

  it('is not undone by a field that was only opened', async () => {
    const { app, user } = await start('EL-018');
    const { id } = byKey(app, 'EL-018');
    await user.click(value('Label'));
    await execute(app, 'object.update', { id, patch: { props: { label: 'Theirs' } } });
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(value('Label').textContent).toBe('Theirs');
    });
  });

  it('comes with the whole project when its files were changed outside', async () => {
    const { app, user, service } = await start('EL-018');
    await user.click(value('Label'));
    await user.keyboard('Mine');
    const { sessionId } = session(app);
    const answer = await app.client.call('session.snapshot', { sessionId });
    if (!answer.ok) throw new Error('No snapshot');
    const snapshot = {
      ...answer.result,
      rev: answer.result.rev + 1,
      objects: answer.result.objects.map((object) =>
        object['key'] === 'EL-018' ? { ...object, title: 'From outside' } : object,
      ),
    };
    act(() => {
      service.send('session.reloaded', { sessionId, reason: 'outside', snapshot });
    });
    await waitFor(() => {
      expect(title()).toBe('From outside');
    });
    expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Label' }).value).toBe('Mine');
  });
});

describe('an answer that comes late', () => {
  /** The change is there at once, as its event is; the answer waits until it is let through. */
  function holdAnswers(app: App) {
    const { client } = app;
    const call = client.call.bind(client);
    let letThrough: () => void = () => undefined;
    const isLetThrough = new Promise<void>((resolve) => {
      letThrough = resolve;
    });
    vi.spyOn(client, 'call').mockImplementation(async (method, params) => {
      const answer = await call(method, params);
      if (method === 'session.execute') await isLetThrough;
      return answer;
    });
    return async () => {
      await act(async () => {
        letThrough();
        // The list of the field before fades out, and what closes it takes a moment.
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
    };
  }
  /** The field notices a moment later that the focus has left it. */
  const goTo = (element: HTMLElement) =>
    act(async () => {
      element.focus();
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  const isEdited = (name: string) => value(name).classList.contains('prop__value--editing');
  const list = (name: string) => screen.getByRole('listbox', { name });

  it('leaves the list of another field open, and the focus in it', async () => {
    const { app, user } = await start('EL-018');
    const answer = holdAnswers(app);
    await user.click(value('Label'));
    await user.keyboard('Box{Enter}');
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), 'props.label')).toBe('Box');
    });
    expect(isEdited('Label')).toBe(true);
    await user.click(value('Phase'));
    expect(list('Phase')).toBe(document.activeElement);
    await answer();
    expect(isEdited('Label')).toBe(false);
    expect(list('Phase')).toBe(document.activeElement);
  });

  it('does so between two lists as well, and the second one still takes a value', async () => {
    const { app, user } = await start('EL-018');
    const answer = holdAnswers(app);
    await user.click(value('Phase'));
    await user.keyboard('{Home}{Enter}');
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), 'props.phase')).toBeUndefined();
    });
    expect(isEdited('Phase')).toBe(true);
    await user.click(value('Disciplines'));
    expect(list('Disciplines')).toBe(document.activeElement);
    await answer();
    expect(isEdited('Phase')).toBe(false);
    expect(list('Disciplines')).toBe(document.activeElement);
    await user.keyboard('{Home}[Space]{Tab}');
    await waitFor(() => {
      expect(value('Disciplines').textContent).toBe('ElectronicsMechanical');
    });
  });

  it('brings the focus back to the field when the user has stayed', async () => {
    const { app, user } = await start('EL-018');
    const answer = holdAnswers(app);
    await user.click(value('Phase'));
    await user.keyboard('{Home}{Enter}');
    await answer();
    expect(document.activeElement).toBe(value('Phase'));
  });

  it('does so as well when the focus stands elsewhere in the same row', async () => {
    const { app, user } = await start('EL-018');
    const answer = holdAnswers(app);
    await user.click(value('Mass'));
    await user.keyboard('5{Enter}');
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), 'props.metrics.mass')).toMatchObject({ value: 5 });
    });
    const total = screen.getByRole('switch', { name: 'Total value' });
    await goTo(total);
    expect(isEdited('Mass')).toBe(true);
    await answer();
    expect(isEdited('Mass')).toBe(false);
    expect(document.activeElement).toBe(value('Mass'));
  });

  it('leaves it at the switch below a number that Tab has led to', async () => {
    const { app, user } = await start('EL-018');
    const answer = holdAnswers(app);
    await user.click(value('Mass'));
    await user.keyboard('5{Tab}');
    await waitFor(() => {
      expect(valueAt(byKey(app, 'EL-018'), 'props.metrics.mass')).toMatchObject({ value: 5 });
    });
    const total = screen.getByRole('switch', { name: 'Total value' });
    await goTo(total);
    await answer();
    expect(isEdited('Mass')).toBe(false);
    expect(document.activeElement).toBe(total);
  });
});

describe('the keyboard alone (I8)', () => {
  it('goes from field to field, opens with Enter and Space, takes over with Tab', async () => {
    const { app, user } = await start('EL-018');
    button('Enclosure').focus();
    await user.tab();
    // The head of the section, then its fields.
    expect(document.activeElement?.textContent).toContain('Properties');
    await user.tab();
    expect(document.activeElement).toBe(value('Label'));
    await user.keyboard('{Enter}Box{Tab}');
    await waitFor(() => {
      expect(document.activeElement).toBe(value('Disciplines'));
    });
    expect(value('Label').textContent).toBe('Box');
    await user.keyboard(' ');
    expect(await screen.findByRole('listbox')).toBeTruthy();
    // Space ticks, Tab takes over and goes on.
    await user.keyboard('{Home}[Space]{Tab}');
    await waitFor(() => {
      expect(document.activeElement).toBe(value('Phase'));
    });
    expect(value('Disciplines').textContent).toBe('ElectronicsMechanical');
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await user.keyboard('{Home}{Enter}');
    await waitFor(() => {
      expect(value('Phase').textContent).toBe('Add phase');
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(value('Phase'));
    });
    await user.tab();
    await user.keyboard('{Enter}4{Shift>}{Tab}{/Shift}');
    await waitFor(() => {
      expect(document.activeElement).toBe(value('Phase'));
    });
    expect(valueAt(byKey(app, 'EL-018'), 'props.quantity')).toBe(4);
  });

  it('stays in a field whose value does not fit', async () => {
    const { user } = await start('EL-018');
    value('Quantity').focus();
    await user.keyboard('{Enter}two{Tab}');
    expect(below('Quantity')).toBe('Enter a whole number of 1 or more.');
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Quantity' }));
  });
});

describe('the links (11.5)', () => {
  it('are grouped by relation and direction, as the object reads them', async () => {
    const { go } = await start('EL-018');
    expect(heads()).toEqual(['- Properties', '- Links 3', '- Requirements 1', '- Notes 1']);
    expect(groups()).toEqual(['Part of', 'Contains']);
    expect(linkRows(group('Contains'))).toEqual(['EL-019Case face', 'EL-020Case back']);
    go('REQ-004');
    expect(groups()).toEqual(['Satisfied by', 'Derived from']);
    expect(linkRows(group('Derived from'))).toEqual(['No links']);
    go('IF-001');
    expect(linkRows(group('Connects'))[0]).toBe('EL-003ESP32 modulecontroller');
  });

  it('are made with the plus, which offers only what is allowed (point 3)', async () => {
    const { app, user } = await start('REQ-004');
    await user.click(within(group('Satisfied by')).getByRole('button', { name: 'Add link' }));
    expect(
      screen.getByPlaceholderText('Elements and functions that can satisfy this requirement'),
    ).toBeTruthy();
    await user.keyboard('battery');
    const offered = screen.getAllByRole('option').map(({ textContent }) => textContent);
    // EL-005 and EL-016 satisfy it already; requirements about the battery are no answer.
    expect(offered).toEqual(['EL-017Battery (2-pin)']);
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(linkRows(group('Satisfied by'))).toContain('EL-017Battery (2-pin)');
    });
    expect(undoText(app)?.key).toBe('command.link.create');
    expect(document.activeElement).toBe(
      within(group('Satisfied by')).getByRole('button', { name: 'Add link' }),
    );
    await undo(app);
    expect(linkRows(group('Satisfied by'))).toEqual([
      'EL-005Battery charger',
      'EL-016Battery (3-pin)',
    ]);
  });

  it('go with the cross, and the message brings exactly this one back', async () => {
    const { app, user } = await start('IF-001');
    const before = state(app).graph.linksOf(byKey(app, 'IF-001').id, { type: 'connects' });
    const remove = async (name: string) => {
      const line = [...group('Connects').querySelectorAll<HTMLElement>('.link-row')].find((one) =>
        one.textContent.includes(name),
      );
      if (!line) throw new Error(`No ${name}`);
      await user.click(within(line).getByRole('button', { name: 'Delete link' }));
      await waitFor(() => {
        expect(toasts(app)).toEqual([`Deleted the link to “${name}”.`]);
      });
    };
    await remove('ESP32 module');
    expect(linkRows(group('Connects'))).toHaveLength(before.length - 1);
    const [toast] = app.messages.store.getState().toasts;
    // Something else happens before the user thinks better of it.
    await execute(app, 'object.update', { id: byKey(app, 'EL-018').id, patch: { title: 'Case' } });
    act(() => toast?.action?.run());
    await waitFor(() => {
      expect(state(app).graph.linksOf(byKey(app, 'IF-001').id, { type: 'connects' })).toEqual(
        before,
      );
    });
    expect(titleOf(byKey(app, 'EL-018'))).toBe('Case');
    await remove('Audio DAC');
    act(() => app.messages.store.getState().toasts[0]?.action?.run());
    await waitFor(() => {
      expect(linkRows(group('Connects'))).toHaveLength(before.length);
    });
  });

  it('leave the focus at the next row when one is deleted, then at the head', async () => {
    const { app, user } = await start('EL-018');
    const remove = async (name: string) => {
      const line = [...document.querySelectorAll<HTMLElement>('.link-row')].find((one) =>
        one.textContent.includes(name),
      );
      if (!line) throw new Error(`No ${name}`);
      within(line).getByRole('button', { name: 'Delete link' }).focus();
      await user.keyboard('{Enter}');
      await waitFor(() => {
        expect(document.body.contains(line)).toBe(false);
      });
    };
    const focused = () => document.activeElement?.textContent;
    await remove('Case face');
    await waitFor(() => {
      expect(focused()).toBe('EL-020Case back');
    });
    await remove('Case back');
    // Its group went with it.
    await waitFor(() => {
      expect(focused()).toMatch(/^Links/);
    });
    act(() => {
      session(app).select([byKey(app, 'REQ-010').id]);
    });
    await remove('Enclosure');
    await waitFor(() => {
      expect(document.activeElement).toBe(
        within(group('Satisfied by')).getByRole('button', { name: 'Add link' }),
      );
    });
  });

  it('with something in the file that nobody could write again are not brought back halfway', async () => {
    const line = (loadSampleWithoutFiles()['data/links.jsonl'] ?? '')
      .split('\n')
      .filter((text) => text !== '')
      .map((text) => JSON.parse(text) as Line)
      .find((one) => one['type'] === 'connects');
    const id = textOf(line?.['id']);
    const { app, user } = await start('EL-001', { [id]: (one) => ({ ...one, legacy: 'x' }) });
    act(() => {
      session(app).select([textOf(line?.['source'])]);
    });
    const other = titleOf(
      state(app).graph.object(textOf(line?.['target'])) ?? { id: '', type: '' },
    );
    const remove = async () => {
      const place = [...group('Connects').querySelectorAll<HTMLElement>('.link-row')].find((one) =>
        one.textContent.includes(other ?? '-'),
      );
      if (!place) throw new Error('No row');
      await user.click(within(place).getByRole('button', { name: 'Delete link' }));
      await waitFor(() => {
        expect(toasts(app)).toContain(`Deleted the link to “${other ?? ''}”.`);
      });
      return app.messages.store.getState().toasts.find(({ action }) => action)?.action;
    };
    // Still the last step: it comes back as it was.
    const first = await remove();
    act(() => first?.run());
    await waitFor(() => {
      expect(state(app).graph.link(id)?.['legacy']).toBe('x');
    });
    const second = await remove();
    await execute(app, 'object.update', { id: byKey(app, 'EL-018').id, patch: { title: 'Case' } });
    act(() => second?.run());
    await waitFor(() => {
      expect(toasts(app)).toContain('Can’t undo: there are newer changes. Undo them first.');
    });
    expect(state(app).graph.link(id)).toBeUndefined();
  });

  it('have fields of their own below them: port and role of an end', async () => {
    const { app, user } = await start('IF-001');
    const toggle = button('ESP32 module: Port, Role');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.focus();
    await user.keyboard('{Enter}');
    expect(labels().slice(-2)).toEqual(['Port', 'Role']);
    await user.click(value('Role'));
    await user.keyboard(`${'x'.repeat(31)}{Enter}`);
    expect(await within(row('Role')).findByText('Use 30 characters or fewer.')).toBeTruthy();
    await user.keyboard('{Escape}');
    await user.click(value('Role'));
    await user.keyboard('host{Enter}');
    await waitFor(() => {
      expect(linkRows(group('Connects'))[0]).toBe('EL-003ESP32 modulehost');
    });
    expect(undoText(app)?.key).toBe('command.link.update');
    await undo(app);
    expect(value('Role').textContent).toBe('controller');
  });

  it('show five of a kind and then the rest', async () => {
    const { user } = await start('EL-001');
    expect(linkRows(group('Contains'))).toHaveLength(6);
    await user.click(within(group('Contains')).getByRole('button', { name: 'Show 2 more' }));
    expect(linkRows(group('Contains'))).toHaveLength(7);
    expect(screen.queryByRole('button', { name: /^Show/ })).toBeNull();
  });

  it('lead to the other object, and the focus stays in the panel', async () => {
    const { app, user } = await start('EL-018');
    await user.click(within(group('Part of')).getByRole('button', { name: /Tangara$/ }));
    expect(title()).toBe('Tangara');
    expect(state(app).selection).toEqual([byKey(app, 'EL-001').id]);
    await waitFor(() => {
      expect(document.activeElement?.closest('[data-zone="inspector"]')).toBeTruthy();
    });
  });

  it('to objects of a hidden module are only a number', async () => {
    const { app, go } = await start('EL-018');
    await execute(app, 'project.setModules', { hidden: ['requirements'] });
    expect(heads()).toEqual(['- Properties', '- Links 4', '- Notes 1']);
    expect(linkRows(group('Satisfies'))).toEqual(['1 hidden']);
    expect(within(group('Satisfies')).queryByRole('button')).toBeNull();
    expect(document.body.textContent).not.toContain('Outer dimensions');
    go('EL-001');
    expect(linkRows(group('Satisfies'))).toEqual(['3 hidden']);
  });
});

describe('objects of a hidden module (8.9)', () => {
  const offered = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'req');
    return screen.queryAllByRole('option').map(({ textContent }) => textContent);
  };

  it('are offered neither by the plus nor by "Link to"', async () => {
    const { app, user } = await start('IF-001');
    const plus = () => within(group('Depends on')).getByRole('button', { name: 'Add link' });
    await user.click(plus());
    // As long as they can be seen, they are offered.
    expect((await offered(user)).length).toBeGreaterThan(5);
    await user.keyboard('{Escape}');
    await execute(app, 'project.setModules', { hidden: ['requirements'] });
    await user.click(plus());
    expect(await offered(user)).toEqual([]);
    await user.keyboard('{Escape}');
    act(() => void app.actions.run('object.link-to'));
    await user.click(await entry('Relates to'));
    expect(await offered(user)).toEqual([]);
  });
});

describe('"Part of" (11.5)', () => {
  const plus = () => within(group('Part of')).getByRole('button', { name: 'Add link' });
  const options = () => screen.queryAllByRole('option').map(({ textContent }) => textContent);

  it('puts an element somewhere else, where it may stand', async () => {
    const { app, user } = await start('EL-018');
    const { rev } = state(app);
    await user.click(plus());
    expect((await screen.findAllByRole('option'))[0]?.textContent).toBe('None');
    // Not itself, not what is inside of it, and not where it is.
    await user.keyboard('el-0');
    for (const key of ['EL-018', 'EL-019', 'EL-020', 'EL-001']) {
      expect(options().filter((text) => text?.startsWith(key))).toEqual([]);
    }
    await user.clear(screen.getByRole('combobox', { name: 'Search' }));
    await user.keyboard('el-002{Enter}');
    await waitFor(() => {
      expect(linkRows(group('Part of'))).toEqual(['EL-002Mainboard']);
    });
    expect(state(app).rev).toBe(rev + 1);
  });

  it('takes it out with "None", which is there only for a placed one', async () => {
    const { app, user } = await start('EL-018');
    await user.click(plus());
    await user.click(await screen.findByRole('option', { name: 'None' }));
    await waitFor(() => {
      expect(
        state(app).graph.linksOf(byKey(app, 'EL-018').id, { type: 'contains', direction: 'in' }),
      ).toEqual([]);
    });
    act(() => void app.actions.run('object.link-to'));
    await user.click(await entry('Part of'));
    expect((await screen.findAllByRole('option')).map((one) => one.textContent)).not.toContain(
      'None',
    );
  });

  it('offers nothing at the device itself', async () => {
    const { app } = await start('EL-001');
    expect(groups()).not.toContain('Part of');
    act(() => void app.actions.run('object.link-to'));
    expect((await entry('Part of')).getAttribute('aria-disabled')).toBe('true');
  });
});

describe('"Link to" (11.5)', () => {
  it('asks for the relation, then for the object', async () => {
    const { app, user } = await start('EL-018');
    await user.click(button('More actions'));
    await user.click(await entry('Link to'));
    const relations = await waitFor(() => {
      const found = [...document.querySelectorAll('[role="menuitem"]')];
      if (found[0]?.textContent !== 'Part of') throw new Error('Not yet');
      return found;
    });
    expect(relations.map(({ textContent }) => textContent)).toEqual([
      ...['Part of', 'Contains', 'Interfaces', 'Runs on', 'Hosts', 'Realizes', 'Satisfies'],
      ...['Depends on', 'Required by', 'Relates to', 'Notes'],
    ]);
    // It can be moved, but there is nothing that could still be put into it.
    expect(relations[0]?.getAttribute('aria-disabled')).toBeNull();
    expect(relations[1]?.getAttribute('aria-disabled')).toBe('true');
    await user.click(await entry('Depends on'));
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'if-001{Enter}');
    await waitFor(() => {
      expect(linkRows(group('Depends on'))).toEqual(['IF-001I2C bus']);
    });
    expect(state(app).graph.linksOf(byKey(app, 'EL-018').id, { type: 'depends-on' })).toMatchObject(
      [{ source: byKey(app, 'EL-018').id, target: byKey(app, 'IF-001').id }],
    );
  });

  it('is there for the keys and the menu, but a view that has its own goes first', async () => {
    const { app } = await start('EL-018');
    expect(app.actions.state('object.link-to').enabled).toBe(true);
    const own = vi.fn();
    const stop = app.actions.register('object.link-to', { run: own });
    cleanup();
    render(<Panel app={app} />);
    act(() => void app.actions.run('object.link-to'));
    expect(own).toHaveBeenCalledOnce();
    act(stop);
    act(() => void app.actions.run('object.link-to'));
    expect(await entry('Depends on')).toBeTruthy();
  });

  it('leaves out what belongs to a hidden module', async () => {
    const { app } = await start('EL-018');
    await execute(app, 'project.setModules', { hidden: ['requirements'] });
    act(() => void app.actions.run('object.link-to'));
    await entry('Depends on');
    const names = [...document.querySelectorAll('[role="menuitem"]')].map((one) => one.textContent);
    expect(names).not.toContain('Satisfies');
    expect(names).toContain('Realizes');
  });
});

describe('the sections (8.15 and 11.2)', () => {
  it('of a module show the requirements with their status, and take them out of the links', async () => {
    const { app, user } = await start('EL-018');
    expect(linkRows(section('Requirements'))).toEqual([
      'REQ-010Outer dimensions of at most 57.4 × 101.1 × 22.1 mmApproved',
    ]);
    expect(groups()).not.toContain('Satisfies');
    await user.click(within(section('Requirements')).getByRole('button', { name: 'Add link' }));
    await user.keyboard('req-004{Enter}');
    await waitFor(() => {
      expect(linkRows(section('Requirements'))).toHaveLength(2);
    });
    expect(linkRows(section('Requirements'))[0]).toContain('Draft');
    expect(undoText(app)?.key).toBe('command.link.create');
  });

  it('are closed without content, and opened by adding something', async () => {
    const { user } = await start('EL-020');
    expect(heads()).toEqual(['- Properties', '- Links 2', '+ Requirements 0', '+ Notes 0']);
    await user.click(within(section('Requirements')).getByRole('button', { name: 'Add link' }));
    await user.keyboard('req-004{Enter}');
    await waitFor(() => {
      expect(heads()[2]).toBe('- Requirements 1');
    });
  });

  it('stay as the user has left them, for each type, also after the project was closed', async () => {
    const started = await start('EL-018');
    const { app, user, go, view } = started;
    await user.click(button('Properties'));
    await user.click(button(/^Links/));
    go('EL-001');
    expect(heads().slice(0, 2)).toEqual(['+ Properties', '+ Links 7']);
    go('REQ-004');
    expect(heads().slice(0, 2)).toEqual(['- Properties', '- Links 2']);
    view.unmount();
    await act(() => app.closeProject());
    await open(app);
    render(<Panel app={app} />);
    go('EL-018');
    await waitFor(() => {
      expect(heads().slice(0, 2)).toEqual(['+ Properties', '+ Links 3']);
    });
  });
});

describe('the notes (11.6)', () => {
  it('are there for a type that nobody has thought of yet', async () => {
    const { app } = await start('EL-018');
    await execute(app, 'object.create', { type: 'gadget', title: 'Gauge' });
    act(() => {
      session(app).select(
        state(app)
          .graph.objects('gadget')
          .map(({ id }) => id),
      );
    });
    expect(heads()).toEqual(['- Properties', '+ Links 0', '+ Notes 0']);
  });

  it('stand with date and first line, and a click goes there', async () => {
    const { user } = await start('EL-018');
    const [note] = section('Notes').querySelectorAll('.note-row');
    expect(note?.textContent).toMatch(/^2026-12-\d\d \d\d:\d\dCase\.FCStd needs FreeCAD 0\.21$/);
    await user.click(button(/^2026-12.*Case\.FCStd needs/));
    expect(title()).toBe('Case.FCStd needs FreeCAD 0.21');
    expect(labels()).toEqual(['Date', 'Text']);
    expect(groups()).toEqual(['About']);
  });

  it('are written right there, with the keyboard or with the button', async () => {
    const { app, user } = await start('EL-020');
    await user.click(button(/^Notes/));
    await user.click(button('Write a note'));
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add note' }).disabled).toBe(true);
    await user.paste('First');
    await user.keyboard(TAKE_OVER);
    await waitFor(() => {
      expect(section('Notes').querySelectorAll('.note-row')).toHaveLength(1);
    });
    expect(state(app).graph.neighbors(byKey(app, 'EL-020').id, { type: 'concerns' })).toMatchObject(
      [{ type: 'note', title: 'First' }],
    );
    await waitFor(() => {
      expect(document.activeElement).toBe(button('Write a note'));
    });
    await user.keyboard('{Enter}');
    await user.paste('Second');
    await user.click(button('Add note'));
    await waitFor(() => {
      expect(section('Notes').querySelectorAll('.note-row')).toHaveLength(2);
    });
  });

  it('that were begun wait with their object, and "Cancel" and Escape give them up', async () => {
    const { app, user, go } = await start('EL-018');
    const { rev } = state(app);
    await user.click(button('Write a note'));
    await user.paste('Half a tho');
    go('EL-003');
    await user.click(button(/^Notes/));
    expect(button('Write a note')).toBeTruthy();
    go('EL-018');
    // It does not take the focus by itself.
    expect(screen.queryByRole('textbox')).toBeNull();
    await user.click(button('Half a tho'));
    await user.paste('ught');
    expect(screen.getByRole('textbox').textContent).toBe('Half a thought');
    await user.click(button('Cancel'));
    expect(button('Write a note')).toBeTruthy();
    await user.click(button('Write a note'));
    await user.keyboard('x{Escape}');
    expect(button('Write a note')).toBeTruthy();
    expect(state(app).rev).toBe(rev);
  });
});

describe('several objects (11.6)', () => {
  it('show what they have in common', async () => {
    const { go } = await start('EL-003');
    go('EL-003', 'EL-004', 'EL-007');
    expect(document.querySelector('.insp-head__count')?.textContent).toBe('3 elements');
    expect(title()).toBe('3 elements selected');
    expect(heads()).toEqual(['- Properties']);
    expect(value('Label').textContent).toBe('Component');
    expect(value('Manufacturer').textContent).toBe('Mixed values');
    expect(value('Mass').textContent).toBe('Add mass');
    go('EL-003', 'REQ-004');
    expect(title()).toBe('2 objects selected');
    // Both have a field "Kind", but not the same choices.
    expect(labels()).toEqual(['Description']);
    go('IF-001', 'REQ-004');
    expect(labels()).toEqual(['Description']);
  });

  it('take a change all at once, as one step', async () => {
    const { app, user, go } = await start('EL-003');
    const keys = ['EL-003', 'EL-004', 'EL-007'];
    go(...keys);
    const before = keys.map((key) => propsOf(byKey(app, key)));
    const { rev } = state(app);
    await user.click(value('Manufacturer'));
    await user.keyboard('Acme{Enter}');
    await waitFor(() => {
      expect(value('Manufacturer').textContent).toBe('Acme');
    });
    expect(state(app).rev).toBe(rev + 1);
    expect(undoText(app)).toEqual({
      key: 'command.object.update',
      params: { type: 'element', count: 3 },
    });
    await undo(app);
    expect(keys.map((key) => propsOf(byKey(app, key)))).toEqual(before);
    // Refused for all of them, at the field.
    await user.click(value('Label'));
    await user.keyboard(`${'x'.repeat(41)}{Enter}`);
    expect(await within(row('Label')).findByText('Use 40 characters or fewer.')).toBeTruthy();
    expect(keys.map((key) => propsOf(byKey(app, key)))).toEqual(before);
  });

  it('can have a choice taken away that differs', async () => {
    const { app, user, go } = await start('EL-018');
    const { id } = byKey(app, 'EL-019');
    await execute(app, 'object.update', { id, patch: { props: { phase: 'concept' } } });
    go('EL-018', 'EL-019');
    expect(value('Phase').textContent).toBe('Mixed values');
    await user.click(value('Phase'));
    expect(screen.getByRole('combobox').textContent).toBe('Mixed values');
    await user.click(screen.getByRole('option', { name: 'None' }));
    await waitFor(() => {
      expect(value('Phase').textContent).toBe('Add phase');
    });
  });

  it('are linked in one step, only to what all of them allow', async () => {
    const { app, user, go } = await start('EL-019');
    go('EL-019', 'EL-020');
    await user.click(button('Link to'));
    await user.click(await entry('Satisfies'));
    expect(
      await screen.findByPlaceholderText('Requirements that these 2 elements can satisfy'),
    ).toBeTruthy();
    await user.keyboard('req-004{Enter}');
    await waitFor(() => {
      expect(undoText(app)).toEqual({ key: 'command.link.create', params: { count: 2 } });
    });
    const satisfied = (key: string) =>
      state(app).graph.neighbors(byKey(app, key).id, { type: 'satisfies' }).map(keyOf);
    expect([satisfied('EL-019'), satisfied('EL-020')]).toEqual([['REQ-004'], ['REQ-004']]);
    await undo(app);
    expect([satisfied('EL-019'), satisfied('EL-020')]).toEqual([[], []]);
  });

  it('are not changed by opening a field and closing it with Enter', async () => {
    const { app, user, go } = await start('EL-018');
    const change = (key: string, patch: JsonObject) =>
      execute(app, 'object.update', { id: byKey(app, key).id, patch });
    await change('EL-019', {
      description: 'Other',
      props: {
        ...{ label: 'Other', phase: 'concept', quantity: 4, model: 'M', manufacturer: 'A' },
        ...{ partNumber: 'P', disciplines: ['software'] },
        metrics: {
          mass: { unit: 'g', value: 1 },
          power: { unit: 'W', value: 2 },
          cost: { unit: 'EUR', value: 3 },
        },
      },
    });
    const mixed = async (keys: readonly string[], names: readonly string[]) => {
      go(...keys);
      expect(labels()).toEqual(names);
      const { rev } = state(app);
      for (const name of names) {
        expect(value(name).textContent, name).toBe('Mixed values');
        value(name).focus();
        await user.keyboard('{Enter}');
        const list = screen.queryByRole('listbox');
        if (list && name !== 'Disciplines') {
          // Nothing is marked, so Enter means nothing.
          expect(document.querySelector('[data-highlighted]'), name).toBeNull();
        }
        await user.keyboard(name === 'Description' ? TAKE_OVER : '{Enter}');
        await waitFor(() => {
          expect(value(name).textContent, name).toBe('Mixed values');
        });
        expect(screen.queryByRole('listbox')).toBeNull();
      }
      expect(state(app).rev).toBe(rev);
    };
    await mixed(
      ['EL-018', 'EL-019'],
      [
        ...['Label', 'Disciplines', 'Phase', 'Quantity', 'Manufacturer', 'Model', 'Part number'],
        ...['Mass', 'Power', 'Cost', 'Description'],
      ],
    );
    // The case of the review: one approved, one a draft.
    go('REQ-001', 'REQ-004');
    const { rev } = state(app);
    value('Status').focus();
    await user.keyboard('{Enter}{Enter}');
    expect(state(app).rev).toBe(rev);
    expect(['REQ-001', 'REQ-004'].map((key) => byKey(app, key).status)).toEqual([
      'approved',
      'draft',
    ]);
    // With the arrows an entry is chosen after all.
    value('Status').focus();
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    await waitFor(() => {
      expect(byKey(app, 'REQ-001').status).toBe('draft');
    });
  });

  it('are too many to look for what all of them allow', async () => {
    const { app } = await start('EL-019');
    const { graph } = state(app);
    act(() => {
      session(app).select(graph.objects('element').map(({ id }) => id));
    });
    const linkTo = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Link to' });
    expect(linkTo().disabled).toBe(false);
    // More than the sample project has, so everything twice.
    const all = types.flatMap((type) => graph.objects(type)).map(({ id }) => id);
    act(() => {
      session(app).select([...all, ...all]);
    });
    expect(linkTo().disabled).toBe(true);
  });

  it('have a button "Delete" that is the action of the window', async () => {
    const { app, user, go } = await start('EL-019');
    go('EL-019', 'EL-020');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Delete' }).disabled).toBe(true);
    const run = vi.fn();
    act(() => void app.actions.register('object.delete', { run }));
    await user.click(button('Delete'));
    expect(run).toHaveBeenCalledOnce();
  });
});

describe('a link that is selected itself (11.7)', () => {
  it('shows its reading, its ends and its fields', async () => {
    const { app, user } = await start('IF-001');
    const [end] = state(app).graph.linksOf(byKey(app, 'IF-001').id, { type: 'connects' });
    act(() => {
      session(app).select([end?.id ?? '']);
    });
    expect(title()).toBe('Connects');
    expect(labels()).toEqual(['From', 'To', 'Port', 'Role']);
    expect(value('From').textContent).toBe('IF-001I2C bus');
    await user.click(value('Port'));
    await user.keyboard('GPIO9{Enter}');
    await waitFor(() => {
      expect(value('Port').textContent).toBe('GPIO9');
    });
    await user.click(button('More actions'));
    await entry('Delete');
    expect(document.querySelectorAll('[role="menuitem"]')).toHaveLength(1);
    await user.keyboard('{Escape}');
    await user.click(button(/I2C bus$/));
    expect(title()).toBe('I2C bus');
  });
});

it('shows a hint while nothing is selected', async () => {
  const { app } = await start('EL-018');
  act(() => {
    session(app).select([]);
  });
  expect(screen.getByText('Nothing selected')).toBeTruthy();
  expect(screen.getByText('Select an object to see its properties.')).toBeTruthy();
});
