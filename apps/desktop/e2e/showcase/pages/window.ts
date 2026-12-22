// The same as src/renderer/main.ts, but connected to the stand-in service, and
// with the first project open as long as there is no list to open it from.

import { mountApp } from '@platform/ui';
import { moduleModels } from '../../../src/renderer/module-models.ts';
import { moduleUis } from '../../../src/renderer/module-uis.ts';
// Says that the page has the bridge.
import type {} from '../../../src/renderer/service-channel.ts';
import { openShell } from '../../../src/renderer/shell.ts';
import { showObjectView } from './object-view.tsx';
import { openServiceChannel } from './service-channel.ts';

const root = document.getElementById('root');
if (!root) throw new Error('No element with the id "root"');
const wanted = new URLSearchParams(window.location.search);

const app = mountApp({
  root,
  channel: await openServiceChannel(),
  shell: openShell(window.appBridge),
  system: wanted.get('system') === 'windows' ? 'windows' : 'mac',
  moduleUis,
  moduleModels,
});

if (!wanted.has('start')) {
  const list = await app.client.call('projects.list', null);
  const [first] = list.ok ? list.result : [];
  if (first) {
    const opened = await app.openProject(first.id);
    if (!opened.ok) throw new Error(`The project does not open: ${opened.error.message.key}`);
  }
}
// Tests change the project through it, as another part of the window would.
Object.assign(globalThis, { app, showObjectView });
document.documentElement.dataset['ready'] = '';
