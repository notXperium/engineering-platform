// Tables and the structure tree in the real window: sizes, colors, real keys,
// the pointer, and the commands of the modules (AP9). Pictures of them land in
// dist/pictures; their pattern is docs/design/muster/04-tabelle.html.

import {
  composeSchema,
  keyOf,
  propsOf,
  readProject,
  titleOf,
  writeProject,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { createLargeProject, loadSampleProject } from '@platform/testing';
import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterEach, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { moduleModels } from '../src/renderer/module-models.ts';
import { openShowcase, type Showcase, type ShowcaseOptions } from './showcase/open-showcase.ts';

let showcase: Showcase;
const open = async (page: string, options: ShowcaseOptions = {}) => {
  showcase = await openShowcase(options);
  await go(page);
};
const go = async (page: string) => {
  const area = { Requirements: 'Engineering', Notes: 'History' }[page];
  // The views of an area are listed only while it is the active one.
  const entry = (name: string) =>
    showcase.page.getByRole('navigation').getByRole('button', { name, exact: true });
  if (!area && (await entry(page).count()) === 0) await entry('System').click();
  await entry(area ?? page).click();
  await view().waitFor();
};
afterEach(async () => {
  // What the page complains about belongs to every test.
  const { complaints } = showcase;
  await showcase.close();
  expect(complaints).toEqual([]);
});

const button = (name: string) => showcase.page.getByRole('button', { name, exact: true });
const view = () => showcase.page.getByRole('grid').or(showcase.page.getByRole('tree'));
const grid = () => showcase.page.getByRole('grid');
const head = (name: string) => showcase.page.getByRole('columnheader', { name, exact: true });
const row = (text: string) => showcase.page.locator('[data-row]').filter({ hasText: text });
const cell = (key: string, field: string) => row(key).locator(`[data-field="${field}"]`);
const press = (keys: string) => showcase.page.keyboard.press(keys);
const type = (text: string) => showcase.page.keyboard.type(text);
const box = async (place: Locator) => {
  const found = await place.boundingBox();
  if (!found) throw new Error('Nothing to measure');
  return found;
};
const style = (place: Locator, property: string) =>
  place.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
/** Pulls with the pointer from the middle of one place to a point. */
const pull = async (
  from: Locator,
  to: { readonly x: number; readonly y: number },
  during?: () => Promise<void>,
) => {
  const { x, y, width, height } = await box(from);
  const { mouse } = showcase.page;
  await mouse.move(x + width / 2, y + height / 2);
  await mouse.down();
  await mouse.move(to.x, to.y, { steps: 6 });
  await during?.();
  await mouse.up();
};
const middle = async (place: Locator) => {
  const { x, y, width, height } = await box(place);
  return { x: x + width / 2, y: y + height / 2 };
};

/** The model as the window sees it. */
interface Look {
  readonly title: JsonValue | undefined;
  readonly parent: string | undefined;
}
const look = (key: string): Promise<Look | undefined> =>
  showcase.page.evaluate((wanted) => {
    const { app } = globalThis as unknown as {
      app: {
        store: {
          getState(): {
            session: {
              store: {
                getState(): {
                  graph: {
                    objectsWithKey(key: string): readonly { id: string; title: string }[];
                    neighbors(id: string, filter: object): readonly { key: string }[];
                  };
                };
              };
            };
          };
        };
      };
    };
    const { graph } = app.store.getState().session.store.getState();
    const [object] = graph.objectsWithKey(wanted);
    if (!object) return undefined;
    const [parent] = graph.neighbors(object.id, { type: 'contains', direction: 'in' });
    return { title: object.title, parent: parent?.key };
  }, key);
/** Sends a command as another part of the window would. */
const run = (name: string, input: JsonValue) =>
  showcase.page.evaluate(
    async ([command, text]) => {
      const { app } = globalThis as unknown as {
        app: {
          store: {
            getState(): { session: { execute(name: string, input: unknown): Promise<unknown> } };
          };
        };
      };
      await app.store.getState().session.execute(command, JSON.parse(text));
    },
    [name, JSON.stringify(input)] as const,
  );
const undo = () => press('Meta+z');

const composed = composeSchema(moduleModels);
if (!composed.ok) throw new Error('The modules do not fit together');
const sample = readProject(loadSampleProject(), composed.schema);
if (!sample.ok) throw new Error(sample.problem.code);
const { graph } = sample;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';

/** The sample project with an element that nobody has placed. */
function withUnplaced() {
  const files = { ...loadSampleProject() };
  const link = graph.linksOf(idOf('EL-017'), { type: 'contains', direction: 'in' })[0];
  files['data/links.jsonl'] = (files['data/links.jsonl'] ?? '')
    .split('\n')
    .filter((line) => !line.includes(link?.id ?? '-'))
    .join('\n');
  return { files };
}

describe('the five tables', () => {
  it('show the objects of the project with the columns of the design (10.1)', async () => {
    await open('Elements');
    const expectTable = async (page: string, type: string, columns: readonly string[]) => {
      await go(page);
      const names = await showcase.page
        .getByRole('columnheader')
        .evaluateAll((heads) => heads.map((one) => one.textContent));
      expect(names).toEqual(columns);
      const objects = graph.objects(type);
      expect(Number(await grid().getAttribute('aria-rowcount'))).toBe(objects.length + 2);
      const first = objects.map((object) => keyOf(object) ?? titleOf(object) ?? '')[0] ?? '';
      expect(await row(first).count()).toBe(1);
    };
    await expectTable('Elements', 'element', [
      ...['Key', 'Title', 'Label', 'Disciplines', 'Qty', 'Mass', 'Manufacturer'],
    ]);
    await expectTable('Functions', 'function', ['Key', 'Title', 'Description']);
    await expectTable('Interfaces', 'interface', ['Key', 'Title', 'Kind', 'Spec']);
    await expectTable('Requirements', 'requirement', [
      ...['Key', 'Title', 'Status', 'Kind', 'Priority', 'Verification'],
    ]);
    await expectTable('Notes', 'note', ['Date', 'Title']);
    // The latest note stands first.
    const latest = graph
      .objects('note')
      .toSorted((a, b) => (dateOf(a) < dateOf(b) ? 1 : -1))
      .map((note) => titleOf(note));
    expect(await grid().locator('[data-row]').first().textContent()).toContain(latest[0]);
    expect(await head('Date').getAttribute('aria-sort')).toBe('descending');
  });

  it('open with a width for each data type; "Elements" needs no scrolling (10.1)', async () => {
    await open('Elements');
    // At 1440 x 900 with both panels open, as the application starts.
    for (const zone of ['navigation', 'inspector', 'review']) {
      expect(await showcase.page.locator(`[data-zone="${zone}"]`).isVisible()).toBe(true);
    }
    const widths = async () => {
      const heads = await showcase.page.getByRole('columnheader').all();
      return Object.fromEntries(
        await Promise.all(
          heads.map(async (one) => [await one.getAttribute('aria-label'), (await box(one)).width]),
        ),
      ) as Readonly<Record<string, number>>;
    };
    expect(await widths()).toMatchObject({
      Mass: 100,
      Key: tokens['size.table.column.key'],
      Title: 240,
      Disciplines: tokens['size.table.column.multi'],
      Quantity: tokens['size.table.column.narrow'],
      Manufacturer: tokens['size.table.column.text'],
    });
    expect(await sideways()).toBe(0);
    // "150 g" and "Total" stand inside of their cell, with nothing cut off.
    const mass = cell('EL-001', 'props.metrics.mass');
    expect(await mass.textContent()).toBe('150 gTotal');
    const { left, right } = await insideOf(mass, '.field-quantity', '.tag');
    expect(left).toBeGreaterThanOrEqual(tokens['space.4']);
    expect(right).toBeGreaterThanOrEqual(tokens['space.4']);
    await showcase.page.mouse.move(700, 850);
    await showcase.picture('table-widths-elements');

    for (const [page, name, width] of [
      ['Functions', 'Description', tokens['size.table.column.long-text']],
      ['Interfaces', 'Kind', tokens['size.table.column.choice']],
      ['Requirements', 'Status', tokens['size.table.column.choice']],
      ['Notes', 'Date', tokens['size.table.column.datetime']],
    ] as const) {
      await go(page);
      expect((await widths())[name]).toBe(width);
      await showcase.picture(`table-widths-${page.toLowerCase()}`);
    }
  });

  it('need no scrolling to the side either while the rows scroll (10.1, 8.16)', async () => {
    const files = writeProject(createLargeProject({ objects: 600, links: 200 }));
    await open('Elements', { projects: [{ files }] });
    const bars = showcase.page.locator('.table > .scrollbar--vertical');
    await bars.waitFor();
    expect(await sideways()).toBe(0);
    await grid().evaluate((element) => {
      element.scrollTop = 3000;
    });
    await poll(() => grid().evaluate((element) => element.scrollTop)).toBe(3000);
    expect(await sideways()).toBe(0);
    await showcase.picture('table-widths-many-rows');
  });

  it('make a note, and an element that is not placed yet (point 3)', async () => {
    await open('Notes');
    await button('New note').click();
    await type('Ask for samples');
    await press('Enter');
    await row('Ask for samples').waitFor();

    await go('Elements');
    await press('Meta+n');
    await type('Vibration motor');
    await press('Enter');
    await poll(() => look('EL-023')).toEqual({ title: 'Vibration motor', parent: undefined });
    await press('Escape');
    // Every other view has it at once: the tree in its group, the list of findings as well.
    await go('Structure');
    const heading = showcase.page.locator('.tree__row--heading');
    expect(await heading.textContent()).toBe('Not placed1');
    expect((await box(row('EL-023'))).y).toBeGreaterThan((await box(heading)).y);
    expect(await row('EL-023').locator('[data-icon="unplaced"]').count()).toBe(1);
    await showcase.page.getByText('1 warning').waitFor();
  });
});

const dateOf = (note: ModelObject): string => {
  const { date } = propsOf(note);
  return typeof date === 'string' ? date : '';
};

/** How far the table can be scrolled to the side; a bar for it belongs to it. */
const sideways = async (): Promise<number> => {
  const more = await grid().evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth);
  const bars = await showcase.page.locator('.table > .scrollbar--horizontal').count();
  expect(bars).toBe(more > 0 ? 1 : 0);
  return more;
};
/** The room between the edges of a cell and the first and the last of its parts. */
const insideOf = async (place: Locator, first: string, last: string) => {
  const [outer, start, end] = await Promise.all(
    [place, place.locator(first), place.locator(last)].map(box),
  );
  if (!outer || !start || !end) throw new Error('Nothing to measure');
  return { left: start.x - outer.x, right: outer.x + outer.width - end.x - end.width };
};

