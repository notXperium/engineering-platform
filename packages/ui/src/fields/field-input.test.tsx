// @vitest-environment jsdom
// Each data type as it is shown, edited, refused and repaired (AP9: T11).

import type { JsonValue, ModelObject } from '@platform/core/model';
import {
  createChannelPair,
  createStandInService,
  fixedId,
  loadSampleProject,
  referenceContributions,
} from '@platform/testing';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../components/tooltip.tsx';
import { createApp, type App } from '../state/app.ts';
import { AppProvider, SessionProvider } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { completeBrowser } from '../test-browser.ts';
import type { Field, FieldKind } from './field.ts';
import { FieldInput, type FieldInputProps } from './field-input.tsx';
import { FieldValue } from './field-value.tsx';

const moduleModels = referenceContributions.map((module) => ({
  ...module,
  hideable: module.id === 'requirements',
}));

let app: App;
let session: Session;
beforeAll(() => {
  completeBrowser();
  // The editor for Markdown measures its letters; without a layout there are none.
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
});
beforeEach(async () => {
  const pair = createChannelPair();
  createStandInService({ projects: [{ files: loadSampleProject() }] }).serve(pair.service);
  app = createApp({
    channel: pair.client,
    shell: {
      setAppearance: vi.fn(),
      reportMenu: vi.fn(),
      run: vi.fn(),
      copyKey: vi.fn(),
      onAppearance: vi.fn(),
      onAction: vi.fn(),
    },
    system: 'mac',
    moduleUis: [
      {
        id: 'probe',
        suggestions: [
          { type: 'element', path: 'props.free', values: ['System', 'Assembly', 'Component'] },
        ],
      },
    ],
    moduleModels,
  });
  const list = await app.client.call('projects.list', null);
  const opened = await app.openProject((list.ok && list.result[0]?.id) || '');
  if (!opened.ok) throw new Error('The project does not open');
  ({ session } = opened);
});
afterEach(cleanup);

const show = (content: React.ReactNode) =>
  render(
    <AppProvider value={app}>
      <TooltipProvider>
        <SessionProvider value={session}>{content}</SessionProvider>
      </TooltipProvider>
    </AppProvider>,
  );

const options = [
  { value: 'must', label: 'Must' },
  { value: 'should', label: 'Should' },
  { value: 'could', label: 'Could' },
];
const fieldOf = (kind: FieldKind, more: Partial<Field> = {}): Field => ({
  path: 'props.x',
  type: 'element',
  kind,
  name: 'Sample',
  shortName: 'Sample',
  required: false,
  readOnly: false,
  options,
  units: ['g', 'kg'],
  factors: { g: 1, kg: 1000 },
  targets: ['element'],
  ...more,
});

const unfinished = (field: Field) => ({
  field,
  value: undefined,
  onFinish: vi.fn(),
  onCancel: vi.fn(),
  onProblem: vi.fn(),
});

/** Shows the input until it is over, as a cell does it, with a button to go to. */
function edit(field: Field, value?: JsonValue, more: Partial<FieldInputProps> = {}) {
  const onFinish = vi.fn<FieldInputProps['onFinish']>();
  const onCancel = vi.fn();
  const problems: (string | undefined)[] = [];
  function Cell() {
    const [problem, setProblem] = useState<string>();
    return (
      <>
        <FieldInput
          field={field}
          value={value}
          {...more}
          errorId={problem === undefined ? undefined : 'why'}
          onFinish={onFinish}
          onCancel={onCancel}
          onProblem={(sentence) => {
            problems.push(sentence);
            setProblem(sentence);
          }}
        />
        {problem !== undefined && <p id="why">{problem}</p>}
        <button type="button">{'elsewhere'}</button>
      </>
    );
  }
  const user = userEvent.setup();
  show(<Cell />);
  return {
    user,
    onFinish,
    onCancel,
    problems,
    problem: () => document.getElementById('why')?.textContent,
  };
}
const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Sample' });
const elsewhere = () => screen.getByRole('button', { name: 'elsewhere' });
const optionNames = () => screen.getAllByRole('option').map(({ textContent }) => textContent);

