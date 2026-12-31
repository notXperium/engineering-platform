// How values are written, read, ordered and compared (AP9: T11).

import { readProject, type JsonValue, type ModelObject } from '@platform/core/model';
import { fixedId, loadSampleProject, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fieldAt, fieldsOf, type Field, type FieldKind } from './field.ts';
import {
  compareSortValues,
  editText,
  firstLine,
  meets,
  momentText,
  numberText,
  readText,
  sortValueOf,
  textOfValue,
  type Condition,
  type ConditionKind,
} from './value-text.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error(read.problem.code);
const { graph } = read;
const element = (path: string) => fieldAt(fieldsOf(graph, 'element'), path, 'element');
const requirement = (path: string) => fieldAt(fieldsOf(graph, 'requirement'), path, 'requirement');
const mass = element('props.metrics.mass');
const quantity = element('props.quantity');
const any = (kind: FieldKind): Field => ({ ...quantity, kind, path: 'props.x' });

describe('a number (17.1)', () => {
  it('is written with a point, a comma for thousands and a real minus sign', () => {
    expect([5000, 57.4, -3, 0.001].map(numberText)).toEqual(['5,000', '57.4', '−3', '0.001']);
  });

  it.each([
    ['57.4', 57.4],
    ['57,4', 57.4],
    [' −3 ', -3],
    ['.5', 0.5],
    ['2.', 2],
  ])('is read from %j', (text, value) => {
    expect(readText(any('number'), text)).toEqual({ ok: true, value });
  });

  it.each(['two', '1.2.3', '1,000.5', '1e5', '-', '0x10', '1 000'])(
    'is not guessed from %j',
    (text) => {
      expect(readText(any('number'), text)).toEqual({ ok: false, sentence: 'Enter a number.' });
    },
  );

  it.each([
    ['5,000', 'Enter 5000 or 5.0. A comma counts as a decimal point.'],
    ['12,345', 'Enter 12345 or 12.3450. A comma counts as a decimal point.'],
    ['−1,500', 'Enter −1500 or −1.5. A comma counts as a decimal point.'],
    ['1,000,000', 'Enter 1000000. A comma counts as a decimal point.'],
    ['5.000', 'Enter 5000 or 5.0. “5.000” can be read both ways.'],
    ['-5.000', 'Enter −5000 or −5.0. “−5.000” can be read both ways.'],
    ['1.250', 'Enter 1250 or 1.25. “1.250” can be read both ways.'],
    // What it says instead is never refused itself.
    ['12.345', 'Enter 12345 or 12.3450. “12.345” can be read both ways.'],
    ['1.250.000', 'Enter 1250000.'],
  ])('is not guessed from %j, which looks like thousands', (text, sentence) => {
    expect(readText(any('number'), text)).toEqual({ ok: false, sentence });
    expect(readText(mass, `${text} g`)).toEqual({ ok: false, sentence });
    const instead = /^Enter ([−\d]+)(?: or ([−\d.]+\d))?\./.exec(sentence)?.slice(1) ?? [];
    for (const one of instead.filter((part) => part !== undefined)) {
      expect(readText(any('number'), one), one).toMatchObject({ ok: true });
    }
  });

  it('is what it says as long as nobody has typed it', () => {
    // Stored like this, and only the unit beside it was changed.
    expect(readText(mass, '1.125', 'kg', true)).toEqual({
      ok: true,
      value: { unit: 'kg', value: 1.125 },
    });
    expect(readText(any('number'), '1.125', undefined, true)).toEqual({ ok: true, value: 1.125 });
  });

  it('is found by a condition however it is written', () => {
    const object = {
      id: 'x',
      type: 'element',
      props: { x: 1.125, metrics: { mass: { value: 1.125, unit: 'kg' } } },
    };
    const field = any('number');
    expect(meets(field, { field: field.path, op: 'eq', value: '1.125' }, object, graph)).toBe(true);
    expect(meets(mass, { field: mass.path, op: 'eq', value: '1.125 kg' }, object, graph)).toBe(
      true,
    );
  });

  it.each([
    ['0,500', 0.5],
    ['-0,250', -0.25],
    ['00,125', 0.125],
    ['0.125', 0.125],
    ['-0.250', -0.25],
  ])('is read from %j: thousands never begin with a zero', (text, number) => {
    expect(readText(any('number'), text)).toEqual({ ok: true, value: number });
    expect(readText(any('integer'), text)).toMatchObject({ ok: false });
  });

  it.each([
    ['1,5', 1.5],
    ['0,25', 0.25],
    ['5,00', 5],
    ['1234,567', 1234.567],
    ['5,5', 5.5],
    ['5.5', 5.5],
    ['5.0000', 5],
    ['1234.567', 1234.567],
    ['5000', 5000],
  ])('has a comma or a point for the fraction in %j', (text, value) => {
    expect(readText(any('number'), text)).toEqual({ ok: true, value });
  });

  it('that is whole has no sign for a fraction at all', () => {
    const sentence = 'Enter a whole number of 1 or more.';
    for (const text of ['2.0', '2,0', '2.', '5.0000', '0.125']) {
      expect(readText(quantity, text), text).toEqual({ ok: false, sentence });
    }
    expect(readText(quantity, '5,000')).toEqual({
      ok: false,
      sentence: 'Enter 5000. A comma counts as a decimal point.',
    });
    expect(readText(quantity, '5.000')).toEqual({
      ok: false,
      sentence: 'Enter 5000. “5.000” can be read both ways.',
    });
    expect(readText(quantity, '1.250.000')).toEqual({ ok: false, sentence: 'Enter 1250000.' });
  });

  it('is whole where the schema says so', () => {
    expect(readText(quantity, '2')).toEqual({ ok: true, value: 2 });
    const sentence = 'Enter a whole number of 1 or more.';
    expect(readText(quantity, '2.5')).toEqual({ ok: false, sentence });
    // Too small is for the service to say.
    expect(readText(quantity, '0')).toEqual({ ok: true, value: 0 });
  });
});