describe('a number in a narrow column (10.1)', () => {
  const mass = () => cell('EL-001', 'props.metrics.mass');

  it('is all to be seen while it is edited: the unit takes only what it needs', async () => {
    await open('Elements');
    await mass().dblclick();
    const field = mass().locator('input');
    expect(await field.inputValue()).toBe('150');
    const room = await field.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth);
    expect(room).toBe(0);
    await showcase.picture('table-cell-number-edited');
    const unit = await box(mass().locator('.field-unit'));
    expect(unit.width).toBeLessThanOrEqual(tokens['size.field.unit-width']);
    await press('Escape');
    // In the inspector it is as wide as before.
    await showcase.page.locator('.prop[data-field="props.metrics.mass"] .prop__value').click();
    const inspector = showcase.page.locator('.prop[data-field="props.metrics.mass"] .field-unit');
    expect((await box(inspector)).width).toBe(tokens['size.field.unit-width']);
  });

  it('gives way with "Total" first, and never loses its first digits', async () => {
    await open('Elements');
    const edge = head('Mass').locator('.table__resize');
    const narrow = async (by: number) => {
      const grip = await middle(edge);
      const { width } = await box(head('Mass'));
      await pull(edge, { x: grip.x - by, y: grip.y });
      await poll(async () => (await box(head('Mass'))).width).toBe(
        Math.max(width - by, tokens['size.table.column-min-width']),
      );
    };
    const number = () => mass().locator('.field-quantity');
    const isTagSeen = async () => {
      const [outer, tag] = [await box(mass()), await box(mass().locator('.tag'))];
      return tag.y < outer.y + outer.height && tag.x + tag.width <= outer.x + outer.width;
    };
    expect(await isTagSeen()).toBe(true);
    const before = await box(number());
    await narrow(20);
    // The number stands at the right, all of it, and in the middle of its row as before.
    expect(await isTagSeen()).toBe(false);
    const { left, right } = await insideOf(mass(), '.field-quantity', '.field-quantity');
    expect(left).toBeGreaterThanOrEqual(tokens['space.4']);
    expect(right).toBe(tokens['space.4']);
    const middleOf = ({ y, height }: { y: number; height: number }) => y + height / 2;
    expect(middleOf(await box(number()))).toBeCloseTo(middleOf(before), 0);
    await showcase.picture('table-number-narrow');

    // Too long even without "Total": the end is left out, not the beginning.
    await run('object.update', {
      id: idOf('EL-001'),
      patch: { props: { metrics: { mass: { value: 1234567.25, unit: 'g', basis: 'total' } } } },
    });
    await poll(() => number().textContent()).toBe('1,234,567.25 g');
    await narrow(40);
    const place = await insideOf(mass(), '.field-quantity', '.field-quantity');
    expect(place.left).toBeGreaterThanOrEqual(tokens['space.4']);
    expect(await style(number(), 'text-overflow')).toBe('ellipsis');
    await showcase.picture('table-number-narrowest');
  });
});