describe('a value is shown by its data type (10.7)', () => {
  const text = (field: Field, value: JsonValue | undefined, width?: number) => {
    const { container } = show(
      <FieldValue field={field} value={value} {...(width !== undefined && { width })} />,
    );
    return container;
  };

  it.each<[FieldKind, JsonValue, string]>([
    ['string', 'ESP32 module', 'ESP32 module'],
    ['text', '# First\nsecond', 'First'],
    ['integer', 5000, '5,000'],
    ['number', 57.4, '57.4'],
    ['quantity', { unit: 'g', value: 150 }, '150 g'],
    ['quantity', { unit: 'g', value: 150, basis: 'total' }, '150 gTotal'],
    ['choice', 'must', 'Must'],
    ['phase', 'should', 'Should'],
    ['choices', ['could', 'must'], 'MustCould'],
    ['date', '2026-12-19', '2026-12-19'],
    ['other', { a: 1 }, '{"a":1}'],
  ])('%s: %j', (kind, value, shown) => {
    expect(text(fieldOf(kind), value).textContent).toBe(shown);
  });

  it('shows nothing for an empty one, without a dash', () => {
    for (const kind of ['string', 'quantity', 'choices', 'object', 'boolean'] as const) {
      expect(text(fieldOf(kind), undefined).innerHTML).toBe('');
      cleanup();
    }
  });

  it('shows a key in its own font, a unit subdued, a status with its sign', () => {
    expect(text(fieldOf('key'), 'EL-003').querySelector('.key')?.textContent).toBe('EL-003');
    const mass = text(fieldOf('quantity'), { unit: 'g', value: 1 });
    expect(mass.querySelector('.field-quantity__unit')?.textContent).toBe('g');
    const draft = fieldOf('state', { options: [{ value: 'draft', label: 'Draft' }] });
    const status = text(draft, 'draft').querySelector('.status');
    expect(status?.className).toBe('status status--neutral');
    expect(status?.querySelector('[data-icon="draft"]')).toBeTruthy();
  });

  it('shows a moment by the clock of this computer, and yes as a check mark', () => {
    const stored = new Date(2026, 11, 19, 14, 5).toISOString().replace('.000', '');
    expect(text(fieldOf('datetime'), stored).textContent).toBe('2026-12-19 14:05');
    expect(text(fieldOf('boolean'), true).querySelector('[data-icon="check"]')).toBeTruthy();
  });

  it('shows a reference as the object, more of them and hidden ones as a number', async () => {
    const { graph } = session.store.getState();
    const [first, second] = graph.objects('element');
    const [requirement] = graph.objects('requirement');
    await act(async () => {
      await session.execute('project.setModules', { hidden: ['requirements'] });
    });
    const ids = [first?.id ?? '', second?.id ?? '', requirement?.id ?? ''];
    const shown = text(fieldOf('objects'), ids);
    expect(shown.textContent).toBe('EL-001Tangara+11 hidden');
    await userEvent.click(screen.getByRole('button', { name: /Tangara/ }));
    expect(session.store.getState().selection).toEqual([first?.id]);
  });

  it('shows a faulty value as it stands in the file', () => {
    const fault = { raw: 'two', sentence: 'This value is not a whole number.' };
    const { container } = show(<FieldValue field={fieldOf('integer')} value="two" fault={fault} />);
    expect(container.querySelector('.field-raw--faulty')?.textContent).toBe('two');
    cleanup();
    // Something that is missing has no text to show.
    show(
      <FieldValue field={fieldOf('datetime')} value={undefined} fault={{ sentence: 'Gone.' }} />,
    );
    expect(screen.getByRole('img', { name: 'Gone.' })).toBeTruthy();
  });
});