describe('a quantity', () => {
  it('has its unit behind it', () => {
    expect(textOfValue(mass, { unit: 'g', value: 1500 }, graph)).toBe('1,500 g');
  });

  it.each([
    ['150', 'g', { unit: 'g', value: 150 }],
    ['1.5 kg', 'g', { unit: 'kg', value: 1.5 }],
    ['1,5kg', 'g', { unit: 'kg', value: 1.5 }],
    ['150', undefined, { unit: 'g', value: 150 }],
  ])('%j with %j chosen', (text, unit, value) => {
    expect(readText(mass, text, unit)).toEqual({ ok: true, value });
  });

  it('takes a unit only as it is written, or all in small letters if that is clear', () => {
    const power = element('props.metrics.power');
    const unknown = (of: string) => ({
      ok: false,
      sentence: `The unit does not belong to “${of}”. Choose another one.`,
    });
    for (const text of ['5 MW', '5 Mw'])
      expect(readText(power, text), text).toEqual(unknown('Power'));
    for (const text of ['1.5 KG', '5 Mg', '5 MG', '5 G']) {
      expect(readText(mass, text), text).toEqual(unknown('Mass'));
    }
    expect(readText(power, '5 w')).toEqual({ ok: true, value: { unit: 'W', value: 5 } });
    expect(readText(power, '5 mw')).toEqual({ ok: true, value: { unit: 'mW', value: 5 } });
    // Two units that differ only in this: small letters say which one only if it is written so.
    const both: Field = { ...power, units: ['MW', 'mW', 'kHz'], factors: {} };
    expect(readText(both, '5 mw')).toEqual(unknown('Power'));
    expect(readText(both, '5 mW')).toEqual({ ok: true, value: { unit: 'mW', value: 5 } });
    expect(readText(both, '5 khz')).toEqual({ ok: true, value: { unit: 'kHz', value: 5 } });
  });

  it('refuses a unit of another metric, and a unit without a number', () => {
    const unit = 'The unit does not belong to “Mass”. Choose another one.';
    expect(readText(mass, '5 W', 'g')).toEqual({ ok: false, sentence: unit });
    expect(readText(mass, 'kg', 'g')).toEqual({ ok: false, sentence: 'Enter a number.' });
  });
});

/** As the user reads it, whatever came out of the reading. */
const clock = (value: JsonValue | null) => (typeof value === 'string' ? momentText(value) : '');

