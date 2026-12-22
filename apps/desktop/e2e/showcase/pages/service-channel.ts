import type { Channel } from '@platform/protocol';

/** What open-showcase.ts puts into the page. */
interface Bindings {
  openToService(): Promise<void>;
  toService(message: unknown): Promise<void>;
  fromService?: (message: unknown) => void;
}

/** Leads to the stand-in service in the process of the test. */
export async function openServiceChannel(): Promise<Channel> {
  const bindings = globalThis as unknown as Bindings;
  const waiting: unknown[] = [];
  bindings.fromService = (message) => waiting.push(message);
  await bindings.openToService();
  return {
    send: (message) => {
      bindings.toService(message).catch(console.error);
    },
    onMessage: (receiver) => {
      bindings.fromService = receiver;
      for (const message of waiting.splice(0)) receiver(message);
    },
    onClose: () => {
      // It lasts as long as the page.
    },
  };
}