describe('a value in one line is edited as text', () => {
  it.each<[FieldKind, JsonValue | undefined, string, string, JsonValue]>([
    ['string', 'ESP32', 'ESP32', 'SAMD21', 'SAMD21'],
    ['string', undefined, '', ' SAMD21 ', 'SAMD21'],
    ['integer', 2, '2', '3', 3],
    ['number', 57.4, '57.4', '1,5', 1.5],
    ['date', '2026-12-19', '2026-12-19', '2026-12-20', '2026-12-20'],
    ['quantity', { unit: 'g', value: 2 }, '2', '3', { unit: 'g', value: 3 }],
    ['quantity', undefined, '', '3 kg', { unit: 'kg', value: 3 }],
  ])('%s: %j', async (kind, value, before, typed, after) => {
    const { user, onFinish } = edit(fieldOf(kind), value);
    expect(document.activeElement).toBe(input());
    expect(input().value).toBe(before);
    // Everything is marked, so typing replaces it.
    await user.keyboard(`${typed}{Enter}`);
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', after);
  });

  it('hands a moment over in UTC', async () => {
    const { user, onFinish } = edit(fieldOf('datetime'));
    await user.keyboard('2026-12-19 14:05{Enter}');
    const stored = new Date(2026, 11, 19, 14, 5).toISOString().replace('.000', '');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', stored);
    expect(document.querySelector('[data-icon="calendar"]')).toBeTruthy();
  });

  it.each([
    ['{Tab}', 'tab'],
    ['{Shift>}{Tab}{/Shift}', 'back-tab'],
  ])('ends with %s as well', async (keys, by) => {
    const { user, onFinish } = edit(fieldOf('string'), 'a');
    await user.keyboard(`b${keys}`);
    expect(onFinish.mock.calls[0]).toEqual([by, 'b']);
  });

  it('is taken over when the focus goes elsewhere', async () => {
    const { user, onFinish } = edit(fieldOf('string'), 'a');
    await user.keyboard('b');
    await user.click(elsewhere());
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('leave', 'b');
    });
  });

  it('is not changed if nothing else was typed', async () => {
    const { user, onFinish } = edit(fieldOf('quantity'), { unit: 'g', value: 2 });
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter');
    await user.clear(input());
    await user.keyboard('2.0{Enter}');
    expect(onFinish.mock.calls[1]).toEqual(['enter']);
  });

  it('is emptied with nothing in the field', async () => {
    const { user, onFinish } = edit(fieldOf('integer'), 2);
    await user.clear(input());
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', null);
  });

  it('is given up with Escape', async () => {
    const { user, onFinish, onCancel } = edit(fieldOf('string'), 'a');
    await user.keyboard('b{Escape}');
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('begins with what was typed on the cell', async () => {
    const { user, onFinish } = edit(fieldOf('string'), 'old', { start: 'n' });
    await user.keyboard('ew{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'new');
  });

  it.each<[FieldKind, string, string]>([
    ['integer', 'two', 'Enter a whole number.'],
    ['number', 'two', 'Enter a number.'],
    ['quantity', 'two', 'Enter a number.'],
    ['date', 'soon', 'Enter a date like 2026-12-19.'],
    ['integer', '5,000', 'Enter 5000. A comma counts as a decimal point.'],
    ['integer', '5.000', 'Enter 5000. “5.000” can be read both ways.'],
    ['number', '5.000', 'Enter 5000 or 5.0. “5.000” can be read both ways.'],
    ['quantity', '1.250.000', 'Enter 1250000.'],
    ['datetime', 'soon', 'Enter a date like 2026-12-19 14:05.'],
  ])('%s: %j is refused at the field, and the text stays', async (kind, typed, sentence) => {
    const { user, onFinish, problem } = edit(fieldOf(kind));
    await user.keyboard(`${typed}{Enter}`);
    expect(problem()).toBe(sentence);
    expect(input().value).toBe(typed);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('aria-describedby')).toBe('why');
    // Leaving with the same text says nothing new.
    await user.click(elsewhere());
    expect(onFinish).not.toHaveBeenCalled();
    // The text would be lost with the field (state/leaving.ts).
    expect(input().closest('[data-refused-input]')).not.toBeNull();
    // The reason goes with the next letter.
    await user.type(input(), 'x');
    expect(problem()).toBeUndefined();
    expect(input().closest('[data-refused-input]')).toBeNull();
  });

  it('marks a long text that was refused as well', () => {
    const input = () => screen.getByRole('textbox', { name: 'Sample' });
    const field = <FieldInput {...unfinished(fieldOf('text'))} errorId="why" />;
    show(field);
    expect(input().closest('[data-refused-input]')).not.toBeNull();
  });

  it('repairs or empties a faulty value', async () => {
    const fault = { raw: 'two', sentence: 'This value is not a whole number.' };
    const { user, onFinish, problem } = edit(fieldOf('integer'), 'two', { fault });
    expect(input().value).toBe('two');
    await user.keyboard('{Enter}');
    expect(problem()).toBe('Enter a whole number.');
    await user.clear(input());
    await user.keyboard('2{Enter}');
    expect(onFinish).toHaveBeenLastCalledWith('enter', 2);
    await user.clear(input());
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenLastCalledWith('enter', null);
  });

  it('a number where a text belongs becomes the text, once it is confirmed', async () => {
    const fault = { raw: '42', sentence: 'This value is not text.' };
    const { user, onFinish } = edit(fieldOf('string'), 42, { fault });
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', '42');
  });
});

