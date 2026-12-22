// The inspector in the real window: sizes, looks, real keys, the editor for
// Markdown under the policy for content, and the sections of the modules (AP8).
// Pictures land in dist/pictures; their pattern is
// docs/design/muster/05-inspector.html and docs/skizzen/v0.1a/03-inspector.

import {
  composeSchema,
  readProject,
  type Id,
  type JsonObject,
  type JsonValue,
} from '@platform/core/model';
import { loadSampleProject } from '@platform/testing';
import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterEach, describe, expect, it } from 'vitest';
import { moduleModels } from '../src/renderer/module-models.ts';
import { openShowcase, type Showcase, type ShowcaseOptions } from './showcase/open-showcase.ts';

let showcase: Showcase;
const open = async (options: ShowcaseOptions = {}, ...keys: readonly string[]) => {
  showcase = await openShowcase(options);
  await showcase.page.getByRole('button', { name: 'Elements', exact: true }).click();
  await showcase.page.getByRole('grid').waitFor();
  await select(...keys.map(idOf));
};
afterEach(async () => {
  // Uncaught errors, the console, and above all the policy for content (I10).
  const { complaints } = showcase;
  await showcase.close();
  expect(complaints).toEqual([]);
});

const composed = composeSchema(moduleModels);
if (!composed.ok) throw new Error('The modules do not fit together');
const sample = readProject(loadSampleProject(), composed.schema);
if (!sample.ok) throw new Error(sample.problem.code);
const { graph } = sample;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';

/** What the page hands on, as far as this file needs it. */
interface Page {
  readonly app: {
    readonly store: {
      getState(): {
        readonly session: {
          select(ids: readonly string[]): void;
          readonly store: {
            getState(): {
              readonly selection: readonly string[];
              readonly rev: number;
              readonly graph: { object(id: string): object | undefined };
            };
          };
        };
      };
    };
  };
}
const select = (...ids: readonly string[]) =>
  showcase.page.evaluate((all) => {
    (globalThis as unknown as Page).app.store.getState().session.select(all);
  }, ids);
const selection = () =>
  showcase.page.evaluate(
    () => (globalThis as unknown as Page).app.store.getState().session.store.getState().selection,
  );
const revision = () =>
  showcase.page.evaluate(
    () => (globalThis as unknown as Page).app.store.getState().session.store.getState().rev,
  );
const objectOf = async (key: string): Promise<JsonObject> => {
  const text = await showcase.page.evaluate(
    (id) =>
      JSON.stringify(
        (globalThis as unknown as Page).app.store
          .getState()
          .session.store.getState()
          .graph.object(id),
      ),
    idOf(key),
  );
  return JSON.parse(text) as JsonObject;
};

const panel = () => showcase.page.locator('.insp');
const prop = (name: string) =>
  panel()
    .locator('.prop')
    .filter({ has: showcase.page.locator('.prop__label', { hasText: new RegExp(`^${name}$`) }) });
const value = (name: string) => prop(name).locator('.prop__value');
const section = (name: string) =>
  panel()
    .locator('.section')
    .filter({ has: showcase.page.locator('.section__title', { hasText: name }) });
const button = (name: string | RegExp) => panel().getByRole('button', { name });
const editor = (name: string) => showcase.page.getByRole('textbox', { name });
const hasFocus = (place: Locator) =>
  expect.poll(() => place.and(showcase.page.locator(':focus')).count()).toBe(1);
const press = (keys: string) => showcase.page.keyboard.press(keys);
const type = (text: string) => showcase.page.keyboard.type(text);
const box = async (place: Locator) => {
  const found = await place.boundingBox();
  if (!found) throw new Error('Nothing to measure');
  return found;
};
const style = (place: Locator, property: string) =>
  place.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
