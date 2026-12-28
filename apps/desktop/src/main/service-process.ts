import path from 'node:path';
import { app, MessageChannelMain, utilityProcess } from 'electron';
import type { MessagePortMain } from 'electron';
import type { FromService, SystemTask, ToService } from '../shared/connect-message.ts';
import { doSystemTask } from './system-tasks.ts';

export interface ServiceProcess {
  /** Gives the service one end of a new channel and returns the other one. */
  connect(): MessagePortMain;
  /** The window has come to the front: somebody else may have changed the projects. */
  windowFocused(): void;
  /**
   * Has everything written and all projects closed. false if something could
   * not be written: then its project stays open, with all changes.
   */
  finish(): Promise<boolean>;
}

/** Starts the background process. The main process never reads what the window says to it. */
export function startService(dataFolder: string): ServiceProcess {
  const child = utilityProcess.fork(path.join(import.meta.dirname, 'service.js'), [], {
    serviceName: 'service',
  });
  const finishing = new Map<number, (isSaved: boolean) => void>();
  let nextId = 1;
  let isRunning = true;
  const send = (message: ToService, ports: MessagePortMain[] = []) => {
    child.postMessage(message, ports);
  };
  child.once('exit', () => {
    isRunning = false;
    // There is nothing left that could still be written.
    for (const resolve of finishing.values()) resolve(true);
  });
  child.on('message', (message: FromService) => {
    if (message.kind === 'ask') answer(message.id, message.task).catch(console.error);
    else {
      finishing.get(message.id)?.(message.isSaved);
      finishing.delete(message.id);
    }
  });
  const answer = async (id: number, task: SystemTask): Promise<void> => {
    const outcome = await doSystemTask(task).then(
      (done) => ({ isDone: true, ...done }),
      () => ({ isDone: false }),
    );
    if (isRunning) send({ kind: 'answer', id, ...outcome });
  };

  return {
    connect: () => {
      const { port1, port2 } = new MessageChannelMain();
      if (!isRunning) {
        // The window learns at once that nobody will answer.
        port1.close();
        return port2;
      }
      send({ kind: 'connect', appVersion: app.getVersion(), dataFolder }, [port1]);
      return port2;
    },
    windowFocused: () => {
      if (isRunning) send({ kind: 'focus' });
    },
    finish: () =>
      new Promise((resolve) => {
        if (!isRunning) {
          resolve(true);
          return;
        }
        const id = nextId++;
        finishing.set(id, resolve);
        send({ kind: 'finish', id });
      }),
  };
}
