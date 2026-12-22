import type { PageDef } from '@platform/extension-api/ui';
import { graphPage } from '@platform/ui';
import { graphCommands } from './graph-commands.ts';

export const systemGraphPage: PageDef = {
  id: 'architecture.graph',
  title: { key: 'page.system-graph' },
  icon: 'view-graph',
  shows: ['element', 'interface'],
  content: graphPage({ commands: graphCommands, title: { key: 'page.system-graph' } }),
};
