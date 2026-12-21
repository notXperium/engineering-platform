import type { Channel } from '@platform/protocol';

export interface ChannelPair {
  readonly client: Channel;
  readonly service: Channel;
  /** Cuts the connection; both ends are told. */
  close(): void;
}

/**
 * Two connected channel ends inside one process. Like the real channel it
 * delivers later, in order, and hands over a copy.
 */
export function createChannelPair(): ChannelPair {
  const client = new End();
  const service = new End();
  client.peer = service;
  service.peer = client;
  return {
    client,
    service,
    close: () => {
      client.closed();
      service.closed();
    },
  };
}

class End implements Channel {
  peer: End | undefined;
  #isOpen = true;
  #receiver: ((message: unknown) => void) | undefined;
  #waiting: unknown[] = [];
  #closeListeners: (() => void)[] = [];

  send(message: unknown): void {
    if (!this.#isOpen) return;
    const copy: unknown = structuredClone(message);
    queueMicrotask(() => this.peer?.receive(copy));
  }

  onMessage(receiver: (message: unknown) => void): void {
    this.#receiver = receiver;
    const waiting = this.#waiting;
    this.#waiting = [];
    for (const message of waiting) receiver(message);
  }

  onClose(listener: () => void): void {
    this.#closeListeners.push(listener);
  }

  receive(message: unknown): void {
    if (!this.#isOpen) return;
    if (this.#receiver) this.#receiver(message);
    else this.#waiting.push(message);
  }

  closed(): void {
    if (!this.#isOpen) return;
    this.#isOpen = false;
    for (const listener of this.#closeListeners) listener();
  }
}