describe('a field that is taken away while it is edited', () => {
  it.each<[FieldKind, JsonValue, string, JsonValue]>([
    ['string', 'a', 'b', 'b'],
    ['integer', 1, '2', 2],
    ['quantity', { unit: 'g', value: 1 }, '2 kg', { unit: 'kg', value: 2 }],
    ['choices', ['must'], '{ArrowDown}[Space]', ['must', 'should']],
  ])('hands over what was typed: %s', async (kind, value, keys, after) => {
    const { user, onFinish } = edit(fieldOf(kind), value);
    await user.keyboard(keys);
    cleanup();
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('gone', after);
  });

  it('hands a text in Markdown over as well', async () => {
    const { user, onFinish } = edit(fieldOf('text'), 'a');
    await user.keyboard('b');
    cleanup();
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('gone', 'ab');
  });

  it('says nothing if nothing was typed, after Escape, and after it was handed over', async () => {
    for (const keys of ['', 'b{Escape}', 'b{Enter}']) {
      const { user, onFinish } = edit(fieldOf('string'), 'a');
      if (keys !== '') await user.keyboard(keys);
      cleanup();
      expect(onFinish.mock.calls.filter(([by]) => by === 'gone')).toEqual([]);
    }
  });

  it('gives the reason along if the text does not fit', async () => {
    const texts = () => app.messages.store.getState().toasts.map(({ kind, text }) => [kind, text]);
    const { user, onFinish } = edit(fieldOf('integer'), undefined, { objectName: 'Mainboard' });
    await user.keyboard('two');
    cleanup();
    expect(onFinish).not.toHaveBeenCalled();
    expect(texts()).toEqual([
      ['refusal', 'Can’t change “Sample” of “Mainboard”: enter a whole number.'],
    ]);
    // An object that has no name yet.
    const second = edit(fieldOf('integer'));
    await second.user.keyboard('two');
    cleanup();
    expect(texts()).toEqual([['refusal', 'Can’t change “Sample”: enter a whole number.']]);
  });
});

