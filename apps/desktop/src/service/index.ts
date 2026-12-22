import { arch, platform, release } from 'node:os';
import path from 'node:path';
import { createHost } from '@platform/host';
import type { Host } from '@platform/host';
import { createProjectStore } from '@platform/store';
import { appName } from '@platform/texts';
import type { ConnectMessage, FromService, ToService } from '../shared/connect-message.ts';
import { createIds } from './ids.ts';
import { openLogFile } from './log-file.ts';
import { createMainProcess } from './main-process.ts';
import { createPortChannel } from './port-channel.ts';
import { createShell } from './shell.ts';

// Entry of the background process. The main process sends one port per window.
let host: Host | undefined;

const send = (message: FromService) => {
  process.parentPort.postMessage(message);
};
const mainProcess = createMainProcess(send);

process.parentPort.on('message', ({ data, ports: [port] }) => {
  const message = data as ToService;
  switch (message.kind) {
    case 'connect':
      host ??= startHost(message);
      if (port) host.serve(createPortChannel(port));
      break;
    case 'focus':
      host?.checkForChanges().catch(console.error);
      break;
    case 'finish':
      finish(message.id).catch(console.error);
      break;
    case 'answer':
      mainProcess.answered(message);
      break;
  }
});

async function finish(id: number): Promise<void> {
  const isSaved = await (host?.closeProjects() ?? true);
  send({ kind: 'finished', id, isSaved });
}

function startHost({ appVersion, dataFolder }: ConnectMessage): Host {
  const clock = { now: () => new Date().toISOString().replace(/\.\d+Z$/, 'Z') };
  return createHost({
    appVersion,
    os: { platform: platform(), version: osVersion(), arch: arch() },
    openStore: (format) => createProjectStore({ folder: dataFolder, format, clock }),
    clock,
    ids: createIds(),
    timer: {
      elapsed: () => performance.now(),
      after: (milliseconds, action) => {
        const timeout = setTimeout(action, milliseconds);
        return () => {
          clearTimeout(timeout);
        };
      },
    },
    shell: createShell({
      mainProcess,
      diagnosticsName: `${appName}-diagnostics`,
      now: () => new Date(),
    }),
    log: openLogFile(path.join(dataFolder, 'logs')),
  });
}

/** The version people know. On macOS "release()" is the version of the kernel. */
function osVersion(): string {
  return process.platform === 'darwin' ? process.getSystemVersion() : release();
}
