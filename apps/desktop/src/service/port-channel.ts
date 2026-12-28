import type { Channel } from '@platform/protocol';
import type { MessagePortMain } from 'electron';

/** The end of the message channel in the background process. */
export function createPortChannel(port: MessagePortMain): Channel {
  return {
    send: (message) => {
      port.postMessage(message);
    },
    onMessage: (receiver) => {
      port.on('message', (event) => {
        receiver(event.data);
      });
      port.start();
    },
    onClose: (listener) => {
      port.once('close', listener);
    },
  };
}