describe('a quantity', () => {
  it('changes its unit with the pointer and with the arrow down', async () => {
    const { user, onFinish } = edit(fieldOf('quantity'), { unit: 'g', value: 2 });
    await user.click(screen.getByRole('button', { name: 'Unit: g' }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'kg' }));
    await waitFor(() => {
      expect(document.activeElement).toBe(input());
    });
    expect(onFinish).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenLastCalledWith('enter', { unit: 'kg', value: 2 });
    await user.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menuitemcheckbox', { name: 'g' })).toBeTruthy();
  });

  it('changes the unit of a number with three digits behind the point', async () => {
    // Nobody has typed the number, so there is nothing to ask about it.
    const { user, onFinish, problem } = edit(fieldOf('quantity'), { unit: 'g', value: 1.125 });
    await user.click(screen.getByRole('button', { name: 'Unit: g' }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'kg' }));
    await waitFor(() => {
      expect(document.activeElement).toBe(input());
    });
    await user.keyboard('{Enter}');
    expect(problem()).toBeUndefined();
    expect(onFinish).toHaveBeenLastCalledWith('enter', { unit: 'kg', value: 1.125 });
  });

  it('stays a total', async () => {
    const { user, onFinish } = edit(fieldOf('quantity'), { unit: 'g', value: 2, basis: 'total' });
    await user.keyboard('3{Enter}');
    const value = { unit: 'g', value: 3, basis: 'total' };
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', value);
  });

  it('offers no choice where there is one unit', () => {
    edit(fieldOf('quantity', { units: ['EUR'], factors: { EUR: 1 } }), { unit: 'EUR', value: 2 });
    expect(screen.queryByRole('button', { name: /Unit/ })).toBeNull();
    expect(document.querySelector('.field-unit')?.textContent).toBe('EUR');
  });
});

describe('a free text with suggestions (17.4)', () => {
  const free = fieldOf('string', { path: 'props.free' });
  const box = () => screen.getByRole<HTMLInputElement>('combobox', { name: 'Sample' });
  const marked = () => document.querySelector('[data-highlighted]')?.textContent;

  it('offers them all at first, and those that fit while something is typed', async () => {
    const { user, onFinish } = edit(free, 'Component');
    expect(document.activeElement).toBe(box());
    expect(optionNames()).toEqual(['System', 'Assembly', 'Component']);
    expect(screen.getByRole('option', { selected: true }).textContent).toBe('Component');
    expect(marked()).toBeUndefined();
    await user.keyboard('ass');
    expect(optionNames()).toEqual(['Assembly']);
    await user.keyboard('ume');
    expect(screen.queryByRole('listbox')).toBeNull();
    // Whatever is typed counts, also if it is no suggestion.
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'assume');
  });

  it('takes the typed text with Enter, unless one is chosen with the arrows', async () => {
    const first = edit(free);
    await first.user.keyboard('s{Enter}');
    expect(first.onFinish).toHaveBeenCalledExactlyOnceWith('enter', 's');
    cleanup();
    const second = edit(free);
    await second.user.keyboard('s{ArrowDown}');
    expect(marked()).toBe('System');
    expect(document.getElementById(box().getAttribute('aria-activedescendant') ?? '')).toBe(
      document.querySelector('[data-highlighted]'),
    );
    await second.user.keyboard('{Enter}');
    expect(second.onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'System');
    cleanup();
    const third = edit(free);
    await third.user.keyboard('{ArrowUp}{Tab}');
    expect(third.onFinish).toHaveBeenNthCalledWith(1, 'tab', 'Component');
  });

  it('takes one with a click, and is given up with Escape', async () => {
    const { user, onFinish } = edit(free);
    await user.click(screen.getByRole('option', { name: 'Assembly' }));
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', 'Assembly');
    cleanup();
    const second = edit(free, 'Mine');
    await second.user.keyboard('{ArrowDown}{Escape}');
    expect(second.onCancel).toHaveBeenCalledOnce();
    expect(second.onFinish).not.toHaveBeenCalled();
  });

  it('changes nothing if it is only opened', async () => {
    const { user, onFinish } = edit(free, 'Mine');
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter');
  });

  it('is a plain field where nobody suggests anything', () => {
    edit(fieldOf('string'), 'Mine');
    expect(input()).toBeTruthy();
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});

describe('a text in Markdown', () => {
  const area = input;
  it.each(['Control', 'Meta'])('has lines, and is taken over with Enter and %s', async (key) => {
    const { user, onFinish } = edit(fieldOf('text'), 'a');
    expect(area().getAttribute('aria-multiline')).toBe('true');
    await user.keyboard(`{Enter}b{${key}>}{Enter}{/${key}}`);
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'a\nb');
  });

  it('is taken over when the focus leaves, and given up with Escape', async () => {
    const { user, onFinish, onCancel } = edit(fieldOf('text'), 'a');
    await user.keyboard('b');
    await user.click(elsewhere());
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('leave', 'ab');
    });
    await user.click(area());
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('is what "Undo" and "Redo" in the menu mean while it has the focus (14.3)', async () => {
    const { user } = edit(fieldOf('text'), 'a');
    const run = (id: string) => {
      act(() => void app.actions.run(id));
    };
    await waitFor(() => {
      expect(app.actions.state('edit.undo').enabled).toBe(true);
    });
    await user.paste('b');
    expect(area().textContent).toBe('ab');
    run('edit.undo');
    expect(area().textContent).toBe('a');
    run('edit.redo');
    expect(area().textContent).toBe('ab');
    await user.click(elsewhere());
    await waitFor(() => {
      expect(app.actions.state('edit.undo').enabled).toBe(false);
    });
  });
});

