// The other end of a service, the way a user interface does it: it only sends
// and receives messages, and keeps a copy of the model that follows the events.

import { createGraph, type Graph, type JsonValue } from '@platform/core/model';
import {
  checkServiceMessage,
  type Channel,
  type CommandError,
  type Event,
  type Method,
  type MethodMap,
  type Snapshot,
  type Topic,
  type TopicMap,
} from '@platform/protocol';
import { createChannelPair } from './channel-pair.ts';

export type Answer<M extends Method> =
  | { readonly ok: true; readonly result: MethodMap[M]['result'] }
  | { readonly ok: false; readonly error: CommandError };

export class ProtocolClient {
  readonly events: Event[] = [];
  /** The topics of the events and the methods of the answers, as they came in. */
  readonly arrivals: string[] = [];
  /** Every message as it came in. */
  readonly received: unknown[] = [];
  readonly #channel: Channel;
  readonly #waiting = new Map<number, { method: Method; settle: (answer: never) => void }>();
  readonly #watchers = new Set<() => void>();
  #failure: Error | undefined;
  #nextId = 1;
  sessionId = '';
  copy: Graph | undefined;
  rev = -1;

  /** A new window of this service. */
  static of(service: { serve(channel: Channel): void }): ProtocolClient {
    const { client, service: end } = createChannelPair();
    service.serve(end);
    return new ProtocolClient(client);
  }

  constructor(channel: Channel) {
    this.#channel = channel;
    channel.onMessage((message) => {
      try {
        this.#receive(message);
      } catch (error) {
        // Whoever waits for something must not wait for ever, and the test has to fail.
        this.#failure = error instanceof Error ? error : new Error(String(error));
        for (const { settle } of this.#waiting.values()) settle(undefined as never);
      }
      for (const look of [...this.#watchers]) look();
    });
  }

  #receive(received: unknown): void {
    this.received.push(received);
    const checked = checkServiceMessage(received, (id) => this.#waiting.get(id)?.method);
    if (!checked.ok) throw new Error(JSON.stringify([received, checked.error]));
    const { message } = checked;
    if (message.kind === 'response') {
      const { id } = message;
      const waiting = this.#waiting.get(id);
      this.arrivals.push(`answer to ${waiting?.method ?? 'nothing'}`);
      const answer = message.ok
        ? { ok: true, result: message.result }
        : { ok: false, error: message.error };
      this.#waiting.delete(id);
      waiting?.settle(answer as never);
      return;
    }
    this.events.push(message);
    this.arrivals.push(message.topic);
    if (message.topic === 'session.changed') this.#follow(message.payload);
    if (message.topic === 'session.reloaded') {
      this.#expectNext(message.payload.sessionId, message.payload.snapshot.rev);
      this.copy = createGraph(message.payload.snapshot);
    }
  }

  ask<M extends Method>(method: M, params: MethodMap[M]['params']): Promise<Answer<M>> {
    return this.askAnything(method, params) as Promise<Answer<M>>;
  }

  async askAnything(method: Method, params: unknown): Promise<Answer<Method>> {
    const id = this.#nextId++;
    const answer = await new Promise<Answer<Method>>((settle) => {
      this.#waiting.set(id, { method, settle });
      this.#channel.send({ v: 1, kind: 'request', id, method, params });
    });
    if (this.#failure) throw this.#failure;
    return answer;
  }

  async get<M extends Method>(
    method: M,
    params: MethodMap[M]['params'],
  ): Promise<MethodMap[M]['result']> {
    const answer = await this.ask(method, params);
    if (!answer.ok) throw new Error(`${method}: ${JSON.stringify(answer.error)}`);
    return answer.result;
  }

  /** The error. undefined if there was none. */
  async refusal<M extends Method>(
    method: M,
    params: MethodMap[M]['params'],
  ): Promise<CommandError | undefined> {
    const answer = await this.ask(method, params);
    return answer.ok ? undefined : answer.error;
  }

  async open(projectId: string): Promise<Snapshot> {
    const { sessionId, snapshot } = await this.get('projects.open', { projectId });
    this.sessionId = sessionId;
    this.copy = createGraph(snapshot);
    this.rev = snapshot.rev;
    return snapshot;
  }

  async close(): Promise<void> {
    await this.get('projects.close', { sessionId: this.sessionId });
  }

  async run(name: string, input: JsonValue): Promise<MethodMap['session.execute']['result']> {
    return this.get('session.execute', { sessionId: this.sessionId, command: { name, input } });
  }

  async snapshot(): Promise<Snapshot> {
    return this.get('session.snapshot', { sessionId: this.sessionId });
  }

  topics(): string[] {
    return this.events.map(({ topic }) => topic);
  }

  eventsAbout<T extends Topic>(topic: T): readonly TopicMap[T][] {
    // The check of the message has seen to it that topic and content belong together.
    return this.events
      .filter((event) => event.topic === topic)
      .map(({ payload }) => payload as TopicMap[T]);
  }

  /** Waits until this is true. It is looked at after every message. */
  until(isSo: () => boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      const look = () => {
        if (!this.#failure && !isSo()) return;
        this.#watchers.delete(look);
        if (this.#failure) reject(this.#failure);
        else resolve();
      };
      this.#watchers.add(look);
      look();
    });
  }

  /** Waits for so many events about this topic in all, and gives the last of them. */
  async event<T extends Topic>(topic: T, count = 1): Promise<TopicMap[T]> {
    await this.until(() => this.eventsAbout(topic).length >= count);
    const [event] = this.eventsAbout(topic).slice(count - 1);
    if (event === undefined) throw new Error(`There is no event ${topic}.`);
    return event;
  }

  /** Every event that brings another model raises the revision by one. */
  #expectNext(sessionId: string, rev: number): void {
    if (sessionId !== this.sessionId || rev !== this.rev + 1) {
      throw new Error(`Revision ${String(rev)} of ${sessionId} came after ${String(this.rev)}.`);
    }
    this.rev = rev;
  }

  #follow({ sessionId, rev, changes }: TopicMap['session.changed']): void {
    this.#expectNext(sessionId, rev);
    for (const change of changes) {
      const { copy } = this;
      if (change.kind === 'project') this.copy = copy?.with({ project: change.after });
      else if (change.kind === 'object') {
        const { id, after } = change;
        this.copy = copy?.with(after ? { putObjects: [after] } : { deleteObjects: [id] });
      } else {
        const { id, after } = change;
        this.copy = copy?.with(after ? { putLinks: [after] } : { deleteLinks: [id] });
      }
    }
  }
}
