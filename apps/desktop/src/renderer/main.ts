import { mountApp } from '@platform/ui';
import { moduleUis } from './module-uis.ts';
import { openServiceChannel } from './service-channel.ts';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no element with the id "root"');
mountApp({ root, channel: await openServiceChannel(), moduleUis });
