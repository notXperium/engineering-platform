import { arbitraryJson, createChannelPair } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  checkRequest,
  checkServiceMessage,
  failure,
  isMethod,
  isTopic,
  success,
  unknownMethod,
  type Method,
  type Topic,
} from './index.ts';
import { errorCases, methodCases, topicCases, type Cases } from './message-cases.ts';

const request = (method: string, params: unknown) => ({
  v: 1,
  kind: 'request',
  id: 7,
  method,
  params,
});
const response = (result: unknown) => ({ v: 1, kind: 'response', id: 7, ok: true, result });
const failed = (error: unknown) => ({ v: 1, kind: 'response', id: 7, ok: false, error });
const event = (topic: string, payload: unknown) => ({ v: 1, kind: 'event', topic, payload });

/** The user interface waits for the answer to call 7. */
const checkAnswer = (message: unknown, method: Method = 'app.info') =>
  checkServiceMessage(message, (id) => (id === 7 ? method : undefined));

interface Direction {
  readonly name: string;
  readonly cases: Cases;
  readonly wrap: (content: unknown) => Record<string, unknown>;
  readonly check: (message: unknown) => ReturnType<typeof checkRequest | typeof checkAnswer>;
  /** How a refusal looks. */
  readonly refusal: { readonly id?: number; readonly error: unknown };
}

const methodNames = Object.keys(methodCases) as Method[];
const directions: readonly Direction[] = [
  ...methodNames.map((method) => ({
    name: `the call ${method}`,
    cases: methodCases[method].params,
    wrap: (params: unknown) => request(method, params),
    check: checkRequest,
    refusal: { id: 7, error: { code: 'invalid-input' } },
  })),
  ...methodNames.map((method) => ({
    name: `the answer to ${method}`,
    cases: methodCases[method].result,
    wrap: response,
    check: (message: unknown) => checkAnswer(message, method),
    refusal: { id: 7, error: { code: 'internal' } },
  })),
  {
    name: 'the answer that a call has failed',
    cases: errorCases,
    wrap: failed,
    check: checkAnswer,
    refusal: { id: 7, error: { code: 'internal' } },
  },
  ...(Object.keys(topicCases) as Topic[]).map((topic) => ({
    name: `the event ${topic}`,
    cases: topicCases[topic],
    wrap: (payload: unknown) => event(topic, payload),
    check: checkAnswer,
    refusal: { error: { code: 'internal' } },
  })),
];

describe.each(directions)('$name', ({ cases, wrap, check, refusal }) => {
  it('is accepted with everything that belongs to it, and unchanged', () => {
    for (const content of cases.valid) {
      const message = wrap(content);
      const checked = check(message);
      expect(checked).toMatchObject({ ok: true });
      expect('message' in checked ? checked.message : 'request' in checked && checked.request).toBe(
        message,
      );
    }
  });

  it.each(cases.invalid)('is refused with %s', (_, content) => {
    expect(check(wrap(content))).toMatchObject({ ok: false, ...refusal });
  });

  it('is refused in another version of the protocol', () => {
    expect(check({ ...wrap(cases.valid[0]), v: 2 })).toMatchObject({
      ok: false,
      ...refusal,
      error: { issues: [{ path: 'v', code: 'wrong-value' }] },
    });
  });

  it('is refused without one of the fields of its envelope', () => {
    const message = wrap(cases.valid[0]);
    // Without a kind, or without "ok", nobody can say what else is missing.
    for (const field of Object.keys(message).filter((name) => name !== 'kind' && name !== 'ok')) {
      const rest = Object.fromEntries(Object.entries(message).filter(([name]) => name !== field));
      expect(check(rest)).toMatchObject({
        ok: false,
        error: { ...(refusal.error as object), issues: [{ path: field, code: 'missing' }] },
      });
    }
  });

  it('is refused if its envelope is no plain object', () => {
    const inherited: unknown = Object.create(wrap(cases.valid[0]));
    expect(check(inherited)).toMatchObject({
      ok: false,
      ...refusal,
      error: { issues: [{ path: '', code: 'not-json' }] },
    });
  });

  it('is refused with a field too many in its envelope', () => {
    expect(check({ ...wrap(cases.valid[0]), more: 1 })).toMatchObject({ ok: false, ...refusal });
  });
});

