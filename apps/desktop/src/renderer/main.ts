import { mountApp } from '@platform/ui';
import { moduleModels } from './module-models.ts';
import { moduleUis } from './module-uis.ts';
import { openServiceChannel } from './service-channel.ts';
import { openShell } from './shell.ts';
import { currentSystem } from './system.ts';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no element with the id "root"');
mountApp({
  root,
  channel: await openServiceChannel(),
  shell: openShell(window.appBridge),
  system: currentSystem(navigator.platform),
  moduleUis,
  moduleModels,
});