it('a number that looks like thousands is refused where it was typed (17.1, rule 10)', async () => {
  await open('Elements');
  const sentence = 'Enter 5000 or 5.0. “5.000” can be read both ways.';
  await cell('EL-018', 'props.metrics.mass').dblclick();
  await type('5.000');
  await press('Enter');
  await poll(() => showcase.page.locator('.table__cell-message').textContent()).toBe(sentence);
  await showcase.picture('table-cell-thousands');
  // All of the sentence can be read: near the end of the table it hangs to the other side.
  const [table, message] = [await box(grid()), await box(showcase.page.getByText(sentence))];
  expect(message.x).toBeGreaterThanOrEqual(table.x);
  expect(message.x + message.width).toBeLessThanOrEqual(table.x + table.width);
  await press('Escape');

  const property = showcase.page.locator('.prop[data-field="props.metrics.mass"]');
  await property.locator('.prop__value').click();
  await type('5.000');
  await press('Enter');
  await property.getByText(sentence).waitFor();
  await showcase.picture('inspector-thousands');
  await property.locator('input').fill('5,5');
  await press('Enter');
  await poll(() => cell('EL-018', 'props.metrics.mass').textContent()).toBe('5.5 g');
});

describe('a table looks like the pattern', () => {
  it('in its sizes, light and dark, with groups and a filter', async () => {
    await open('Requirements');
    await button('All requirements').click();
    await showcase.page.getByRole('menuitemcheckbox', { name: 'Requirements by priority' }).click();
    await showcase.page.getByText('Priority: Must').waitFor();
    await cell('REQ-003', 'title').click();
    await showcase.page.mouse.move(700, 850);
    await showcase.picture('table-groups-light');
    await showcase.setTheme('dark');
    await showcase.picture('table-groups-dark');
    await showcase.setTheme('light');

    expect((await box(showcase.page.locator('.view-bar'))).height).toBe(
      tokens['size.viewbar.height'],
    );
    expect((await box(grid().getByRole('row').first())).height).toBe(
      tokens['size.table.header-height'],
    );
    const group = row('Priority: Must');
    for (const one of [group, row('REQ-001'), row('REQ-003')]) {
      expect((await box(one)).height).toBe(tokens['size.table.row-height']);
    }
    expect((await box(row('REQ-001'))).y - (await box(group)).y).toBe(
      tokens['size.table.row-height'],
    );
    // The first cell below a group is indented, the others keep to their column.
    expect(await style(cell('REQ-001', 'key'), 'padding-left')).toBe(
      `${String(tokens['size.table.group-indent'])}px`,
    );
    expect(await style(cell('REQ-001', 'title'), 'padding-left')).toBe(
      `${String(tokens['space.4'])}px`,
    );
    expect((await box(cell('REQ-001', 'title'))).x).toBe((await box(head('Title'))).x);
    expect((await box(head('Title'))).width).toBe(380);
    expect((await box(head('Status'))).width).toBe(tokens['size.table.column.choice']);
    const chip = showcase.page.locator('.view-bar > .chip');
    expect((await box(chip)).height).toBe(tokens['size.control.sm']);
    expect(await style(group, 'background-color')).toBe(await colorOf('--color-surface-header'));
    expect(await style(row('REQ-003'), 'background-color')).toBe(
      await colorOf('--color-state-selected'),
    );
    // Without the focus, the selection steps back.
    await showcase.page.locator('[data-zone="inspector"]').focus();
    expect(await style(row('REQ-003'), 'background-color')).toBe(
      await colorOf('--color-state-selected-inactive'),
    );
    expect(await style(row('REQ-003'), 'box-shadow')).toBe('none');
  });

  it('with the elements of the sample project', async () => {
    await open('Elements');
    await cell('EL-003', 'title').click();
    await showcase.picture('table-elements-light');
    await showcase.setTheme('dark');
    await showcase.picture('table-elements-dark');
    await showcase.setTheme('light');
    // Numbers and their heads stand at the right.
    const quantity = await box(cell('EL-012', 'props.quantity').locator('span').first());
    const column = await box(head('Quantity'));
    expect(quantity.x + quantity.width).toBeCloseTo(column.x + column.width - tokens['space.4'], 0);
    // "Electronics" has room, the others are counted.
    expect(await cell('EL-001', 'props.disciplines').textContent()).toBe('Electronics+2');
  });

  it('while a cell is edited and refused, and with its forms', async () => {
    await open('Elements');
    await cell('EL-002', 'props.quantity').dblclick();
    await type('0');
    await press('Enter');
    const message = showcase.page.locator('.table__cell-message');
    await message.waitFor();
    await showcase.picture('table-cell-refused');
    const field = await box(cell('EL-002', 'props.quantity'));
    expect((await box(message)).y).toBe(field.y + field.height + tokens['space.1']);
    await press('Escape');

    await cell('EL-002', 'props.disciplines').dblclick();
    await showcase.page.getByRole('listbox').waitFor();
    await showcase.picture('table-cell-choices');
    await press('Escape');

    await cell('EL-001', 'props.metrics.mass').dblclick();
    await showcase.page.getByRole('button', { name: 'Unit: g' }).click();
    await showcase.page.getByRole('menuitemcheckbox', { name: 'kg' }).waitFor();
    await showcase.picture('table-cell-quantity');
    await press('Escape');
    await press('Escape');

    await button('Add filter').click();
    await showcase.page.getByRole('dialog', { name: 'Filter' }).waitFor();
    await showcase.picture('table-filter-form');
    await press('Escape');
    await button('Columns').click();
    await showcase.page.getByRole('dialog', { name: 'Columns' }).waitFor();
    await showcase.picture('table-columns');
    await press('Escape');
    await button('All elements').click();
    await showcase.page.getByRole('menu').waitFor();
    await showcase.picture('table-views');
    await press('Escape');
  });

  it('where there is nothing to show', async () => {
    const files = { ...loadSampleProject(), 'data/functions.jsonl': '', 'data/links.jsonl': '' };
    await open('Functions', { projects: [{ files }] });
    await showcase.page.getByText('No functions yet').waitFor();
    await showcase.picture('table-empty');
    await go('Elements');
    await press('Meta+f');
    await type('gyroscope');
    await showcase.page.getByText('Nothing found').waitFor();
    await showcase.picture('table-not-found');
    // The last row stays in sight in both.
    expect(await grid().getByText('New element').isVisible()).toBe(true);
  });

  it('in the smallest window, where marks and tools give way (7.9)', async () => {
    await open('Elements', { size: { width: 1024, height: 640 } });
    const filter = [
      { field: 'props.label', op: 'eq', value: 'Component' },
      { field: 'props.manufacturer', op: 'not-empty' },
      { field: 'title', op: 'contains', value: 'a' },
    ];
    const columns = [{ field: 'key' }, { field: 'title' }];
    const props = { kind: 'table', target: 'element', columns, filter };
    await run('object.create', { type: 'view', title: 'Bought parts', props });
    await button('All elements').click();
    await showcase.page.getByRole('menuitemcheckbox', { name: 'Bought parts' }).click();
    const more = showcase.page.getByRole('button', { name: /^\+\d$/ });
    await more.waitFor();
    await showcase.picture('table-smallest');
    const bar = await box(showcase.page.locator('.view-bar'));
    const last = await box(button('New element'));
    expect(last.x + last.width).toBeLessThanOrEqual(bar.x + bar.width);
    // Nothing is lost: the rest is one click away.
    await more.click();
    expect(await showcase.page.getByRole('dialog').getByRole('button').count()).toBeGreaterThan(1);
    await press('Escape');
    await button('More').click();
    await showcase.page.getByRole('menuitem', { name: 'Columns' }).click();
    const list = showcase.page.getByRole('dialog', { name: 'Columns' });
    await list.waitFor();
    await press('Escape');
    await list.waitFor({ state: 'detached' });
    await poll(() => focusedName()).toBe('More');
  });
});

