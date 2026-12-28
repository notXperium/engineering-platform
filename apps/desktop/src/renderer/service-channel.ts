import type { Channel } from '@platform/protocol';
import { servicePortMessage } from '../shared/bridge.ts';
import type { AppBridge, bridgeName } from '../shared/bridge.ts';

declare global {
  interface Window {
    readonly [bridgeName]: AppBridge;
  }
}

/** Asks the main process for a channel to the service and waits for it. */
export async function openServiceChannel(): Promise<Channel> {
  const port = await new Promise<MessagePort>((resolve) => {
    const receive = (event: MessageEvent) => {
      const [received] = event.ports;
      if (event.source !== window || event.data !== servicePortMessage || !received) return;
      window.removeEventListener('message', receive);
      resolve(received);
    };
    window.addEventListener('message', receive);
    window.appBridge.requestServicePort();
  });
  return {
    send: (message) => {
      port.postMessage(message);
    },
    onMessage: (receiver) => {
      port.onmessage = (event) => {
        receiver(event.data);
      };
    },
    onClose: (listener) => {
      port.addEventListener('close', listener, { once: true });
    },
  };
}