describe('a request', () => {
  it('names every mistake with its place and a text', () => {
    const wrong = { sessionId: 5, command: { name: 'object.create' }, more: 1 };
    const invalid = (code: string, field: string) => ({
      path: field,
      code,
      message: { key: `error.invalid-input.${code}`, params: { field } },
    });
    const checked = checkRequest(request('session.execute', wrong));
    const issues = [
      invalid('wrong-type', 'sessionId'),
      invalid('missing', 'command.input'),
      invalid('unknown-field', 'more'),
    ];
    expect(checked).toEqual({
      ok: false,
      id: 7,
      error: { code: 'invalid-input', message: issues[0]?.message, issues },
    });
  });

  it('names the phase that the core would not take', () => {
    const phases = [
      { id: 'concept', title: 'Concept' },
      { id: 'Not valid', title: 'X' },
      { id: 'concept', title: 'Again' },
    ];
    const params = { title: 'Lamp', viewTitle: 'Graph', phases };
    expect(checkRequest(request('projects.create', params))).toMatchObject({
      error: {
        code: 'invalid-input',
        issues: [
          { path: 'phases.1.id', code: 'wrong-value' },
          { path: 'phases.2.id', code: 'wrong-value' },
        ],
      },
    });
  });

  it('names the place of something that is no JSON', () => {
    const input = { patch: { props: [{ size: Number.NaN }] } };
    const command = { name: 'object.update', input };
    expect(checkRequest(request('session.execute', { sessionId: 's', command }))).toMatchObject({
      error: { issues: [{ path: 'command.input.patch.props.0.size', code: 'not-json' }] },
    });
  });

  it('is refused for a method that does not exist, also one that every object has', () => {
    for (const method of ['app.unknown', 'toString', '__proto__']) {
      expect(checkRequest(request(method, null))).toEqual({
        ok: false,
        id: 7,
        error: unknownMethod(method),
      });
    }
  });

  it.each([
    ['nothing', undefined],
    ['null', null],
    ['a text', 'app.info'],
    ['no id', { v: 1, kind: 'request', method: 'app.info', params: null }],
    ['an id that is no number', { ...request('app.info', null), id: '7' }],
    ['an answer', response(null)],
    ['an event', event('session.saved', { sessionId: 's', rev: 1 })],
  ])('that nobody waits for has no id to answer to: %s', (_, message) => {
    const checked = checkRequest(message);
    expect(checked).toMatchObject({ ok: false, error: { code: 'invalid-input' } });
    expect(checked).not.toHaveProperty('id');
  });
});

describe('a message of the service', () => {
  it('is refused if no call waits for it', () => {
    expect(checkAnswer({ ...response(null), id: 8 })).toMatchObject({ ok: false });
  });

  it('is refused if its topic does not exist', () => {
    for (const topic of ['session.other', 'toString']) {
      expect(checkAnswer(event(topic, {}))).toMatchObject({ ok: false });
    }
  });

  it('is refused if it is neither an answer nor an event', () => {
    for (const message of [undefined, null, 'x', [], request('app.info', null), { v: 1 }]) {
      expect(checkAnswer(message)).toMatchObject({ ok: false, error: { code: 'internal' } });
    }
  });
});

it('makes the answers that the other end accepts', () => {
  expect(checkAnswer(success<'projects.close'>(7, null), 'projects.close')).toMatchObject({
    ok: true,
  });
  expect(checkAnswer(failure(7, unknownMethod('x')))).toMatchObject({ ok: true });
});

it('knows its methods and topics, and nothing that every object has', () => {
  expect([isMethod('app.info'), isMethod('app.unknown'), isMethod('toString')]).toEqual([
    true,
    false,
    false,
  ]);
  expect([isTopic('session.saved'), isTopic('session.other'), isTopic('toString')]).toEqual([
    true,
    false,
    false,
  ]);
});

// ------------------------------------------------------------ as JSON