const colorOf = (name: string) =>
  showcase.page.evaluate((variable) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = `var(${variable})`;
    document.body.append(probe);
    const { backgroundColor } = getComputedStyle(probe);
    probe.remove();
    return backgroundColor;
  }, name);
const zoneOfFocus = () =>
  showcase.page.evaluate(
    () => document.activeElement?.closest<HTMLElement>('[data-zone]')?.dataset['zone'],
  );
const focusedName = () => showcase.page.evaluate(() => document.activeElement?.textContent);

describe('the head of a table with the pointer (10.3)', () => {
  it('changes the width, fits it to the content and changes the order', async () => {
    await open('Elements');
    const edge = head('Title').locator('.table__resize');
    const start = await box(head('Title'));
    const grip = await middle(edge);
    await pull(edge, { x: grip.x + 60, y: grip.y }, async () => {
      expect((await box(head('Title'))).width).toBe(start.width + 60);
      expect((await box(cell('EL-001', 'title'))).width).toBe(start.width + 60);
    });
    await poll(async () => (await box(head('Title'))).width).toBe(start.width + 60);
    // It did not sort.
    expect(await head('Title').getAttribute('aria-sort')).toBeNull();
    await undo();
    await poll(async () => (await box(head('Title'))).width).toBe(start.width);

    await head('Disciplines').locator('.table__resize').dblclick();
    await poll(() => cell('EL-001', 'props.disciplines').textContent()).toBe(
      'ElectronicsMechanicalSoftware',
    );

    // Pulled in front of "Title".
    const { x, y } = await box(head('Title'));
    await pull(head('Label'), { x: x + 4, y: y + 10 });
    await poll(() => showcase.page.getByRole('columnheader').allTextContents()).toEqual([
      'Key',
      'Label',
      'Title',
      'Disciplines',
      'Qty',
      'Mass',
      'Manufacturer',
    ]);
    await undo();
    await poll(() => showcase.page.getByRole('columnheader').allTextContents()).toEqual([
      'Key',
      'Title',
      'Label',
      'Disciplines',
      'Qty',
      'Mass',
      'Manufacturer',
    ]);
  });

  it('keeps the grip of the last column inside of the table, where it still works', async () => {
    await open('Elements');
    // The columns are together exactly as wide as the place for them.
    const heads = await showcase.page.getByRole('columnheader').all();
    const widths = await Promise.all(heads.map(async (one) => (await box(one)).width));
    const room = await grid().evaluate(({ clientWidth }) => clientWidth);
    expect(widths.reduce((sum, width) => sum + width, 0)).toBe(room);
    expect(await sideways()).toBe(0);

    const last = head('Manufacturer');
    const edge = last.locator('.table__resize');
    const start = await box(last);
    const at = await box(edge);
    expect(at.x + at.width).toBe(start.x + start.width);
    // The edge of the inspector lies over the end of it; enough is left to grip.
    const seen = await edge.evaluate((element) => {
      const { left, right, top } = element.getBoundingClientRect();
      const steps = Array.from({ length: 2 * (right - left) }, (_, step) => left + step / 2);
      return steps.filter((x) => document.elementFromPoint(x, top + 10) === element).length / 2;
    });
    expect(seen).toBeGreaterThanOrEqual(4);
    const pullBy = async (by: number) => {
      const { x, y } = await box(edge);
      const { width } = await box(last);
      const { mouse } = showcase.page;
      await mouse.move(x + 2, y + 10);
      await mouse.down();
      await mouse.move(x + 2 + by, y + 10, { steps: 6 });
      if (by < 0) await showcase.picture('table-last-column-pulled');
      await mouse.up();
      await poll(async () => (await box(last)).width).toBe(width + by);
    };
    await pullBy(-30);
    await pullBy(50);
    expect(await last.getAttribute('aria-sort')).toBeNull();
    expect(await sideways()).toBe(20);
    // As wide as "Texas Instruments" needs it.
    await grid().evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await edge.dblclick({ position: { x: 2, y: 10 } });
    await poll(async () => (await box(last)).width).toBeLessThan(start.width);
    const name = await insideOf(cell('EL-006', 'props.manufacturer'), '.shortened', '.shortened');
    expect(name.right).toBeGreaterThanOrEqual(tokens['space.4']);
    const isShortened = await cell('EL-006', 'props.manufacturer')
      .locator('.shortened')
      .evaluate(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth);
    expect(isShortened).toBe(false);
  });

  it('shows the whole text of a cell that is too narrow for it', async () => {
    await open('Functions');
    await cell('FN-002', 'description').hover();
    // A hand never moves in a single jump.
    const { x, y } = await middle(cell('FN-002', 'description'));
    await showcase.page.mouse.move(x + 3, y + 1, { steps: 3 });
    const tooltip = showcase.page.locator('.tooltip');
    await tooltip.waitFor();
    expect(await tooltip.textContent()).toContain('Scroll and select on the touchwheel');
    // What has room needs none.
    await cell('FN-002', 'key').hover();
    await tooltip.waitFor({ state: 'detached' });
  });

  it('stays while the rows move, and only rows in sight are there', async () => {
    await open('Elements', { size: { width: 1440, height: 640 } });
    const before = await box(head('Key'));
    await grid().evaluate((element) => {
      element.scrollTop = 200;
    });
    await poll(() => row('EL-001').count()).toBe(1);
    expect((await box(head('Key'))).y).toBe(before.y);
  });
});