describe('a moment', () => {
  const moment = any('datetime');

  it('is shown and typed by the clock of this computer, and stored in UTC', () => {
    const typed = readText(moment, '2026-12-19 14:05');
    const stored = typed.ok ? typed.value : null;
    expect(stored).toBe(new Date(2026, 11, 19, 14, 5).toISOString().replace('.000', ''));
    expect(clock(stored)).toBe('2026-12-19 14:05');
    const day = readText(moment, '2026-12-19');
    expect(day.ok && clock(day.value)).toBe('2026-12-19 00:00');
  });

  it.each(['yesterday', '2026-02-30', '2026-12-19 24:00', '2026-12-19 14:60', '19.12.2026'])(
    '%j is none',
    (text) => {
      const sentence = 'Enter a date like 2026-12-19 14:05.';
      expect(readText(moment, text)).toEqual({ ok: false, sentence });
    },
  );

  it('without a time is a date', () => {
    expect(readText(any('date'), '2026-2-3')).toEqual({ ok: true, value: '2026-02-03' });
    const sentence = 'Enter a date like 2026-12-19.';
    expect(readText(any('date'), '2026-02-03 10:00')).toEqual({ ok: false, sentence });
    expect(readText(any('date'), 'soon')).toEqual({ ok: false, sentence });
  });
});

it('a field that is emptied has no value, whatever its type', () => {
  for (const kind of ['string', 'text', 'integer', 'number', 'date', 'datetime'] as const) {
    expect(readText(any(kind), '  '), kind).toEqual({ ok: true, value: null });
  }
  expect(readText(mass, '', 'g')).toEqual({ ok: true, value: null });
});

it('what a field shows for editing is read as the same value again', async () => {
  const cases: fc.Arbitrary<readonly [Field, JsonValue]> = fc.oneof(
    fc.tuple(fc.constant(any('integer')), fc.integer()),
    fc.tuple(
      fc.constant(any('number')),
      fc.double({ noNaN: true, min: -1e6, max: 1e6 }).map((one) => Math.round(one * 1000) / 1000),
    ),
    fc.tuple(
      fc.constant(any('datetime')),
      fc
        .date({ min: new Date(2000, 0), max: new Date(2090, 0), noInvalidDate: true })
        .map((date) => {
          date.setSeconds(0, 0);
          return date.toISOString().replace('.000', '');
        }),
    ),
    fc.tuple(
      fc.constant(mass),
      fc.record({ unit: fc.constantFrom('g', 'kg', 'mg'), value: fc.nat(100_000) }),
    ),
  );
  await fc.assert(
    fc.property(cases, ([field, value]) => {
      const unit = (value as { readonly unit?: string }).unit;
      const again = readText(field, editText(field, value), unit);
      // Where the clock is set back, an hour of the day exists twice.
      if (field.kind === 'datetime') {
        expect(again.ok && clock(again.value)).toBe(clock(value));
      } else expect(again).toEqual({ ok: true, value: value === 0 ? 0 : value });
    }),
  );
});

describe('the first line of a text in Markdown', () => {
  it.each([
    ['', ''],
    ['\n\n  \nHello', 'Hello'],
    ['# A **bold** title', 'A bold title'],
    ['- [ ] see [the page](https://example.org)', '[ ] see the page'],
    ['> *quoted* `code`', 'quoted code'],
    ['```c\nint x;', 'int x;'],
    ['---\nafter', 'after'],
    ['2 * 3 * 4 and snake_case_name', '2 * 3 * 4 and snake_case_name'],
    ['1. first', 'first'],
  ])('of %j', (text, line) => {
    expect(firstLine(text)).toBe(line);
  });
});

