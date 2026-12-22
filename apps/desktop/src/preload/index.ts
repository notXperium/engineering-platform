import { contextBridge, ipcRenderer } from 'electron';
import { bridgeName, servicePortMessage, shellMessage } from '../shared/bridge.ts';
import type { AppBridge } from '../shared/bridge.ts';

// A port cannot pass through the context bridge; it travels as a window message.
ipcRenderer.on(servicePortMessage, (event) => {
  window.postMessage(servicePortMessage, window.location.origin, [...event.ports]);
});

let receiver: ((message: unknown) => void) | undefined;
ipcRenderer.on(shellMessage, (_event, message: unknown) => {
  receiver?.(message);
});

const bridge: AppBridge = {
  requestServicePort: () => {
    ipcRenderer.send(servicePortMessage);
  },
  sendToShell: (message) => {
    ipcRenderer.send(shellMessage, message);
  },
  onShellMessage: (next) => {
    receiver = next;
  },
};
contextBridge.exposeInMainWorld(bridgeName, bridge);
