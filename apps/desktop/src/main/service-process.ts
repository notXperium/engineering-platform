import path from 'node:path';
import { app, MessageChannelMain, utilityProcess } from 'electron';
import type { MessagePortMain } from 'electron';
import type { ConnectMessage } from '../shared/connect-message.ts';

export interface ServiceProcess {
  /** Gives the service one end of a new channel and returns the other one. */
  connect(): MessagePortMain;
}

/** Starts the background process. The main process never reads its messages. */
export function startService(): ServiceProcess {
  const child = utilityProcess.fork(path.join(import.meta.dirname, 'service.js'), [], {
    serviceName: 'service',
  });
  let isRunning = true;
  child.once('exit', () => {
    isRunning = false;
  });
  return {
    connect: () => {
      const { port1, port2 } = new MessageChannelMain();
      if (!isRunning) {
        // The window learns at once that nobody will answer.
        port1.close();
        return port2;
      }
      const message: ConnectMessage = { appVersion: app.getVersion() };
      child.postMessage(message, [port1]);
      return port2;
    },
  };
}