/** What a named value amounts to, in the colors of the page as it is now. */
const token = (name: string, property = 'color') =>
  showcase.page.evaluate(
    ([variable, target]) => {
      const probe = document.body.appendChild(document.createElement('i'));
      probe.style.setProperty(target, `var(${variable})`);
      const found = getComputedStyle(probe).getPropertyValue(target);
      probe.remove();
      return found;
    },
    [name, property] as const,
  );

type Line = Record<string, JsonValue>;
/** The sample project with other lines in it, as somebody could have written them. */
function changed(change: (line: Line) => Line | undefined) {
  const files = Object.entries(loadSampleProject()).map(([name, content]) => [
    name,
    name.endsWith('.jsonl')
      ? content
          .split('\n')
          .filter((text) => text !== '')
          .flatMap((text) => {
            const line = change(JSON.parse(text) as Line);
            return line ? [`${JSON.stringify(line)}\n`] : [];
          })
          .join('')
      : content,
  ]);
  return { projects: [{ files: Object.fromEntries(files) as Record<string, string> }] };
}
const faulty = changed((line) =>
  line['key'] === 'EL-020'
    ? { ...line, props: { ...(line['props'] as JsonObject), quantity: 'two' } }
    : line,
);

describe('the inspector looks like the pattern (I6)', () => {
  const noteId = graph.objects('note')[0]?.id ?? '';
  const scenes: readonly (readonly [string, () => Promise<void>])[] = [
    ['element', () => select(idOf('EL-018'))],
    ['requirement', () => select(idOf('REQ-004'))],
    [
      'interface',
      async () => {
        await select(idOf('IF-001'));
        await button('ESP32 module: Port, Role').click({ position: { x: 270, y: 13 } });
        await prop('Role').waitFor();
      },
    ],
    ['note', () => select(noteId)],
    ['nothing', () => select()],
    ['several', () => select(idOf('EL-003'), idOf('EL-004'), idOf('EL-007'))],
    [
      'refused',
      async () => {
        await select(idOf('EL-003'));
        await value('Label').click();
        await type('A label that is far too long for forty characters');
        await press('Enter');
        await prop('Label').getByText('Use 40 characters or fewer.').waitFor();
      },
    ],
    [
      'faulty',
      async () => {
        await press('Escape');
        await select(idOf('EL-020'));
        await prop('Quantity').getByRole('button', { name: 'Clear' }).waitFor();
      },
    ],
    [
      'picker',
      async () => {
        await select(idOf('REQ-004'));
        await panel()
          .getByRole('group', { name: 'Satisfied by' })
          .getByRole('button', { name: 'Add link' })
          .click();
        await type('batt');
        await showcase.page.getByRole('option').first().waitFor();
      },
    ],
    [
      'editor',
      async () => {
        await press('Escape');
        await value('Rationale').click();
        await editor('Rationale').fill(
          '# Charging\n\nThe charger limits the current to **1 A**. See the [MCP73871 datasheet](https://example.com/mcp73871) and `PROG1`.\n\n- Measure with *no* sensor.',
        );
      },
    ],
    [
      'markdown',
      async () => {
        await press('Meta+Enter');
        await value('Rationale').locator('h1').waitFor();
      },
    ],
  ];

  it.each(['light', 'dark'] as const)('in every state of the task: %s', async (theme) => {
    await open({ ...faulty, theme });
    await showcase.page.mouse.move(0, 0);
    for (const [name, show] of scenes) {
      await show();
      if (name !== 'picker') await showcase.page.mouse.move(0, 0);
      await showcase.picture(`inspector-${name}-${theme}`);
    }
  });

  it('with the named sizes of the head, the labels and the rows', async () => {
    await open({}, 'EL-018');
    const inspector = await box(showcase.page.locator('.inspector'));
    expect(inspector.width).toBe(tokens['size.inspector.width']);
    // The head: a line with the icon, and the title below it.
    const icon = await box(panel().locator('.insp-head__line > .icon'));
    expect([icon.width, icon.height]).toEqual([tokens['size.icon.md'], tokens['size.icon.md']]);
    // The line at the left edge of the panel is one pixel.
    expect(icon.x - inspector.x - 1).toBe(tokens['space.5']);
    const title = panel().getByRole('heading', { name: 'Enclosure' }).locator('button');
    expect(await style(title, 'font-size')).toBe('16px');
    expect(await style(title, 'font-weight')).toBe('600');
    expect(await style(title, 'line-height')).toBe('22px');
    expect((await box(title)).x).toBe(icon.x - tokens['space.3']);
    const more = await box(button('More actions'));
    expect([more.width, more.height]).toEqual([
      tokens['size.control.md'],
      tokens['size.control.md'],
    ]);

    const rows = await panel().locator('.prop:not(.prop--block)').all();
    expect(rows).toHaveLength(10);
    const [first] = rows;
    if (!first) throw new Error('No row');
    const start = (await box(first)).y;
    for (const [place, one] of rows.entries()) {
      const row = await box(one);
      expect(row.height).toBe(tokens['size.row.md']);
      expect(row.y).toBe(start + place * tokens['size.row.md']);
      const label = await box(one.locator('.prop__label'));
      expect(label.width).toBe(tokens['size.inspector.label-width']);
      // In line with the title of the section.
      expect(label.x).toBe((await box(section('Properties').locator('.section__title'))).x);
    }
    for (const one of await panel().locator('.section__head').all()) {
      expect((await box(one)).height).toBe(tokens['size.section.header-height']);
    }
    for (const one of await panel().locator('.link-row, .link-group__head').all()) {
      expect((await box(one)).height).toBe(tokens['size.row.md']);
    }
    const label = prop('Label').locator('.prop__label');
    expect(await style(label, 'color')).toBe(await token('--color-text-muted'));
    expect(await style(label, 'font-size')).toBe('12px');
    expect(await style(value('Quantity'), 'color')).toBe(await token('--color-text-placeholder'));
    // The title of the requirement gives way to its status.
    const requirement = section('Requirements').locator('.link-row');
    const text = requirement.locator('.objref__title');
    const isCut = await text.evaluate((element) => element.scrollWidth > element.clientWidth);
    expect(isCut).toBe(true);
    expect(await requirement.locator('.link-row__note').textContent()).toBe('Approved');
  });

  it('in each state of a field', async () => {
    await open({}, 'EL-018');
    const label = value('Label');
    expect(await style(label, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    await label.hover();
    await expect
      .poll(() => style(label, 'background-color'))
      .toBe(await token('--color-state-hover', 'background-color'));
    expect(await style(label.locator('.icon'), 'visibility')).toBe('visible');
    await label.click();
    expect(await style(label, 'outline-color')).toBe(await token('--color-state-focus'));
    expect((await box(prop('Label'))).height).toBe(tokens['size.row.md']);
    await type('x'.repeat(41));
    await press('Enter');
    const why = prop('Label').getByText('Use 40 characters or fewer.');
    await why.waitFor();
    expect(await style(why, 'color')).toBe(await token('--color-tone-negative-fg'));
    expect(await style(label, 'border-top-color')).toBe(
      await token('--color-tone-negative-border'),
    );
    await press('Escape');
    // A ring only for the keyboard (14.1), and it lies outside.
    await press('Tab');
    await press('Shift+Tab');
    expect(await style(label, 'outline-style')).toBe('solid');
    // Opened with the keyboard as well.
    for (const name of ['Phase', 'Disciplines']) {
      await value(name).click();
      await showcase.page.getByRole('listbox').waitFor();
      // The same with the pointer over it and without.
      expect((await box(prop(name))).height, name).toBe(tokens['size.row.md']);
      await showcase.page.mouse.move(0, 0);
      expect((await box(prop(name))).height, name).toBe(tokens['size.row.md']);
      await press('Escape');
    }
  });

  it('with a head that stays while the rest scrolls', async () => {
    await open({ size: { width: 1024, height: 640 } }, 'EL-003');
    const head = panel().locator('.insp-head');
    const before = await box(head);
    const last = section('Notes');
    expect((await box(last)).y).toBeGreaterThan(640);
    await showcase.page.mouse.move(before.x + 40, 400);
    await showcase.page.mouse.wheel(0, 2000);
    await expect.poll(async () => (await box(last)).y).toBeLessThan(640);
    expect(await box(head)).toEqual(before);
  });
});

describe('the editor for Markdown (I10)', () => {
  it('brings no style block along, and takes its looks from the tokens', async () => {
    await open({}, 'REQ-004');
    await value('Rationale').click();
    const area = editor('Rationale');
    await area.waitFor();
    expect(await showcase.page.locator('style').count()).toBe(0);
    // The page has its head back, and its styles hold.
    expect(await showcase.page.evaluate(() => document.head.tagName)).toBe('HEAD');
    expect(await style(area, 'white-space-collapse')).toBe('break-spaces');
    await press('ControlOrMeta+a');
    await type('# One\n**two** `three` [four](https://x.y)');
    const part = (text: string, name: string) =>
      area.locator(`.editor__${name}`, { hasText: text });
    const look = async (place: Locator) => [
      await style(place.first(), 'color'),
      await style(place.first(), 'font-weight'),
    ];
    const muted = await token('--color-text-muted');
    const plain = await token('--color-text-default');
    expect(await look(part('#', 'mark'))).toEqual([muted, '400']);
    expect(await look(part('**', 'mark'))).toEqual([muted, '400']);
    expect(await look(part('two', 'strong'))).toEqual([plain, '600']);
    expect(await look(part('One', 'heading'))).toEqual([plain, '600']);
    expect(await look(part('https', 'link'))).toEqual([await token('--color-text-link'), '400']);
    expect(await style(part('three', 'code').first(), 'font-family')).toContain('IBM Plex Mono');
    expect(await style(area, 'font-family')).toContain('IBM Plex Sans');
    expect(await style(area, 'font-size')).toBe('13px');
    expect(await style(area, 'caret-color')).toBe(await token('--color-accent-default'));
    expect((await box(area)).height).toBeGreaterThanOrEqual(tokens['size.editor.min-height']);
  });

  it('takes a text over as it was typed, and undoes the text while it is edited', async () => {
    await open({}, 'EL-018');
    const before = await revision();
    await value('Description').click();
    await press('ControlOrMeta+a');
    await type('First line\n\n- one\n- two');
    await press('ControlOrMeta+z');
    await press('ControlOrMeta+z');
    expect(await editor('Description').textContent()).not.toContain('two');
    expect(await revision()).toBe(before);
    await press('ControlOrMeta+a');
    await type('First line\n\n- one\n- two');
    await press('Meta+Enter');
    await value('Description').getByRole('listitem').first().waitFor();
    expect((await objectOf('EL-018'))['description']).toBe('First line\n\n- one\n- two');
    expect(await revision()).toBe(before + 1);
    // Outside of the field, the same keys mean the last step.
    await press('Meta+z');
    await expect.poll(async () => (await objectOf('EL-018'))['description']).toContain('CNC');
  });

  it('hands over what was typed when another row of the table is clicked', async () => {
    await open({}, 'EL-018');
    await value('Description').click();
    await type(' More.');
    await showcase.page.locator('[data-row]', { hasText: 'EL-005' }).click();
    await expect.poll(async () => (await objectOf('EL-018'))['description']).toMatch(/ More\.$/);
    expect(await selection()).toEqual([idOf('EL-005')]);
  });
});

describe('the inspector with real keys (I8)', () => {
  it('is reached, edited and left without the pointer', async () => {
    await open({}, 'EL-018');
    await showcase.page.getByRole('grid').focus();
    await press('F6');
    await expect.poll(() => panel().locator(':focus').count()).toBe(1);
    // Down to the first value.
    for (let step = 0; step < 6; step += 1) {
      if ((await value('Label').and(showcase.page.locator(':focus')).count()) > 0) break;
      await press('Tab');
    }
    await press('Enter');
    await type('Box');
    await press('Tab');
    await expect.poll(() => value('Label').textContent()).toBe('Box');
    // A choice, a number and a metric with its switch.
    await hasFocus(value('Disciplines'));
    await press('Tab');
    await press('Enter');
    await type('conc');
    await press('Enter');
    await expect.poll(() => value('Phase').textContent()).toBe('Concept');
    await hasFocus(value('Phase'));
    for (let step = 0; step < 5; step += 1) await press('Tab');
    await press('Space');
    await type('80');
    await press('Tab');
    await hasFocus(prop('Mass').getByRole('switch', { name: 'Total value' }));
    await press('Space');
    await expect.poll(() => value('Mass').textContent()).toBe('80 gTotal');
    await press('Escape');
    expect(await showcase.page.locator('[data-zone="workspace"] :focus').count()).toBe(1);
  });

  it('adds and deletes a link', async () => {
    await open({}, 'EL-020');
    const plus = section('Requirements').getByRole('button', { name: 'Add link' });
    await plus.focus();
    await press('Enter');
    await hasFocus(showcase.page.getByRole('combobox', { name: 'Search' }));
    await type('req-004');
    await press('Enter');
    const line = section('Requirements').locator('.link-row');
    await expect
      .poll(() => line.allTextContents())
      .toEqual(['REQ-004Battery temperature is sensed while chargingDraft']);
    await hasFocus(plus);
    // The object, then its cross, which only now can be seen.
    const cross = line.getByRole('button', { name: 'Delete link' });
    expect(await style(cross, 'opacity')).toBe('0');
    await press('Tab');
    await press('Tab');
    expect(await cross.and(showcase.page.locator(':focus')).count()).toBe(1);
    expect(await style(cross, 'opacity')).toBe('1');
    await press('Enter');
    await expect
      .poll(() => section('Requirements').locator('.section__count').textContent())
      .toBe('0');
    await showcase.page.getByRole('button', { name: 'Undo', exact: true }).last().click();
    await expect
      .poll(() => section('Requirements').locator('.section__count').textContent())
      .toBe('1');
  });
});

describe('the actions of the window in the inspector', () => {
  const more = async (name: string) => {
    await panel().getByRole('button', { name: 'More actions' }).click();
    await showcase.page.getByRole('menuitem', { name }).click();
  };
  const dialog = () => showcase.page.getByRole('dialog');
  const tab = (name: string) => showcase.page.getByRole('tab', { name, selected: true });
  const graphBox = (key: string) =>
    showcase.page.locator(`.react-flow__node[aria-label^="${key} "]`);

  it('do not come with their plain keys: Backspace means no object in here (14.4)', async () => {
    await open({}, 'EL-018');
    const before = await revision();
    // Everything in the panel that can have the focus, and the panel itself.
    const stops = panel().locator('button:visible, [tabindex="0"]:visible');
    const count = await stops.count();
    expect(count).toBeGreaterThan(20);
    for (let place = 0; place < count; place += 1) {
      await stops.nth(place).focus();
      await press('Backspace');
      await press('Delete');
    }
    await showcase.page.locator('.inspector').focus();
    await press('Backspace');
    expect(await dialog().count()).toBe(0);
    expect(await revision()).toBe(before);
    // The action is there all the same, in the menu.
    await more('Delete');
    await dialog().getByText('Delete “Enclosure”?').waitFor();
    await press('Escape');
    await dialog().waitFor({ state: 'detached' });
    // In the table, the same key does mean the object.
    await showcase.page.getByRole('grid').focus();
    await press('Backspace');
    await dialog().getByText('Delete “Enclosure”?').waitFor();
    await dialog().getByRole('button', { name: 'Delete element' }).click();
    await showcase.page.getByText('Nothing selected').waitFor();
  });

  it('delete a selected link and name what it linked', async () => {
    const end = graph.linksOf(idOf('IF-001'), { type: 'connects' })[0];
    await open();
    await select(end?.id ?? '');
    await more('Delete');
    await showcase.page
      .locator('.toast', { hasText: 'Deleted the link between “I2C bus” and “ESP32 module”.' })
      .waitFor();
    await showcase.page.getByText('Nothing selected').waitFor();
  });

  it('show the object in the graph', async () => {
    await open({}, 'EL-018');
    await more('Show in graph');
    await tab('System graph').waitFor();
    await expect.poll(() => graphBox('EL-018').getAttribute('class')).toContain('selected');
    expect(await selection()).toEqual([idOf('EL-018')]);
  });

  it('share with the graph what was chosen last and what "None" means', async () => {
    await open({}, 'EL-019');
    const first = async () => {
      await hasFocus(showcase.page.getByRole('combobox', { name: 'Search' }));
      return showcase.page.getByRole('option').first().textContent();
    };
    await more('Link to');
    await showcase.page.getByRole('menuitem', { name: 'Depends on' }).click();
    await hasFocus(showcase.page.getByRole('combobox', { name: 'Search' }));
    await type('if-004');
    await press('Enter');
    await showcase.page.getByRole('tab', { name: 'System graph' }).click();
    await graphBox('EL-018').waitFor();
    await select(idOf('EL-018'));
    await showcase.page.locator('.g-canvas').focus();
    await press('Meta+l');
    await showcase.page.getByRole('menuitem', { name: 'Depends on' }).click();
    expect(await first()).toMatch(/^IF-004/);
    await press('Escape');
    await showcase.page.locator('.g-canvas').focus();
    await press('Meta+l');
    await showcase.page.getByRole('menuitem', { name: 'Part of' }).click();
    expect(await first()).toBe('None');
    await showcase.page.getByRole('option', { name: 'None' }).click();
    const status = panel().locator('.insp-head .status');
    await expect.poll(() => status.textContent()).toBe('Not placed');
  });
});

describe('the inspector with the modules', () => {
  it('writes a note with the command of the kernel, and says why one is refused', async () => {
    await open({}, 'EL-020');
    await section('Notes')
      .getByRole('button', { name: /^Notes/ })
      .click();
    await button('Write a note').click();
    const place = panel().locator('.note-new');
    // Its buttons can be seen, although the panel had to scroll.
    await expect
      .poll(async () => (await box(place)).y + (await box(place)).height)
      .toBeLessThanOrEqual(872);
    await type('Tap the thread\nM3, 6 mm deep.');
    await showcase.picture('inspector-new-note-light');
    await press('Meta+Enter');
    const line = section('Notes').locator('.note-row');
    await expect.poll(() => line.count()).toBe(1);
    expect(await line.textContent()).toContain('Tap the thread');
    await line.click();
    await expect.poll(() => value('Text').textContent()).toBe('M3, 6 mm deep.');
    expect(
      await panel().getByRole('group', { name: 'About' }).locator('.link-row').textContent(),
    ).toBe('EL-020Case back');
    const date = await value('Date').textContent();
    expect(date).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d$/);
    await value('Date').click();
    await press('ControlOrMeta+a');
    await type('yesterday');
    await press('Enter');
    await prop('Date').getByText('Enter a date like 2026-12-19 14:05.').waitFor();
    await press('ControlOrMeta+a');
    await type('2026-11-02 08:15');
    await press('Enter');
    await expect.poll(() => value('Date').textContent()).toBe('2026-11-02 08:15');
  });

  it('says below the title that an element is not placed', async () => {
    const parent = graph.linksOf(idOf('EL-017'), { type: 'contains', direction: 'in' })[0];
    await open(
      changed((line) => (line['id'] === parent?.id ? undefined : line)),
      'EL-017',
    );
    const status = panel().locator('.insp-head .status');
    expect(await status.textContent()).toBe('Not placed');
    await showcase.picture('inspector-not-placed-light');
    await panel().getByRole('button', { name: 'More actions' }).click();
    await showcase.page.getByRole('menuitem', { name: 'Link to' }).click();
    await showcase.page.getByRole('menuitem', { name: 'Part of' }).click();
    await hasFocus(showcase.page.getByRole('combobox', { name: 'Search' }));
    await type('el-018');
    await press('Enter');
    await status.waitFor({ state: 'detached' });
    expect(
      await panel().getByRole('group', { name: 'Part of' }).locator('.link-row').textContent(),
    ).toBe('EL-018Enclosure');
  });

  it('puts elements somewhere else with "Part of", and takes them out (Frage 1)', async () => {
    await open({}, 'EL-018');
    const parents = () =>
      panel().getByRole('group', { name: 'Part of' }).locator('.objref').allTextContents();
    const before = await revision();
    await panel()
      .getByRole('group', { name: 'Part of' })
      .getByRole('button', { name: 'Add link' })
      .click();
    const search = showcase.page.getByRole('combobox', { name: 'Search' });
    await hasFocus(search);
    await showcase.picture('inspector-part-of-light');
    await type('el-002');
    await press('Enter');
    await expect.poll(parents).toEqual(['EL-002Mainboard']);
    expect(await revision()).toBe(before + 1);
    // Two at once, with the command of the module, in one step.
    await select(idOf('EL-018'), idOf('EL-016'));
    await panel().getByRole('button', { name: 'Link to' }).click();
    await showcase.page.getByRole('menuitem', { name: 'Part of' }).click();
    await hasFocus(search);
    await showcase.page.getByRole('option', { name: 'None' }).click();
    await expect.poll(revision).toBe(before + 2);
    for (const key of ['EL-018', 'EL-016']) {
      await select(idOf(key));
      await expect
        .poll(() => panel().locator('.insp-head .status').textContent())
        .toBe('Not placed');
    }
  });

  it('suggests words for the label and the role, also in the table (17.4)', async () => {
    await open({}, 'EL-019');
    const words = () => showcase.page.getByRole('option').allTextContents();
    await value('Label').click();
    await expect.poll(words).toEqual(['System', 'Subsystem', 'Assembly', 'Component', 'Firmware']);
    await showcase.picture('inspector-suggestions-light');
    await type('sub');
    await expect.poll(words).toEqual(['Subsystem']);
    await press('ArrowDown');
    await press('Enter');
    await expect.poll(() => value('Label').textContent()).toBe('Subsystem');
    await select(idOf('IF-001'));
    await button('ESP32 module: Port, Role').click({ position: { x: 270, y: 13 } });
    await value('Role').click();
    await expect
      .poll(words)
      .toEqual(['source', 'sink', 'controller', 'peripheral', 'host', 'device']);
    await showcase.page.getByRole('option', { name: 'host' }).click();
    await expect.poll(() => value('Role').textContent()).toBe('host');
    // The same field in a cell.
    const cell = showcase.page
      .locator('[data-row]', { hasText: 'EL-019' })
      .locator('[data-field="props.label"]');
    await cell.dblclick();
    await expect.poll(words).toHaveLength(5);
    await showcase.picture('table-suggestions-light');
    await showcase.page.getByRole('option', { name: 'Assembly' }).click();
    await expect.poll(() => cell.textContent()).toBe('Assembly');
  });

  it('opens the other object with a double click, where its table is (8.8)', async () => {
    await open({}, 'EL-018');
    await section('Requirements')
      .getByRole('button', { name: /REQ-010/ })
      .dblclick();
    await showcase.page.getByRole('tab', { name: 'Requirements', selected: true }).waitFor();
    expect(await selection()).toEqual([idOf('REQ-010')]);
    // The second click did not begin to edit whatever came to lie below it.
    expect(await panel().getByRole('textbox').count()).toBe(0);
    const zone = () =>
      showcase.page.evaluate(() =>
        document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'),
      );
    await expect.poll(zone).toBe('inspector');
  });
});
