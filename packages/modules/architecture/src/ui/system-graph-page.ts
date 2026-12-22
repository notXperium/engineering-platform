import type { PageDef } from '@platform/extension-api/ui';

/** AP10 gives it its `content`. */
export const systemGraphPage: PageDef = {
  id: 'architecture.graph',
  title: { key: 'page.system-graph' },
  icon: 'view-graph',
  shows: ['element', 'interface'],
};
