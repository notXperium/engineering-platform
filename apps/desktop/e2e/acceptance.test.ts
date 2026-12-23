// The acceptance of the stage (05-teststrategie.md, section 5, T8): the whole
// structure of the sample project is made and linked in the window of the built
// application, with the real service and real files, and is the same after a new
// start. The same without a window: packages/host/src/acceptance.test.ts.

import {
  descriptionOf,
  keyOf,
  propsOf,
  statusOf,
  titleOf,
  type Graph,
  type ModelObject,
  type ProjectFiles,
} from '@platform/core/model';
import { differencesBetween, sampleWith } from '@platform/testing';
import { choiceTexts, phaseTexts } from '@platform/texts';
import { afterAll, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { RealWindow, type Place } from './real-window.ts';

const sample = sampleWith();
const window = new RealWindow();
afterAll(async () => {
  console.log(`${process.platform}, the acceptance in the window\n${window.times.join('\n')}`);
  await window.cleanUp();
});

/** Without the views, which are compared on their own, and what this stage cannot make. */
function structureOf(graph: Graph): Graph {
  return graph.with({ deleteObjects: graph.objects('view').map(({ id }) => id) });
}
const differences = () =>
  differencesBetween(structureOf(window.graph()), structureOf(sample), {
    without: { variants: true },
  });

const byKey = (type: string): readonly ModelObject[] =>
  sample.objects(type).toSorted((a, b) => (nameOf(a) < nameOf(b) ? -1 : 1));
const nameOf = (object: ModelObject): string => keyOf(object) ?? titleOf(object) ?? '';
const nameFor = (id: string): string => nameOf(sample.object(id) ?? { id, type: '' });
const linksFrom = (object: ModelObject, type: string) =>
  sample.linksOf(object.id, { type, direction: 'out' }).map((link) => ({
    to: nameFor(link.target),
    props: (link.props ?? {}) as Readonly<Record<string, string>>,
  }));
const linksTo = (object: ModelObject, type: string): readonly string[] =>
  sample
    .linksOf(object.id, { type, direction: 'in' })
    .map(({ source }) => nameFor(source))
    .toSorted();
/** The word that stands in the window for this value. */
function wordFor(type: keyof typeof choiceTexts, field: string, value: unknown): string {
  const fields: Readonly<Record<string, Readonly<Record<string, string>>>> = choiceTexts[type];
  const word = fields[field]?.[String(value)];
  if (word === undefined) throw new Error(`There is no word for "${String(value)}" in ${field}.`);
  return word;
}
/** As a user types it. */
function typed(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return `${value}`;
  throw new Error(`Nobody types ${JSON.stringify(value)}`);
}
const property = (object: ModelObject, name: string) => propsOf(object)[name];

/** The objects by what they have in this property, so that all of one value are set together. */
function groupsBy(objects: readonly ModelObject[], name: string) {
  const groups = new Map<string, string[]>();
  for (const object of objects) {
    const value = property(object, name);
    if (value === undefined) continue;
    const text = JSON.stringify(value);
    groups.set(text, [...(groups.get(text) ?? []), nameOf(object)]);
  }
  return [...groups].map(([text, keys]) => ({
    value: JSON.parse(text) as string | string[],
    keys,
  }));
}

it(
  'the sample project is made in the window, and is the same after a new start',
  { timeout: 900_000 },
  async () => {
    await window.step('start with nothing', async () => {
      await window.start();
      await window.page.getByText('No projects yet').waitFor();
    });
    await window.step('create the project', createProject);
    await window.step('elements in the graph, with the keys', elementsInTheGraph);
    await window.step('elements in the table', elementsInTheTable);
    await window.step('put them where they belong', placeElements);
    await window.step('properties of the elements', propertiesOfElements);
    await window.step('functions', functions);
    await window.step('interfaces', interfaces);
    await window.step('ends of the interfaces', ends);
    await window.step('requirements', requirements);
    await window.step('notes', notes);
    await window.step('links', links);
    await window.step('everything is there', async () => {
      await poll(differences).toEqual([]);
    });
    await window.step('what is not finished is found', unfinished);
    await window.step('places in the graph', places);
    await window.step('a view of a table', tableView);
    let before: { files: ProjectFiles; look: Awaited<ReturnType<typeof look>> } | undefined;
    await window.step('end and start again', async () => {
      before = { files: window.files(), look: await look() };
      await window.quit();
      await window.start();
      await window.page.getByRole('row').filter({ hasText: 'Tangara' }).dblclick();
      await window.page.getByRole('navigation').waitFor();
    });
    await window.step('nothing has changed', async () => {
      expect(differences()).toEqual([]);
      expect(window.files()).toEqual(before?.files);
      const after = await look();
      expect(after).toEqual(before?.look);
      expect(propsOf(view(NAME))['sort']).toEqual(SORT);
      expect(after.table.heads.filter(([, sort]) => sort !== 'none' && sort !== null)).toEqual([
        ['Priority', 'ascending', expect.any(Number)],
      ]);
      // Read and written again at once: the same bytes.
      expect(window.rewritten()).toEqual(window.files());
    });
  },
);

async function createProject() {
  await window.button('Create project').click();
  const form = await window.dialog('Create project');
  await form.getByRole('textbox', { name: 'Name' }).fill('Tangara');
  const { description } = sample.project;
  await form.getByRole('textbox', { name: 'Description' }).fill(typed(description));
  await window.button('Create project', form).click();
  await window.box('EL-001').waitFor();
  // Until it has faded away it takes every Escape for itself. That the other keys
  // work at once is for closing-dialog.test.ts to see.
  await window.page.locator('.dialog').waitFor({ state: 'detached' });
}

const elements = byKey('element');
/** So many are made in the graph, with the mainboard and what it carries. */
const IN_GRAPH = 12;

async function elementsInTheGraph() {
  for (const element of elements.slice(1, IN_GRAPH)) {
    const [parent = ''] = linksTo(element, 'contains');
    await window.selectBox(parent);
    await window.press('Main+n');
    await window.nameIt(titleOf(element) ?? '');
    // The graph selects it, but only when the service has answered.
    await window.box(nameOf(element)).waitFor();
    await window.shows(nameOf(element));
  }
}

async function elementsInTheTable() {
  await window.go('System', 'Elements');
  await window.typeRows(
    'element',
    elements.slice(IN_GRAPH).map((one) => titleOf(one) ?? ''),
  );
}

async function placeElements() {
  // One is pulled in the tree; the others go to their parent together, with the keys.
  await window.go('System', 'Structure');
  const line = (key: string) => window.page.getByRole('treeitem', { name: key });
  await window.pull(await window.middle(line('EL-013')), await window.middle(line('EL-001')));
  await poll(() => line('EL-013').getAttribute('aria-level')).toBe('2');
  await window.go('System', 'Elements');
  const others = elements.slice(IN_GRAPH + 1);
  const parents = new Set(others.flatMap((one) => linksTo(one, 'contains')));
  for (const parent of parents) {
    await window.selectRows(
      others.filter((one) => linksTo(one, 'contains').includes(parent)).map(nameOf),
    );
    await window.linkTo('Part of', parent);
  }
  await poll(() => window.page.locator('.review').innerText()).toContain('Nothing');
}

async function propertiesOfElements() {
  const text = (value: string | readonly string[]) => (typeof value === 'string' ? value : '');
  for (const { value, keys } of groupsBy(elements, 'disciplines')) {
    await window.selectRows(keys);
    const names = [value].flat().map((one) => wordFor('element', 'props.disciplines', one));
    await window.choosesIn(window.property('props.disciplines'), ...names);
  }
  for (const { value, keys } of groupsBy(elements, 'label')) {
    await window.selectRows(keys);
    await window.fill(window.property('props.label'), text(value));
  }
  for (const { value, keys } of groupsBy(elements, 'phase')) {
    await window.selectRows(keys);
    const phases: Readonly<Record<string, string>> = phaseTexts;
    await window.choosesIn(window.property('props.phase'), phases[text(value)] ?? '');
  }
  // The device alone has a mass, which is a total.
  await window.selectRow('EL-001');
  const mass = window.property('props.metrics.mass');
  await mass.locator('.prop__value').click();
  await mass.locator('input').fill('150');
  await mass.getByRole('switch', { name: 'Total value' }).click();
  await mass.locator('input').press('Enter');
  await mass.getByText('Total', { exact: true }).waitFor();

  await window.showColumns('Description', 'Model', 'Part number');
  for (const element of elements) {
    const key = nameOf(element);
    for (const name of ['manufacturer', 'model', 'partNumber', 'quantity']) {
      const value = property(element, name);
      if (value !== undefined) await window.write(key, `props.${name}`, typed(value), 'text');
    }
    await describe(element);
  }
}

/** In the cell of the table that is shown. */
async function describe(object: ModelObject) {
  const text = descriptionOf(object);
  if (text !== undefined) await window.write(nameOf(object), 'description', text, 'markdown');
}

async function functions() {
  await window.go('System', 'Functions');
  const all = byKey('function');
  await window.typeRows(
    'function',
    all.map((one) => titleOf(one) ?? ''),
  );
  for (const one of all) await describe(one);
}

async function interfaces() {
  const all = byKey('interface');
  const [first, second, ...others] = all.map((one) => titleOf(one) ?? '');
  const [firstKey = '', secondKey = ''] = all.map(nameOf);
  await window.go('System', 'System graph');
  // The first one with the pointer, from box to box; the second one with the keys.
  await window.still(window.box('EL-003'));
  await window.box('EL-003').hover();
  const from = window.box('EL-003').locator('.react-flow__handle-right');
  await window.pull(await window.middle(from), await window.middle(window.box('EL-004')));
  await window.fromMenu('New interface');
  await window.nameIt(first ?? '');
  await window.shows(firstKey);
  await window.selectBox('EL-003');
  await window.press('Main+l');
  await window.fromMenu('New interface');
  await window.pick('EL-014');
  await window.nameIt(second ?? '');
  await window.shows(secondKey);

  await window.go('System', 'Interfaces');
  await window.typeRows('interface', others);
  await window.showColumns('Description');
  for (const one of all) {
    const kind = wordFor('interface', 'props.kind', property(one, 'kind'));
    await window.write(nameOf(one), 'props.kind', kind, 'option');
    await window.write(nameOf(one), 'props.spec', typed(property(one, 'spec')), 'text');
    await describe(one);
  }
}

async function ends() {
  for (const one of byKey('interface')) {
    await window.selectRow(nameOf(one));
    for (const { to, props } of linksFrom(one, 'connects')) {
      const row = await window.addLink('Connects', to);
      if (Object.keys(props).length === 0) continue;
      await row.locator('.link-row__toggle').press('Enter');
      const detail = window.group('Connects').locator('.link-detail');
      for (const [name, value] of Object.entries(props)) {
        await window.fill(window.property(`props.${name}`, detail), value);
      }
      await row.locator('.link-row__toggle').press('Enter');
      await detail.waitFor({ state: 'detached' });
    }
  }
}

async function requirements() {
  await window.go('Engineering', 'Requirements');
  const all = byKey('requirement');
  await window.typeRows(
    'requirement',
    all.map((one) => titleOf(one) ?? ''),
  );
  await window.showColumns('Description', 'Rationale');
  for (const one of all) {
    const key = nameOf(one);
    for (const field of Object.keys(choiceTexts.requirement)) {
      const value = field === 'status' ? statusOf(one) : property(one, field.replace('props.', ''));
      const word = wordFor('requirement', field, value);
      // A new one is a draft already.
      if ((await window.cell(key, field).innerText()) !== word) {
        await window.write(key, field, word, 'option');
      }
    }
    const rationale = property(one, 'rationale');
    if (rationale !== undefined) {
      await window.write(key, 'props.rationale', typed(rationale), 'markdown');
    }
    await describe(one);
  }
}

async function notes() {
  // Those about an element are written in its inspector.
  for (const note of sample.objects('note')) {
    const text = [nameOf(note), descriptionOf(note)].join('\n');
    const [about] = linksFrom(note, 'concerns');
    if (about) {
      await window.go('System', 'Elements');
      await window.selectRow(about.to);
      await window.openSection('Notes');
      await window.button('Write a note').click();
      await window.page.getByRole('textbox', { name: 'Write a note' }).click();
      await window.typeText(text);
      await window.button('Add note').click();
      await window.inspector
        .locator('.note-row')
        .filter({ hasText: nameOf(note) })
        .waitFor();
    } else {
      await window.runFromPalette('New note');
      await window.page.locator('[data-row="new"] input').fill(nameOf(note));
      await window.press('Enter');
      await window.row(nameOf(note)).waitFor();
      await window.endNewRow();
    }
  }
  await window.go('History', 'Notes');
  await window.showColumns('Text');
  for (const note of sample.objects('note')) {
    await window.write(nameOf(note), 'props.date', clock(property(note, 'date')), 'text');
    if (linksFrom(note, 'concerns').length === 0) await describe(note);
  }
}

/** As it stands in the window: the time of this computer. */
function clock(stored: unknown): string {
  const moment = new Date(String(stored));
  const two = (part: number) => String(part).padStart(2, '0');
  const day = [moment.getFullYear(), two(moment.getMonth() + 1), two(moment.getDate())].join('-');
  return `${day} ${two(moment.getHours())}:${two(moment.getMinutes())}`;
}

async function links() {
  // At the other end, with the plus of a group in the inspector.
  await window.go('System', 'Functions');
  for (const one of byKey('function')) {
    await window.selectRow(nameOf(one));
    for (const source of linksTo(one, 'realizes')) await window.addLink('Realized by', source);
  }
  await window.go('Engineering', 'Requirements');
  for (const one of byKey('requirement')) {
    await window.selectRow(nameOf(one));
    for (const source of linksTo(one, 'satisfies')) await window.addLink('Satisfied by', source);
    for (const { to } of linksFrom(one, 'derives-from')) await window.addLink('Derived from', to);
  }
  // With "Link to": in the graph, in a table, and from the palette.
  await window.go('System', 'System graph');
  await window.zoomToFit();
  for (const one of elements) {
    for (const [type, relation] of [
      ['runs-on', 'Runs on'],
      ['depends-on', 'Depends on'],
    ] as const) {
      for (const { to } of linksFrom(one, type)) {
        await window.selectBox(nameOf(one));
        await window.linkTo(relation, to);
        // The graph selects the new line as soon as it is there.
        await window.inspector.getByRole('heading', { name: relation }).waitFor();
      }
    }
  }
  await window.go('System', 'Interfaces');
  for (const one of byKey('interface')) {
    for (const { to } of linksFrom(one, 'depends-on')) {
      await window.selectRow(nameOf(one));
      await window.linkTo('Depends on', to);
      await window.group('Depends on').getByText(to).waitFor();
    }
  }
  await window.go('System', 'Functions');
  for (const one of byKey('function')) {
    for (const { to } of linksFrom(one, 'relates-to')) {
      await window.selectRow(nameOf(one));
      await window.runFromPalette('Link to');
      await window.fromMenu('Relates to');
      await window.pick(to);
      await window.group('Relates to').getByText(to).waitFor();
    }
  }
}

async function unfinished() {
  await window.go('System', 'Elements');
  await window.runFromPalette('New element');
  await window.page.locator('[data-row="new"] input').fill('Loose element');
  await window.press('Enter');
  await window.row('Loose element').waitFor();
  await window.endNewRow();
  await window.go('System', 'Interfaces');
  await window.typeRows('interface', ['Open interface']);
  await window.selectRow('IF-014');
  await window.addLink('Connects', 'EL-003');

  await window.press('Main+j');
  const findings = window.page.locator('.review').getByRole('listitem');
  await poll(async () =>
    (await findings.allInnerTexts()).map((text) => text.split(/\s*\n\s*/)),
  ).toEqual([
    ['Warning', 'EL-023', 'Loose element', 'Not placed in the structure yet.', 'Show'],
    [
      'Warning',
      'IF-014',
      'Open interface',
      'This interface has only one end. An interface needs at least two.',
      'Show',
    ],
  ]);
  await window.picture('acceptance-review');

  // Both go again, one in the view where "Show" leads to.
  await window.button('Show', findings.first()).click();
  await window.page.getByRole('tab', { name: 'Elements', selected: true }).waitFor();
  for (const [view, key] of [
    ['Elements', 'EL-023'],
    ['Interfaces', 'IF-014'],
  ] as const) {
    await window.go('System', view);
    await window.selectRow(key);
    await window.press('Delete');
    await window.row(key).waitFor({ state: 'detached' });
  }
  await window.page.locator('.review').getByText('Nothing to review').waitFor();
  await window.press('Main+j');
  await poll(differences).toEqual([]);
}

/** The view of the graph gets the name and the layer it has in the sample project. */
async function places() {
  await window.go('System', 'System graph');
  await window.zoomToFit();
  for (const [key, x, y] of moved) {
    const from = await window.middle(window.box(key));
    await window.pull(from, { x: from.x + x, y: from.y + y });
    // Where it was let go, on the grid.
    await poll(async () => near(await window.middle(window.box(key)), from, x, y)).toBe(true);
    await poll(() => Object.keys(nodes())).toContain(key);
  }
  await window.button(/^Overview/).click();
  await window.fromMenu('Rename');
  await window.page.locator('.g-header input').fill('System graph');
  await window.press('Enter');
  await window.button('Functions', window.page.locator('.g-header')).click();
  await window.box('FN-001').waitFor();
  await poll(() => propsOf(view('System graph'))).toMatchObject({
    kind: 'graph',
    layers: ['functions'],
  });
}

const moved = [
  ['EL-012', 216, 0],
  ['EL-021', 0, 40],
  ['EL-022', -24, 16],
] as const;
const near = (now: Place, from: Place, x: number, y: number) =>
  Math.abs(now.x - from.x - x) <= 8 && Math.abs(now.y - from.y - y) <= 8;

function view(title: string): ModelObject {
  const found = window
    .graph()
    .objects('view')
    .find((one) => titleOf(one) === title);
  return found ?? { id: '', type: 'view' };
}

/** What is stored about the places of the boxes, by their keys. */
function nodes(): Readonly<Record<string, unknown>> {
  const graph = window.graph();
  const [first] = graph.objects('view').filter((one) => propsOf(one)['kind'] === 'graph');
  const stored = (first && propsOf(first)['nodes']) ?? {};
  return Object.fromEntries(
    Object.entries(stored).map(([id, place]) => [
      keyOf(graph.object(id) ?? { id, type: '' }) ?? id,
      place,
    ]),
  );
}

const NAME = 'Requirements by priority';
const SORT = [{ field: 'props.priority', dir: 'asc' }];

async function tableView() {
  const { page } = window;
  await window.go('Engineering', 'Requirements');
  await window.button(/^All requirements/).click();
  await window.fromMenu('New view');
  await page.getByRole('textbox', { name: 'Name' }).fill(NAME);
  await window.button('Create view').click();
  await window.button(NAME).waitFor();

  await window.button('Columns').click();
  for (const name of ['Kind', 'Description', 'Rationale']) {
    await page.getByRole('checkbox', { name, exact: true }).click();
  }
  await window.escape(page.locator('.popover'), 'detached');
  await page.getByRole('columnheader', { name: 'Kind' }).waitFor({ state: 'detached' });
  for (const [name, width] of [
    ['Key', 90],
    ['Title', 380],
  ] as const) {
    const head = page.getByRole('columnheader', { name, exact: true });
    const from = await window.middle(head.locator('.table__resize'));
    const before = (await head.boundingBox())?.width ?? 0;
    await window.pull(from, { x: from.x + width - before, y: from.y });
    await poll(async () => (await head.boundingBox())?.width).toBe(width);
  }

  await window.button('Add filter').click();
  const form = page.getByRole('dialog');
  await form.getByRole('combobox', { name: 'Field' }).click();
  await window.choose('Kind');
  await form.getByRole('combobox', { name: 'Condition' }).click();
  await window.choose('is not');
  await form.getByRole('combobox', { name: 'Value' }).click();
  await window.choose('Goal');
  await window.button('Add filter', form).click();
  await page.locator('.view-bar > .chip').waitFor();
  await window.button('Group').click();
  await window.fromMenu('Priority');
  await window.row('Priority: Must').waitFor();

  // Every table begins sorted by its key, so that would say nothing.
  const priority = page.getByRole('columnheader', { name: 'Priority', exact: true });
  await priority.click();
  await poll(() => priority.getAttribute('aria-sort')).toBe('ascending');

  // As in the sample project, but for one thing: the window sorts by one field
  // only (docs/design.md, 10.3), the sample project by priority and then key.
  const [wanted] = sample.objects('view').filter((one) => titleOf(one) === NAME);
  const expected = { ...(wanted && propsOf(wanted)), sort: SORT };
  await poll(() => propsOf(view(NAME))).toEqual(expected);
}

/** What the graph and the table show, and what is stored about the places. */
async function look() {
  const { page } = window;
  await window.go('Engineering', 'Requirements');
  await window.row('Priority: Must').waitFor();
  await page.mouse.move(0, 0);
  const table = {
    view: await page.locator('.view-bar__name').first().innerText(),
    heads: await page
      .getByRole('columnheader')
      .evaluateAll((all) =>
        all.map((head) => [
          head.textContent,
          head.getAttribute('aria-sort'),
          head.getBoundingClientRect().width,
        ]),
      ),
    chips: await page.locator('.view-bar > .chip').allTextContents(),
    rows: await page.locator('[role="row"][data-row]').allTextContents(),
  };
  await window.picture(`acceptance-view-${String(pictures++)}`);
  await window.go('System', 'System graph');
  await window.box('FN-001').waitFor();
  await window.zoomToFit();
  const boxes = await Promise.all(
    moved.map(async ([key]) => {
      const { x, y } = await window.middle(window.box(key));
      return [key, Math.round(x), Math.round(y)];
    }),
  );
  await window.picture(`acceptance-graph-${String(pictures++)}`);
  return { table, boxes, nodes: nodes() };
}
let pictures = 1;