/** Things that a program can hold and JSON cannot. */
const noJson = fc.constantFrom<unknown>(
  undefined,
  Number.NaN,
  -Infinity,
  1n,
  new Date(0),
  new Map([['a', 1]]),
  Array.from({ length: 3 }),
);

/** Puts another value at a random place inside of `value`. */
function replaceAt(value: unknown, steps: readonly number[], other: unknown): unknown {
  const [step, ...rest] = steps;
  if (step === undefined || typeof value !== 'object' || value === null) return other;
  const keys = Object.keys(value);
  // One place more than there is: a new field.
  const key = keys[step % (keys.length + 1)] ?? 'new';
  const inner = replaceAt((value as Record<string, unknown>)[key], rest, other);
  if (Array.isArray(value)) {
    const items: readonly unknown[] = value;
    return key === 'new' ? [...items, inner] : items.with(Number(key), inner);
  }
  return Object.fromEntries([
    ...Object.entries(value).filter(([name]) => name !== key),
    [key, inner],
  ]);
}

/** Equal to the last detail. Only 0 and -0 count as one number, as in JSON. */
function isSame(one: unknown, other: unknown): boolean {
  if (typeof one !== 'object' || typeof other !== 'object' || !one || !other) return one === other;
  if (Array.isArray(one) !== Array.isArray(other)) return false;
  const keys = Object.keys(one);
  return (
    keys.length === Object.keys(other).length &&
    keys.every(
      (key) =>
        Object.hasOwn(other, key) &&
        isSame((one as Record<string, unknown>)[key], (other as Record<string, unknown>)[key]),
    )
  );
}

const openPlaces: readonly ((content: unknown) => Pick<Direction, 'check'> & {
  readonly message: unknown;
})[] = [
  (value) => ({
    message: request('local.set', { sessionId: 's', key: 'ui', value }),
    check: checkRequest,
  }),
  (input) => ({
    message: request('session.execute', { sessionId: 's', command: { name: 'x', input } }),
    check: checkRequest,
  }),
  (result) => ({
    message: response({ rev: 1, result }),
    check: (message) => checkAnswer(message, 'session.execute'),
  }),
  (props) => {
    const id = '01MA81NE40G4WXZ92EXJWH1MN5';
    const change = { kind: 'object', id, before: null, after: { id, type: 'note', props } };
    return {
      message: response({ changes: [change], issues: [] }),
      check: (message) => checkAnswer(message, 'session.preview'),
    };
  },
];

it('what a check accepts arrives unchanged, as JSON and through the channel', async () => {
  const { client, service } = createChannelPair();
  const arrived: unknown[] = [];
  service.onMessage((message) => arrived.push(message));
  let accepted = 0;
  const other = fc.oneof({ weight: 3, arbitrary: arbitraryJson }, { weight: 1, arbitrary: noJson });
  const place = fc.array(fc.nat(20), { minLength: 1, maxLength: 5 });
  /** One of the messages from above with something else at one place. */
  const changed = fc
    .tuple(
      fc.constantFrom(
        ...directions.flatMap(({ cases, wrap, check }) =>
          cases.valid.map((content) => ({ message: wrap(content), check })),
        ),
      ),
      place,
      other,
    )
    .map(([{ message, check }, at, value]) => ({ message: replaceAt(message, at, value), check }));
  /** Anything where the protocol allows any JSON. Elsewhere, few changes are accepted. */
  const filled = fc
    .tuple(arbitraryJson, place, other, fc.constantFrom(...openPlaces))
    .map(([json, at, value, fill]) => fill(replaceAt(json, at, value)));
  await fc.assert(
    fc.asyncProperty(fc.oneof(changed, filled), async ({ message, check }) => {
      if (!check(message).ok) return true;
      accepted++;
      client.send(message);
      await Promise.resolve();
      const asJson: unknown = JSON.parse(JSON.stringify(message));
      return isSame(message, asJson) && isSame(message, arrived.pop());
    }),
    { numRuns: 4000 },
  );
  // Otherwise the test would say nothing.
  expect(accepted).toBeGreaterThan(1000);
});