describe('a table with real keys (point 4)', () => {
  it('is worked with from the first row to the last without the pointer', async () => {
    await open('Elements');
    const focused = () => grid().getAttribute('aria-activedescendant');
    const cursor = () =>
      grid().evaluate(
        (element) =>
          document.getElementById(element.getAttribute('aria-activedescendant') ?? '')?.textContent,
      );
    // The view has the focus since its tab was opened.
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowRight');
    expect(await cursor()).toBe('Mainboard');
    expect(await focused()).not.toBeNull();
    // The ring is there, right inside of the cell.
    const ring = cell('EL-002', 'title');
    expect(await style(ring, 'outline-style')).toBe('solid');
    expect(await style(ring, 'outline-width')).toBe('2px');
    await type('Main board');
    await press('Enter');
    await poll(() => look('EL-002')).toMatchObject({ title: 'Main board' });
    await poll(cursor).toBe('ESP32 module');
    await undo();
    await poll(() => look('EL-002')).toMatchObject({ title: 'Mainboard' });

    // A choice, by its first letter; several values with the space bar.
    await press('ArrowRight');
    await press('ArrowRight');
    await press('Enter');
    await showcase.page.getByRole('listbox').waitFor();
    await press('ArrowDown');
    await press('Space');
    await press('Enter');
    // The field of the cell shows both already; the keys mean the table only after it.
    await showcase.page.locator('.table__cell--editing').waitFor({ state: 'detached' });
    await poll(() => cell('EL-003', 'props.disciplines').textContent()).toBe(
      'ElectronicsMechanical',
    );

    // Head: sort and width.
    await press('Meta+ArrowUp');
    await press('ArrowUp');
    await press('Home');
    await press('ArrowRight');
    await press('Enter');
    await poll(() => head('Title').getAttribute('aria-sort')).toBe('ascending');
    const { width } = await box(head('Title'));
    await press('Shift+ArrowRight');
    await poll(async () => (await box(head('Title'))).width).toBe(width + tokens['space.4']);

    // The end of the table: a new object. Then back into the bar and out of the table.
    await press('Meta+ArrowDown');
    await press('ArrowDown');
    await type('Antenna');
    await press('Enter');
    await press('Escape');
    await poll(() => look('EL-023')).toMatchObject({ title: 'Antenna' });
    await press('Shift+Tab');
    await poll(focusedName).toBe('New element');
    await press('Tab');
    await press('F6');
    expect(await zoneOfFocus()).toBe('inspector');
  });

  it('keeps F2 for the cell, and shows no ring after a click', async () => {
    await open('Elements', { system: 'windows' });
    await cell('EL-002', 'props.label').click();
    expect(await style(cell('EL-002', 'props.label'), 'outline-style')).toBe('none');
    await press('F2');
    await type('Board');
    await press('Enter');
    await poll(() => cell('EL-002', 'props.label').textContent()).toBe('Board');
    expect(await look('EL-002')).toMatchObject({ title: 'Mainboard' });
  });

  it('keeps what was typed when the view goes away (8.3)', async () => {
    await open('Elements');
    const board = cell('EL-002', 'title');
    const typeInto = async (text: string) => {
      await go('Elements');
      await board.dblclick();
      await type(text);
    };
    const title = async () => (await look('EL-002'))?.title;
    await typeInto('Closed');
    await press('Meta+w');
    await poll(title).toBe('Closed');
    await typeInto('Left');
    await press('Meta+3');
    await poll(title).toBe('Left');
    // A click with no time between pressing and releasing, as a trackpad makes it.
    await typeInto('Clicked');
    const { x, y } = await middle(button('Functions'));
    await showcase.page.mouse.click(x, y);
    await poll(title).toBe('Clicked');
    await typeInto('Given up');
    await press('Escape');
    await press('Meta+w');
    await go('Functions');
    expect(await title()).toBe('Clicked');

    await go('Elements');
    await button('New element').click();
    await type('Antenna');
    await press('Meta+w');
    await poll(() => look('EL-023')).toMatchObject({ title: 'Antenna' });

    // The tree has the same field.
    await go('Structure');
    await showcase.page.getByRole('treeitem', { name: 'EL-003' }).click();
    await press('F2');
    await type('Controller');
    await press('Meta+w');
    await poll(() => look('EL-003')).toMatchObject({ title: 'Controller' });
  });

  it('shows the whole text of a cell for the keys as well (8.11)', async () => {
    await open('Functions');
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowRight');
    await press('ArrowRight');
    const tooltip = showcase.page.locator('.tooltip');
    await tooltip.waitFor();
    expect(await tooltip.textContent()).toContain('Scroll and select on the touchwheel');
    await press('ArrowLeft');
    await tooltip.waitFor({ state: 'detached' });
    // The title has room.
    await showcase.page.waitForTimeout(2 * tokens['motion.delay.tooltip']);
    expect(await tooltip.count()).toBe(0);
  });

  it('edits a long text in a field of its own', async () => {
    await open('Functions');
    await cell('FN-004', 'description').dblclick();
    const area = showcase.page.getByRole('textbox', { name: 'Description' });
    await area.waitFor();
    await showcase.picture('table-cell-text');
    const { height } = await box(area);
    expect(height).toBeGreaterThanOrEqual(tokens['size.editor.min-height']);
    await area.fill('One\ntwo');
    await press('Meta+Enter');
    await poll(() => cell('FN-004', 'description').textContent()).toBe('One');
  });
});