describe('the order of a column', () => {
  const order = (field: Field, values: readonly (JsonValue | undefined)[]) => {
    const [, name = '', metric] = field.path.split('.');
    const objects = values.map((value, index): ModelObject => {
      const id = fixedId(index);
      if (value === undefined) return { id, type: 'element' };
      if (name === '') return { id, type: 'element', [field.path]: value };
      return { id, type: 'element', props: { [name]: metric ? { [metric]: value } : value } };
    });
    return objects
      .toSorted((a, b) =>
        compareSortValues(sortValueOf(field, a, graph) ?? '~', sortValueOf(field, b, graph) ?? '~'),
      )
      .map(({ id }) => values[Number(objects.findIndex((one) => one.id === id))]);
  };

  it('goes by the number of a key', () => {
    expect(order(element('key'), ['EL-1000', 'EL-020', 'EL-999'])).toEqual([
      'EL-020',
      'EL-999',
      'EL-1000',
    ]);
  });

  it('goes by the order of the schema for choices', () => {
    expect(order(requirement('props.priority'), ['could', 'must', 'should'])).toEqual([
      'must',
      'should',
      'could',
    ]);
  });

  it('counts units, and the value an object has without saying so', () => {
    const light = { unit: 'g', value: 900 };
    const heavy = { unit: 'kg', value: 1 };
    expect(order(mass, [heavy, light])).toEqual([light, heavy]);
    expect(order(quantity, [3, undefined, 2])).toEqual([undefined, 2, 3]);
  });

  it('reads texts as people do', () => {
    expect(order(element('title'), ['part 10', 'Part 2', 'älter', 'zoo'])).toEqual([
      'älter',
      'Part 2',
      'part 10',
      'zoo',
    ]);
  });
});

describe('a condition of a filter (10.4)', () => {
  const object: ModelObject = {
    id: fixedId(1),
    type: 'element',
    title: 'Battery Charger',
    props: {
      disciplines: ['electronics', 'software'],
      metrics: { mass: { unit: 'kg', value: 1.5 } },
      phase: 'release',
    },
  };
  const holds = (field: Field, op: ConditionKind, value?: string) => {
    const condition: Condition = {
      field: field.path,
      op,
      ...(value !== undefined && { value }),
    };
    return meets(field, condition, object, graph);
  };

  it('compares texts without regard to capital letters', () => {
    const title = element('title');
    expect(holds(title, 'eq', 'battery charger')).toBe(true);
    expect(holds(title, 'eq', 'battery')).toBe(false);
    expect(holds(title, 'ne', 'battery')).toBe(true);
    expect(holds(title, 'contains', 'CHARG')).toBe(true);
    expect(holds(title, 'contains', 'pump')).toBe(false);
  });

  it('is met by one of several values', () => {
    const disciplines = element('props.disciplines');
    expect(holds(disciplines, 'eq', 'software')).toBe(true);
    expect(holds(disciplines, 'eq', 'mechanical')).toBe(false);
    expect(holds(disciplines, 'ne', 'mechanical')).toBe(true);
    expect(holds(disciplines, 'contains', 'electr')).toBe(true);
  });

  it('with a day means that day alone', () => {
    const moment: Field = { ...element('title'), kind: 'datetime', path: 'props.at' };
    const day: Field = { ...moment, kind: 'date', path: 'props.day' };
    const at = (month: number, date: number): ModelObject => ({
      id: fixedId(2),
      type: 'element',
      props: {
        at: new Date(2026, month, date, 14, 5).toISOString().replace('.000', ''),
        day: `2026-12-${String(date).padStart(2, '0')}`,
      },
    });
    const is = (field: Field, value: string, date: number) =>
      meets(field, { field: field.path, op: 'eq', value }, at(11, date), graph);
    for (const field of [moment, day]) {
      expect(is(field, '2026-12-19', 19)).toBe(true);
      expect(is(field, '2026-12-1', 1)).toBe(true);
      expect(is(field, '2026-12-1', 10)).toBe(false);
      expect(is(field, '2026-12-1', 19)).toBe(false);
      expect(is(field, '2026-12', 19)).toBe(false);
      expect(is(field, '2026', 19)).toBe(false);
    }
    expect(is(moment, '2026-12-19 14:05', 19)).toBe(true);
    expect(is(moment, '2026-12-19 14:0', 19)).toBe(false);
    expect(is(moment, '2026-12-19 14:06', 19)).toBe(false);
  });

  it('knows empty fields', () => {
    expect(holds(element('props.label'), 'empty')).toBe(true);
    expect(holds(element('props.label'), 'not-empty')).toBe(false);
    expect(holds(element('title'), 'empty')).toBe(false);
    expect(holds(element('props.label'), 'ne', 'System')).toBe(true);
  });

  it('counts quantities and numbers', () => {
    expect(holds(mass, 'eq', '1500 g')).toBe(true);
    expect(holds(mass, 'eq', '1.5')).toBe(true);
    expect(holds(mass, 'eq', '1500')).toBe(false);
    expect(holds(quantity, 'eq', '1')).toBe(true);
    expect(holds(quantity, 'ne', '1')).toBe(false);
  });
});
