import type { PageDef } from '@platform/extension-api/ui';
import { graphPage } from '@platform/ui';
import { graphCommands, interfaces } from './graph-commands.ts';

export const systemGraphPage: PageDef = {
  id: 'architecture.graph',
  title: { key: 'page.system-graph' },
  icon: 'view-graph',
  // A step that moves boxes changes the view itself, and that can be seen here.
  shows: ['element', 'interface', 'view'],
  content: graphPage({ commands: graphCommands, interfaces, title: { key: 'page.system-graph' } }),
};