describe.each<FieldKind>(['choice', 'state', 'phase'])('one of several values: %s', (kind) => {
  it('opens its list at once, with "None" for an empty field', async () => {
    const { user, onFinish } = edit(fieldOf(kind), 'must');
    expect(optionNames()).toEqual(['None', 'Must', 'Should', 'Could']);
    await user.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'should');
    });
  });

  it('is emptied with "None", but not where the schema wants a value', async () => {
    const { user, onFinish } = edit(fieldOf(kind), 'must');
    await user.click(screen.getByRole('option', { name: 'None' }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', null);
    });
    cleanup();
    edit(fieldOf(kind, { required: true }), 'must');
    expect(optionNames()).toEqual(['Must', 'Should', 'Could']);
  });

  it('goes to the entry whose first letter was typed on the cell', async () => {
    const { user, onFinish } = edit(fieldOf(kind), 'must', { start: 'c' });
    await waitFor(() => {
      expect(document.querySelector('[data-highlighted]')?.textContent).toBe('Could');
    });
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', 'could');
    });
  });

  it('changes nothing with the same value, with a click elsewhere or with Escape', async () => {
    const { user, onFinish, onCancel } = edit(fieldOf(kind), 'must');
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter');
    });
    cleanup();
    const second = edit(fieldOf(kind), 'must');
    await second.user.keyboard('{Escape}');
    expect(second.onCancel).toHaveBeenCalledOnce();
    expect(second.onFinish).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('shows a value that the schema does not know, and replaces it', async () => {
    const fault = { raw: 'urgent', sentence: 'Choose one of the values in the list.' };
    const { user, onFinish } = edit(fieldOf(kind), 'urgent', { fault });
    expect(screen.getByRole('combobox').textContent).toBe('urgent');
    await user.click(screen.getByRole('option', { name: 'Could' }));
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', 'could');
    });
  });
});