describe('the structure tree (10.8)', () => {
  const place = (key: string) => showcase.page.getByRole('treeitem', { name: key });
  const heading = () => showcase.page.locator('.tree__row--heading');

  it('shows all elements, those that nobody has placed below, light and dark', async () => {
    await open('Structure', { projects: [withUnplaced()] });
    const elements = graph.objects('element');
    expect(await showcase.page.getByRole('treeitem').count()).toBe(elements.length);
    await place('EL-003').click();
    await showcase.picture('tree-light');
    await showcase.setTheme('dark');
    await showcase.picture('tree-dark');
    await showcase.setTheme('light');

    const root = place('EL-001');
    expect((await box(root)).height).toBe(tokens['size.row.md']);
    const inner = async (key: string) => (await box(place(key).locator('.objref'))).x;
    expect((await inner('EL-002')) - (await inner('EL-001'))).toBe(tokens['size.tree.indent']);
    expect((await inner('EL-003')) - (await inner('EL-002'))).toBe(tokens['size.tree.indent']);
    // Not placed: at the level of the device, with a sign of its own.
    expect(await inner('EL-017')).toBe(await inner('EL-001'));
    expect(await place('EL-017').locator('[data-icon="unplaced"]').count()).toBe(1);
    expect(await heading().textContent()).toBe('Not placed1');
    expect((await box(heading())).y).toBeLessThan((await box(place('EL-017'))).y);
    expect(await place('EL-002').locator('.tree__count').textContent()).toBe(
      String(graph.neighbors(idOf('EL-002'), { type: 'contains', direction: 'out' }).length),
    );
  });

  it('moves an element with the pointer, as one step, but never into itself', async () => {
    await open('Structure', { projects: [withUnplaced()] });
    await pull(place('EL-017'), await middle(place('EL-013')), async () => {
      expect(await style(place('EL-013'), 'outline-style')).toBe('dashed');
      expect(await style(place('EL-013'), 'background-color')).toBe(
        await colorOf('--color-state-drop-target'),
      );
      expect(await style(place('EL-017'), 'opacity')).toBe('0.35');
      await showcase.picture('tree-moving');
    });
    await poll(() => look('EL-017')).toMatchObject({ parent: 'EL-013' });
    expect(await showcase.page.locator('.tree__row--heading').count()).toBe(0);
    await undo();
    await poll(() => look('EL-017')).toMatchObject({ parent: undefined });

    // The mainboard into one of its own child elements: no mark, no effect.
    await pull(place('EL-002'), await middle(place('EL-003')), async () => {
      expect(await style(place('EL-003'), 'outline-style')).toBe('none');
    });
    // The device cannot be moved at all.
    await pull(place('EL-001'), await middle(place('EL-018')));
    expect(await look('EL-002')).toMatchObject({ parent: 'EL-001' });
    expect(await look('EL-001')).toMatchObject({ parent: undefined });
    expect(await place('EL-002').getAttribute('class')).not.toContain('dragging');
  });

  it('takes an element out of its place with the pointer, as one step (Nr. 91, P2)', async () => {
    await open('Structure', { projects: [withUnplaced()] });
    // Out of the enclosure, onto the group.
    await pull(place('EL-019'), await middle(heading()), async () => {
      expect(await style(heading(), 'outline-style')).toBe('dashed');
      expect(await style(heading(), 'background-color')).toBe(
        await colorOf('--color-state-drop-target'),
      );
      await showcase.picture('tree-taking-out');
    });
    await poll(() => look('EL-019')).toMatchObject({ parent: undefined });
    expect(await heading().textContent()).toBe('Not placed2');
    await poll(() => place('EL-019').getAttribute('aria-selected')).toBe('true');
    expect((await box(place('EL-019'))).y).toBeGreaterThan((await box(heading())).y);
    await undo();
    await poll(() => look('EL-019')).toMatchObject({ parent: 'EL-018' });
    expect(await heading().textContent()).toBe('Not placed1');

    // What is not placed anyway has nothing to gain there, and the device never goes.
    for (const key of ['EL-017', 'EL-001']) {
      await pull(place(key), await middle(heading()), async () => {
        expect(await style(heading(), 'outline-style')).toBe('none');
      });
    }
    expect(await place('EL-017').getAttribute('class')).not.toContain('dragging');
    expect(await heading().textContent()).toBe('Not placed1');
  });

  it('takes an element out of its place where nothing is unplaced yet', async () => {
    await open('Structure');
    expect(await heading().count()).toBe(0);
    const area = await box(view());
    const below = { x: area.x + area.width / 2, y: area.y + area.height - 60 };
    await pull(place('EL-019'), below, async () => {
      expect(await style(heading(), 'outline-style')).toBe('dashed');
      await showcase.picture('tree-taking-out-first');
    });
    await poll(() => look('EL-019')).toMatchObject({ parent: undefined });
    expect(await heading().textContent()).toBe('Not placed1');
    await undo();
    await poll(() => look('EL-019')).toMatchObject({ parent: 'EL-018' });
    await poll(() => heading().count()).toBe(0);

    // The group comes while something is pulled, and goes with a pull that ends elsewhere.
    await pull(place('EL-019'), await middle(button('New element')), async () => {
      expect(await heading().count()).toBe(1);
      expect(await style(heading(), 'outline-style')).toBe('none');
    });
    await poll(() => heading().count()).toBe(0);
    expect(await look('EL-019')).toMatchObject({ parent: 'EL-018' });
  });

  it('takes an element out of a tree that leaves no free place below it', async () => {
    await open('Structure', { size: { width: 1024, height: 640 } });
    await view().evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    const [low, edge] = [await box(place('EL-019')), await box(view())];
    const { mouse } = showcase.page;
    await mouse.move(low.x + low.width / 2, low.y + low.height / 2);
    await mouse.down();
    // Near the edge the tree moves on until the group is there.
    for (let step = 0; step < 6; step++) {
      await mouse.move(low.x + low.width / 2 + step, edge.y + edge.height - 6);
    }
    await poll(() => style(heading(), 'outline-style')).toBe('dashed');
    await mouse.up();
    await poll(() => look('EL-019')).toMatchObject({ parent: undefined });
  });

  it('moves an element with the keys, and says why a circle is refused', async () => {
    await open('Structure', { projects: [withUnplaced()] });
    await place('EL-017').click();
    await press('Meta+x');
    expect(await style(place('EL-017'), 'opacity')).toBe('0.35');
    const { page } = showcase;
    // Up to the enclosure.
    for (let step = 0; step < 40; step++) {
      if ((await place('EL-018').getAttribute('class'))?.includes('drop-target')) break;
      await press('ArrowUp');
    }
    expect(await place('EL-018').getAttribute('class')).toContain('drop-target');
    await press('Meta+v');
    await poll(() => look('EL-017')).toMatchObject({ parent: 'EL-018' });
    expect(await place('EL-017').getAttribute('aria-selected')).toBe('true');
    await undo();
    await poll(() => look('EL-017')).toMatchObject({ parent: undefined });

    await place('EL-002').click();
    await press('Meta+x');
    await press('ArrowDown');
    expect(await place('EL-003').getAttribute('class')).not.toContain('drop-target');
    await press('Meta+v');
    // It is there twice: to be seen and to be read aloud.
    await page
      .getByText('Can’t move “Mainboard” into one of its own child elements.')
      .first()
      .waitFor();
    expect(await look('EL-002')).toMatchObject({ parent: 'EL-001' });

    // Given up.
    await place('EL-017').click();
    await press('Meta+x');
    await press('ArrowUp');
    await press('Escape');
    expect(await place('EL-017').getAttribute('class')).not.toContain('dragging');
    expect(await look('EL-017')).toMatchObject({ parent: undefined });
  });

  it('opens, closes, selects, renames and makes elements with the keys', async () => {
    await open('Structure');
    await press('ArrowDown');
    expect(await place('EL-001').getAttribute('aria-selected')).toBe('true');
    await press('ArrowRight');
    expect(await place('EL-002').getAttribute('aria-selected')).toBe('true');
    await press('ArrowLeft');
    expect(await place('EL-002').getAttribute('aria-expanded')).toBe('false');
    expect(await place('EL-003').count()).toBe(0);
    await press('ArrowRight');
    await press('Shift+ArrowDown');
    await press('Shift+ArrowDown');
    expect(await showcase.page.getByRole('treeitem', { selected: true }).count()).toBe(3);
    await press('ArrowLeft');
    expect(await place('EL-002').getAttribute('aria-selected')).toBe('true');
    await press('ArrowLeft');
    // An object that is selected elsewhere opens what it lies in.
    await run('project.update', { description: 'x' });
    await showcase.page.evaluate((id) => {
      const { app } = globalThis as unknown as { app: { show(ids: readonly string[]): void } };
      app.show([id]);
    }, idOf('EL-003'));
    await place('EL-003').waitFor();

    await press('F2');
    await type('Controller');
    await press('Enter');
    await poll(() => look('EL-003')).toMatchObject({ title: 'Controller' });
    await showcase.page.getByRole('textbox', { name: 'Title' }).waitFor({ state: 'detached' });
    await press('F2');
    await press('Backspace');
    await press('Enter');
    await showcase.page.getByText('A title is required.').waitFor();
    await press('Escape');
    await press('Meta+n');
    await type('Antenna');
    await press('Enter');
    await poll(() => look('EL-023')).toMatchObject({ title: 'Antenna' });
    await poll(() => place('EL-023').getAttribute('aria-selected')).toBe('true');
    // "Open" goes on in the inspector, even if it was closed.
    await press('Meta+Shift+b');
    await view().focus();
    await press('Enter');
    await poll(zoneOfFocus).toBe('inspector');
  });
});

describe('a hidden module (T9)', () => {
  it('leaves tables and tree without its objects', async () => {
    await open('Requirements');
    await run('project.setModules', { hidden: ['requirements'] });
    await poll(() => button('Engineering').count()).toBe(0);
    expect(await grid().count()).toBe(0);
    await go('Structure');
    expect(await showcase.page.getByRole('treeitem').count()).toBe(graph.objects('element').length);
    await run('project.setModules', { hidden: [] });
    await go('Requirements');
    await row('REQ-001').waitFor();
  });
});
