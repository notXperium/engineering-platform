// The envelope of the messages, and the two checks of a whole message: one for
// the service, one for the user interface.

import type { CommandError, CommandIssue } from '@platform/core/engine';
import { z } from '@platform/core/model';
import { formProblems, problemsOf } from './check.ts';
import { commandError, json } from './forms.ts';
import { isMethod, methods, type Method, type MethodMap } from './methods.ts';
import { isTopic, topics, type Topic, type TopicMap } from './topics.ts';

/**
 * Rises with every incompatible change of the messages. Both ends come from the
 * same build; a message with another version is refused, so that shows at the
 * first message.
 */
export const PROTOCOL_VERSION = 1;

interface Envelope<Kind extends string> {
  readonly v: typeof PROTOCOL_VERSION;
  readonly kind: Kind;
}

/** For one method, or for any of them. */
export type Request<M extends Method = Method> = {
  readonly [Name in M]: Envelope<'request'> & {
    readonly id: number;
    readonly method: Name;
    readonly params: MethodMap[Name]['params'];
  };
}[M];

export type Success<M extends Method = Method> = Envelope<'response'> & {
  readonly id: number;
  readonly ok: true;
  readonly result: MethodMap[M]['result'];
};

export type Failure = Envelope<'response'> & {
  readonly id: number;
  readonly ok: false;
  readonly error: CommandError;
};

export type Response<M extends Method = Method> = Success<M> | Failure;

/** About one topic, or about any of them. */
export type Event<T extends Topic = Topic> = {
  readonly [Name in T]: Envelope<'event'> & {
    readonly topic: Name;
    readonly payload: TopicMap[Name];
  };
}[T];

export function success<M extends Method>(id: number, result: MethodMap[M]['result']): Success<M> {
  return { v: PROTOCOL_VERSION, kind: 'response', id, ok: true, result };
}

export function failure(id: number, error: CommandError): Failure {
  return { v: PROTOCOL_VERSION, kind: 'response', id, ok: false, error };
}

const v = z.literal(PROTOCOL_VERSION);
const id = z.int();
const requestRule = z.strictObject({
  v,
  kind: z.literal('request'),
  id,
  method: z.string(),
  params: json,
});
const eventRule = z.strictObject({
  v,
  kind: z.literal('event'),
  topic: z.string(),
  payload: json,
});
const kind = z.literal('response');
const responseRule = z.discriminatedUnion('ok', [
  z.strictObject({ v, kind, id, ok: z.literal(true), result: json }),
  z.strictObject({ v, kind, id, ok: z.literal(false), error: commandError }),
]);

/** An answer goes to `id`. Without it nobody waits for one. */
export interface Rejected {
  readonly ok: false;
  readonly id?: number;
  readonly error: CommandError;
}

/** For the service: is this a request that it can work on? */
export function checkRequest(message: unknown): { ok: true; request: Request } | Rejected {
  const answerTo = fieldOf(message, 'kind') === 'response' ? {} : idOf(message);
  const reject = (error: CommandError): Rejected => ({ ok: false, ...answerTo, error });

  const problems = formProblems(requestRule, message);
  if (problems.length > 0) return reject(invalidInput(problems));
  const { method, params } = message as z.infer<typeof requestRule>;
  if (!isMethod(method)) return reject(unknownMethod(method));
  const wrong = problemsOf(methods[method].params, params);
  if (wrong.length > 0) return reject(invalidInput(wrong));
  return { ok: true, request: message as Request };
}

/**
 * For the user interface: is this an answer to one of its calls, or an event?
 * `methodOf` tells which method was called with an id; undefined if none waits.
 */
export function checkServiceMessage(
  message: unknown,
  methodOf: (id: number) => Method | undefined,
): { ok: true; message: Response | Event } | Rejected {
  const isEvent = fieldOf(message, 'kind') === 'event';
  const answerTo = isEvent ? {} : idOf(message);
  const reject = (problems: readonly CommandIssue[]): Rejected => ({
    ok: false,
    ...answerTo,
    error: malformed(problems),
  });

  if (isEvent) {
    const problems = formProblems(eventRule, message);
    if (problems.length > 0) return reject(problems);
    const { topic, payload } = message as z.infer<typeof eventRule>;
    if (!isTopic(topic)) return reject([]);
    const wrong = problemsOf(topics[topic], payload);
    return wrong.length > 0 ? reject(wrong) : { ok: true, message: message as Event };
  }
  const problems = formProblems(responseRule, message);
  if (problems.length > 0) return reject(problems);
  const response = message as z.infer<typeof responseRule>;
  const method = methodOf(response.id);
  if (!method) return reject([]);
  const wrong = response.ok
    ? problemsOf(methods[method].result, response.result)
    : problemsOf(commandError, response.error);
  return wrong.length > 0 ? reject(wrong) : { ok: true, message: message as Response };
}

/** The service does not know this method. */
export function unknownMethod(method: string): CommandError {
  const message = { key: 'error.not-found.method', params: { method } };
  return { code: 'not-found', message };
}

function invalidInput(issues: readonly CommandIssue[]): CommandError {
  const message = issues[0]?.message ?? { key: 'error.invalid-input.wrong-value' };
  return { code: 'invalid-input', message, issues };
}

/** The user can do nothing about it. The issues are for whoever looks for the mistake. */
function malformed(issues: readonly CommandIssue[]): CommandError {
  return { code: 'internal', message: { key: 'error.internal' }, issues };
}

function fieldOf(message: unknown, name: string): unknown {
  if (typeof message !== 'object' || message === null) return undefined;
  return (message as Readonly<Record<string, unknown>>)[name];
}

/** Also of a message that is otherwise malformed, so that its sender does not wait forever. */
function idOf(message: unknown): { readonly id?: number } {
  const given = fieldOf(message, 'id');
  return id.safeParse(given).success ? { id: given as number } : {};
}
