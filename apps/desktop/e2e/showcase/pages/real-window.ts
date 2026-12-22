// The same as src/renderer/main.ts, connected to the real service. Only it hands
// the window on to the test, because no list to open a project from exists yet.

import { mountApp } from '@platform/ui';
import { moduleModels } from '../../../src/renderer/module-models.ts';
import { moduleUis } from '../../../src/renderer/module-uis.ts';
import { openServiceChannel } from '../../../src/renderer/service-channel.ts';
import { openShell } from '../../../src/renderer/shell.ts';

const root = document.getElementById('root');
if (!root) throw new Error('No element with the id "root"');
const app = mountApp({
  root,
  channel: await openServiceChannel(),
  shell: openShell(window.appBridge),
  system: 'windows',
  moduleUis,
  moduleModels,
});
Object.assign(globalThis, { app });
document.documentElement.dataset['ready'] = '';
