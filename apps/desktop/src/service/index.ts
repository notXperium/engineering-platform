import { arch, platform, release } from 'node:os';
import { createHost } from '@platform/host';
import type { Host } from '@platform/host';
import type { ConnectMessage } from '../shared/connect-message.ts';
import { createPortChannel } from './port-channel.ts';

// Entry of the background process. The main process sends one port per window.
let host: Host | undefined;

process.parentPort.on('message', ({ data, ports: [port] }) => {
  const { appVersion } = data as ConnectMessage;
  host ??= createHost({
    appVersion,
    os: { platform: platform(), version: osVersion(), arch: arch() },
  });
  if (port) host.serve(createPortChannel(port));
});

/** The version people know. On macOS "release()" is the version of the kernel. */
function osVersion(): string {
  return process.platform === 'darwin' ? process.getSystemVersion() : release();
}
