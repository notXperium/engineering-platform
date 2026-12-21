import { contextBridge, ipcRenderer } from 'electron';
import { bridgeName, servicePortMessage } from '../shared/bridge.ts';
import type { AppBridge } from '../shared/bridge.ts';

// A port cannot pass through the context bridge; it travels as a window message.
ipcRenderer.on(servicePortMessage, (event) => {
  window.postMessage(servicePortMessage, window.location.origin, [...event.ports]);
});

const bridge: AppBridge = {
  requestServicePort: () => {
    ipcRenderer.send(servicePortMessage);
  },
};
contextBridge.exposeInMainWorld(bridgeName, bridge);