describe('several values', () => {
  it('are one change: the space bar picks, Enter takes over', async () => {
    const { user, onFinish } = edit(fieldOf('choices'), ['must']);
    await user.keyboard('{ArrowDown}[Space]{ArrowDown}[Space]');
    expect(onFinish).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('enter', ['must', 'should', 'could']);
  });

  it('are emptied when none is left, and given up with Escape', async () => {
    const { user, onFinish } = edit(fieldOf('choices'), ['must']);
    await user.keyboard('[Space]{Tab}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('tab', null);
    cleanup();
    const second = edit(fieldOf('choices'), ['must']);
    await second.user.keyboard('[Space]{Escape}');
    expect(second.onCancel).toHaveBeenCalledOnce();
    expect(second.onFinish).not.toHaveBeenCalled();
  });

  it('are taken over when the list is closed with a click elsewhere', async () => {
    const { user, onFinish } = edit(fieldOf('choices'), undefined);
    await user.click(screen.getByRole('option', { name: 'Could' }));
    await user.click(elsewhere());
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('leave', ['could']);
    });
  });

  it('replace a faulty list', async () => {
    const fault = { raw: '["must","never"]', sentence: 'Choose one of the values in the list.' };
    const { user, onFinish } = edit(fieldOf('choices'), ['must', 'never'], { fault });
    await user.click(screen.getByRole('button', { name: 'Remove never' }));
    await user.keyboard('{Tab}');
    await waitFor(() => {
      expect(onFinish).toHaveBeenCalledExactlyOnceWith('tab', ['must']);
    });
  });
});

describe('yes or no', () => {
  it('is a box to tick; no is no value', async () => {
    const { user, onFinish } = edit(fieldOf('boolean'), undefined);
    await user.keyboard('[Space]');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', true);
    cleanup();
    const second = edit(fieldOf('boolean'), true);
    await second.user.keyboard('[Space]');
    expect(second.onFinish).toHaveBeenCalledExactlyOnceWith('pick', null);
  });
});

describe('a reference to an object', () => {
  // The list draws only what can be seen; without a layout, that would be nothing.
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(260);
  });

  it('is searched by key and title among the allowed objects', async () => {
    const elements = session.store.getState().graph.objects('element');
    const [root, second] = elements;
    const { user, onFinish } = edit(fieldOf('object'), root?.id);
    expect(await screen.findByRole('option', { name: 'None' })).toBeTruthy();
    await user.keyboard('el-002');
    expect(optionNames()).toEqual(['EL-002Mainboard']);
    await user.keyboard('{Enter}');
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', second?.id);
  });

  it('says when nothing fits, and is given up with Escape', async () => {
    const { user, onFinish, onCancel } = edit(fieldOf('object'), undefined);
    await user.keyboard('gyroscope');
    expect(screen.getByText(/^No matching objects\./)).toBeTruthy();
    await user.keyboard('{Enter}{Escape}');
    await waitFor(() => {
      expect(onCancel).toHaveBeenCalledOnce();
    });
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('is offered first if it was chosen last, until something is typed (8.9)', async () => {
    const keys = () => optionNames().map((name) => name?.slice(0, 6));
    for (const key of ['el-005', 'el-003']) {
      const { user } = edit(fieldOf('object', { required: true }));
      await user.keyboard(`${key}{Enter}`);
      cleanup();
    }
    const { user } = edit(fieldOf('object', { required: true }));
    expect(keys().slice(0, 4)).toEqual(['EL-003', 'EL-005', 'EL-001', 'EL-002']);
    await user.keyboard('el-00');
    expect(keys().slice(0, 3)).toEqual(['EL-001', 'EL-002', 'EL-003']);
    cleanup();
    // Only what may be chosen here.
    edit(fieldOf('object', { required: true, targets: ['function'] }));
    expect(keys()[0]).toBe('FN-001');
  });

  it('is emptied with "None", and shows one that is gone as faulty', async () => {
    const gone: ModelObject['id'] = fixedId(1);
    const fault = { raw: gone, sentence: 'The object in “Sample” does not exist.' };
    const { user, onFinish } = edit(fieldOf('object'), gone, { fault });
    expect(document.querySelector('.field-raw--faulty')?.textContent).toBe(gone);
    await user.click(await screen.findByRole('option', { name: 'None' }));
    expect(onFinish).toHaveBeenCalledExactlyOnceWith('pick', null);
  });
});
